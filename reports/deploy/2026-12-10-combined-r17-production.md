# Production deploy: combined-r17 (msse-pyq-1721 + scholar-r17) e85d2c76

**Verdict: DEPLOYED.** examstdy.com serves release e85d2c76, production head 715d4878. Every served file this release added or changed is byte-identical to the tree: 1331 files, including 1048 content-dist JSON chunks and 266 figure images. sw.js matches apart from its build-stamped version line. Headers and CSP are unchanged on all 20 URLs. The question links, the default five and the past-paper lists behave as specified. Home and landings draw in Marathi and English at 1366, 390 and 360 px with no console errors, no CSP violations and no sideways scroll. The scripted checks came to 1422 passed, 0 failed (bytes, headers, routes) and 260 passed, 1 failed (browser: 245/245 for pages and links, then 15/1 for the past-paper lists on a corrected rerun). The one failure was my probe's expectation, not the site (see check 7). There is no rollback. One observation: deleted files are still served (D3, below).

- **Date:** 2026-12-10, by examstdy-deployer on Dhruv's PC.
- **Release:** e85d2c76 on `msse-pyq-1721-release`. It combines the msse-pyq-1721 past papers (PSS and PUP 2017 to 2021, both media, figures, keys, disputed-key handling, the toughness-1 link files dropped) with scholar-r17 (the kept-pair line, the submit note, the ad campaign's landing). Rounds 2 and 3 added the weak-spot and plan-level fixes (B6, B7).
- **Pushed:** `git push origin 715d4878:production`, a fast-forward from 07cb8185 to 715d4878, at about 02:38 IST. I pushed it myself and force-pushed nothing.
  - 715d4878 is e85d2c76 plus two report commits. `git diff --stat e85d2c76 715d4878` lists only `reports/compliance/2026-12-10-combined-r17-pyq-delta-e85d2c76.md` and `reports/test/2026-12-10-combined-r17-pyq-e85d2c76.md`.
  - `git merge-base --is-ancestor 07cb8185 715d4878`: yes, so no hotfix was lost.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like builds stand in for the preflight.

## Gate (both passes for e85d2c76)
- **Tester:** PASS WITH LOWS for exactly e85d2c76, `reports/test/2026-12-10-combined-r17-pyq-e85d2c76.md`. B6 and B7 are fixed. Open items: L1 (Low, copy: singular review reason) and I1, I2 (Info). Earlier rounds failed on ea50bca5 and 2cd3938b; both were fixed.
- **Compliance:** CLEAR WITH NOTES over the whole range 07cb8185..e85d2c76, in three deltas with no BLOCK and no required change:
  - `reports/compliance/2026-12-09-msse-pyq-1721-delta-ea50bca5.md`
  - `reports/compliance/2026-12-10-combined-r17-pyq-delta-2cd3938b.md`
  - `reports/compliance/2026-12-10-combined-r17-pyq-delta-e85d2c76.md`

## Migrations and functions
- **None.** `git diff --stat 07cb8185 e85d2c76 -- supabase` is empty, so the release is static only.
- **Ops issues:** none filed. The brief said not to file info issues.

## Render
- **Live at the first poll, 02:39:00 IST** (about a minute after the push). The live index.html was byte-identical to the tree's.
- **SHELL_VERSION:** the live value is **2797227782** (source "158"). r16's was 3504970141. Because it changed, installed users get the update bar.

## Live checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Named files, byte for byte | PASS (8/8 + sw.js) | All raw-identical. core/runner.js 101774 B, core/pyq.js 36056 B, core/landing.js 40187 B, core/strings.js 141246 B, index.html 123618 B, packs/registry.js 4554 B, packs/msse-4/pack.js 304234 B, packs/msse-7/pack.js 293386 B. sw.js (11401 B) is identical apart from its build-stamped SHELL_VERSION line. |
| 2 | Every other served file added or changed in 07cb8185..715d4878 | PASS (1323/1323, all raw) | 1048 content-dist JSON (chunks, `ids.*.json`, `q/*.json`), 266 content-dist figure images, plus styles.css, privacy.html, confirm.html, checkout.html, admin.html, auth/confirm/index.html, trademarks/index.html and 2 other core files. Samples include `content-dist/msse-intel/img/pup-2019-p2-en-q72.12af2498011a.png`, `content-dist/msse-en/fl-creative-writing.9e0b48898679.en.json` and `content-dist/q/2npzqk9mlr.json`. |
| 3 | Headers and CSP | PASS, unchanged from r16 | HEAD and GET on 20 URLs: `/`, `/index.html`, `/msse-4`, `/msse-4/`, `/msse-7`, `/msse-7/`, both pack `index.html` forms, 4 `/auth/confirm` forms, 3 `/trademarks` forms and 5 other exam directories. Each sends exactly one CSP equal to render.yaml's (auth 309, trademarks 363, app 685). Auth pages: one each of `no-cache`, `no-referrer` and `noindex`. Every inline script's hash is in its page's CSP. The 5 slashless exam paths answer 301 to `/x/`. |
| 4 | Routes | PASS | The 9 exam paths answer 200 with index.html's bytes. `/privacy.html`, `/checkout.html`, `/confirm.html`, `/sw.js`, `/trademarks/` and `/auth/confirm/` answer 200, and so do the three `?q=` links. Not served (404): `/reports/`, two r17 report paths, `/content/_pyq-keys/msce-pss-2017-p1.json` and `/content/msse-en/pss-pyq-2017.jsonl`. |
| 5 | Deleted toughness-1 link file `content-dist/q/waqjy2wx7p.json` | Still served (recorded, see D3) | It is deleted in the range, but live it answers 200 (571 B, `cf-cache-status: HIT`). All 544 served files deleted in the range still answer 200: 486 `content-dist/q/` link files and 58 replaced chunks. The question is still in the msse-math bank (`numbers.672c988c7649.en.json`, `ids.4281cb46506a.json`); only its link file was dropped. |
| 6 | Question links and default five (msse-4, mr and en, 1366/390/360) | PASS (38/38) | `?q=pr66sh6nad&utm_medium=paid_social` opens Q31 first with "जाहिरातीतला प्रश्न" / "The question from the ad". `?q=jqf27tslxs&utm_medium=organic` opens it first with "लिंकमधला प्रश्न" / "The question from the link", and the pill follows a language switch. Plain `/msse-4/` shows five questions, 7f0q5zl0je first, with a086zmmszv among them, no pr66sh6nad and no pill. At 1366 the five are exactly 7f0q5zl0je, jqf27tslxs, k9nmw8a8se, 0cam59uov6, a086zmmszv. No console errors, no sideways scroll. |
| 7 | Past-paper lists (live pack.js + manifest, PYQ.sittings, metaText as homeHtml builds them) | PASS, matches the tree | **msse-4 (PUP Class 5):** 2017 to 2021, Papers 1 and 2, in both media. **msse-7 (PSS Class 8):** 2017, 2018, 2019 and 2021, no 2020. Its Marathi medium has 2017 Papers 1 and 2; its English medium has 2017 Paper 1 only. Meta lines read "left out by us: disputed key" (1) or "disputed keys" (more than 1), e.g. "2022 PSS Class 8 Paper 2: 69 questions (1 dropped by PSS, 5 left out by us: disputed keys)". One probe check failed: it expected no 2017 Paper 2 in msse-4's English medium. The tree ships `content/_pyq-keys/msce-pup-2017-p2-english-medium.json`, and the PSS 2017 Paper 2 has a Marathi-medium key only. So "English medium, no 2017 Paper 2" holds for msse-7, and msse-4 correctly lists it. That makes it a probe error, not a site fault. |
| 8 | Home and landings `/`, `/msse-4/`, `/msse-7/` in mr and en at 1366/390/360 | PASS (207/207) | 18 cases. Each answers 200 and draws in the chosen language (Marathi: 317 to 340 Devanagari characters). Each loads runner.js v41, pyq.js, landing.js and strings.js. None of the forbidden wording appears. The language switch works. No sideways scroll before or after the switch, no CSP violations, no console or page errors. |

- **Method:**
  - **HTTP checks:** raw `https` requests, so duplicate headers are counted.
  - **Browser checks:** puppeteer-core through `tests/lib.js` with `BASE_URL=https://examstdy.com/`. Downloads went to `%TEMP%\examstdy-dl-*`, never the owner's Downloads.
  - **Clean state:** each case ran in a fresh context with "Don't count my visits" set before any page script ran.
  - **No accounts:** none was created, nobody signed in, and no form was submitted.
  - **Medium for the past-paper read:** a visitor has no enrolment to hold a medium. So for check 7 only, the probe answered `EXAM_PACKS.activeVariant` with the chosen medium inside a throwaway context. Nothing was sent to the site.
- **Probes:** scratch files in `%TEMP%\deploy17\` (`bytes.js`, `live.js`, `dropped.js`). They are not committed, and no server was started.

## Not covered live
- **The signed-in screens:** the weak-spot review task (B6), plan levels (B7), the kept-pair line and the submit note in a paper. Each needs a signed-in account or the owner's preview token. I have neither, and I didn't bypass the gate.
  - **What stands in for it:** the served files are byte-identical to e85d2c76, the pages run them with no errors, and the tester drove these screens on Render-like builds.
- **The service worker update from r16** (D1, carried).
- **Real phones, Safari and Firefox.**

## Observations (not failures)
- **D1 (carried):** a browser with the previous service worker keeps the old shell until the user taps "Reload" on the update bar or closes all ExamStdy tabs.
- **D2 (carried, re-checked):** the two release-9 chunks `content-dist/msse-math/operations.04bd2729c79d.en.json` and `operations.d25130f4ff80.mr.json` still answer 200.
- **D3 (new):** Render keeps serving files a deploy removes. All 544 files deleted in this range still answer 200, including the 486 dropped toughness-1 link files.
  - **Effect:** a signed-out visitor who opens `/msse-4/?q=waqjy2wx7p` still sees that toughness-1 question first on the landing, labelled "The question from the link". The signed-out landing's `QLINK.accept` passes only the ID, exam and year to `PYQ.linkable`, so the practice floor can't refuse it there. It relies on the file being absent.
  - **Severity:** this is not a regression. Production 07cb8185 served the same files before this deploy, and no ad or post links to these IDs. Signed-in links are refused by `PYQ.linkable` in `loadLinked`; the tester covered that in the qlink-floor suite.
  - **Options:**
    - (a) the owner runs Render "Clear build cache & deploy" and I re-check whether removed files then answer 404;
    - (b) a developer change: put the item's toughness in the link payload, or have the landing check the floor, so a stale file can't open.
  - **Recommendation:** (b), because it doesn't depend on Render's file retention. Add (a) if the owner wants the dropped files gone now.

## Remaining
- **Owner:** nothing required. D3 is optional.
- **Operator:**
  - commit and push this report on `deploy-combined-r17` (the shell's working directory didn't stay in the deploy worktree, and `git -C` isn't allowed, so I couldn't commit it);
  - merge `production` back into `phase-4c`;
  - remove the `deploy-r17` worktree once this report is merged.
- **Backlog:**
  - the tester's L1 (singular review reason) and I1 (medium tasks turned hard);
  - the compliance note: "Review N due weak spots" is English-only on Marathi pages;
  - D2 and D3.
