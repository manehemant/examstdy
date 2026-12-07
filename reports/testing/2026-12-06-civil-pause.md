# civil-pause test report: 7bddf52c retest (2026-12-07), first round d460adb3 (2026-12-06)

**Verdict for 7bddf52c: PASS** (base origin/phase-4c 00c9192d; also merged with origin/phase-4c 9f4ee00e, clean merge)

## Retest of 7bddf52c (one commit on d460adb3)
Delta: `git diff d460adb3 7bddf52c` touches core/workspace.js (keepPaused, pausedQuery, a "paused" search kind; sendBuild and requestAfterAuth refuse paused names), index.html (workspace.js v32), sw.js (SHELL_VERSION 118), workers/src/scoring.ts (a request triaged to a paused pack waits), tests/civil-pause-test.js and tests/picker-polish-test.js. `node --check` passes on the changed files. Nothing deleted: `git diff --diff-filter=D 00c9192d 7bddf52c` = 0 files, and 0 for merged vs origin/phase-4c. build-packs and build-content `--check` are up to date, with UPSC still at 12 chunks/2069 questions and MPSC at 22 chunks/3828. workers `npm test`: 54/0. The worktrees were fresh (`cp2-test`, `cp2-merged`, `cp2-base`); probes and private-port servers ran from a private scratch folder.

**Bug 1 (My exams lost paused exams): fixed.** Mock student seeded with `{"activeExam":"upsc-pre","exams":["upsc-pre","mpsc-pre","neet"]}`, with Settings' exam switcher off (production) and on:
- On the paused screen, and after opening the picker: `xp.pf.enrol` is unchanged.
- After picking JEE Main and reloading: `{"activeExam":"jee-main","exams":["neet","jee-main","upsc-pre","mpsc-pre"]}`.
- Settings, My exams Remove NEET: `["jee-main","upsc-pre","mpsc-pre"]`. Then picking NEET: `["jee-main","neet","upsc-pre","mpsc-pre"]`.
- My exams shows only NEET-UG and JEE Main. `xp.upsc-pre.profile` is kept throughout. The list order changes, which is harmless.

**Bug 2 (search offered to build UPSC): fixed, checked at text level.** 31 queries were run for a visitor and a signed-in adult, reading the status line, list title, cards, builder card and every UPSC/MPSC/civil-services/IAS/Prelims word in `body.innerText`:
- upsc, mpsc, ias, civil services, UPSC Prelims, upcs, यूपीएससी, rajyaseva, csat, collector, ips, state services and civil all give "No exam matches your search." with "All exams" (sat, jee-main, jee-adv, neet, gre). There is no builder card, no Request button, no email opt-in and no UPSC wording anywhere on the page.
- clat, bpsc, rpsc, tnpsc, kpsc, ssc, ssc cgl, cat, nda, gate, polity, ibps, olympiad and xyz still get the request card. "civil engineering" matches JEE Main as before. No page errors.

**Bug 3 (picker-polish stale): fixed.** With each tree served on a private port (BASE_URL), base gives 38/0 and branch gives 38/0.

**New low-severity note:** pausedQuery's fuzzy match also swallows **uppsc**, **mppsc** and **maharashtra**. These now get "No exam matches your search." with no request card. UPPSC and MPPSC are other states' public-service exams that a visitor could otherwise ask the exam builder for. This is minor and not a blocker; it could be tightened (exact alias hits only for the paused check) if the owner wants those requests.

**Real-Chrome probe (same script as round 1), 1366×768 and 390×664:** 374/0 on 7bddf52c and 374/0 on merged. The student flow with production features (switcher off) gives 32/0.

**Suites on 7bddf52c vs base 00c9192d:**
- Identical, 0 failed: civil-pause 188/0, plus acquisition, auth-confirm, exam-builder, exam-routing (157; merged 157), landing-fit, landing-funnel, landing-g3, landing-v2, m0-signup-flow, onboarding, payments, phase4c-unit, platform-practice, question-link, signup-fast, signup-first, csp, pwa, mock, pyq, no-psat89, content-toolchain, build-packs-safety, scoring and preview.
- Private-port :583x runs: picker-polish 38/0, qtypes-e22 63/0, no-easy 37/0, practice-nav 63/0 on both base and branch.
- Same failures as base: admin-dashboard 98/1 (the same Traffic-filter check; merged 100/0), loader 7, pack 33, p4c-retest1 7 (LAN_URL), ops 12/1, and the environment crashes in migration, qtypes and dashboard-pack.
- An earlier attempt showed practice-nav 62/1 and qtypes-e22 exiting early. That happened while another session held :5500; both were clean when rerun on a private port.

**Still open (low, unchanged from round 1, not blockers):** privacy.html line 42 still names "civil-services exams", and line 78 uses the example campaign name in-launch-upsc-2612; whether to keep that is for the owner and compliance. In demo/development configs only, Settings opened from the paused screen shows "coming soon" for an empty workspace select. Before deploying, confirm that the UPSC/MPSC ads are off (the v4 ads linked to `/upsc-pre/?q=` and `/mpsc-pre/?q=`).

---

# Round 1: d460adb3 (2026-12-06)

**Verdict: FAIL** (against d460adb3; base origin/phase-4c 00c9192d; also merged with origin/phase-4c 9f4ee00e)

The pause works where the developer aimed it. There is no UPSC or MPSC card, popular link, footer link, catalogue entry or page wording on home, picker, sign-in/sign-up or Settings, at 1366×768 and 390×664. Every paused URL shows only the paused message, in large type, with no sideways scroll. The button and Back/Forward behave sanely. Other exams are unaffected, and nothing is deleted. Two medium bugs block a PASS:

1. **Picking any exam silently deletes UPSC/MPSC from the student's synced "My exams" list** (`xp.pf.enrol.exams`). Base keeps them. This breaks "archive, delete nothing" and "nothing stored is changed".
2. **Searching upsc / mpsc / ias / civil services now shows the exam builder's "We don't have “upsc” yet … we'll build practice for it" card** with "Request upsc" (and, for a signed-in adult, "Email me … when it's ready"). That is UPSC wording plus a false claim, and it feeds UPSC "build" requests into the owner's exam-build queue.

There is also one new suite failure (picker-polish, a stale expectation) and three low-severity items.

Setup: worktrees `.claude/worktrees/cp-test` (d460adb3), `cp-base` (00c9192d) and `cp-merged` (origin/phase-4c + d460adb3, clean merge e4a2cd56, local only). All three were removed after the run. Testing used the mock backend and Render-like builds (`tests/route-server.js`) on 127.0.0.1 only, with all other hosts aborted. No production accounts and no production calls. Chrome downloads went to a temp folder (`tests/lib.js` guardDownloads).

## What changed
`git diff 00c9192d d460adb3`: 32 files, +425/−60.
- `"paused": true` in packs/upsc-pre and mpsc-pre pack.json, carried into packs/registry.js. tools/build-packs.js keeps it out of pack.js.
- core/exam-router.js: `paused()`; catalog/entry/hasPath drop paused packs; parse/resolve return `{ paused }`.
- core/workspace.js: `#examPaused` screen (showPaused/leavePaused); the footer exam links are now drawn from the registry; popstate handling.
- index.html copy edits and the new section; styles.css; plans.js `sellable` skips paused packs; track.js counts a paused path under its exam.
- workers content.ts/scoring.ts: status "paused", `SKIPPED`.
- Cache bumps: SHELL_VERSION 117, registry v14, router v8, workspace v31, plans v11, track v12, styles v67.
- The tests-only hook `SATPREP_TEST_HOOK.paused === false`, set by default in tests/lib.js and in about 18 suites.

## Checks

### Static and build
- `node --check` passes on every changed .js file (router, plans, workspace, registry, sw, track, build-packs, tests/lib.js, tests/civil-pause-test.js).
- `node tools/build-packs.js --check`: up to date. `node tools/build-content.js --check`: up to date, `pack upsc-pre: 12 chunk(s), 2069 question(s)` and `pack mpsc-pre: 22 chunk(s), 3828 question(s)`, nothing stale.
- Nothing deleted: `git diff --diff-filter=D --name-only 00c9192d d460adb3 | wc -l` = 0. The same check on the merged tree against origin/phase-4c = 0.
- workers `npm test` (merged): **54 passed, 0 failed**. Compiled `packChapters()` reports `mpsc-pre: "paused"` and `upsc-pre: "paused"` (all 39 of their chapters carry status paused), with `SKIPPED = ["hidden","paused"]`.

### Test hook cannot fire on the real site
- `git grep SATPREP_TEST_HOOK -- ':!tests'`: app code only reads the global. Nothing sets it from the URL, storage or config.
- `unpaused()` needs `SATPREP_TEST_HOOK.paused === false` exactly. `paused: "false"` and `paused: 0` both leave the pause on (verified in node).
- render.yaml copies an explicit file list and never copies tests/, so tests/lib.js is not published.

### Router unit (node, merged)
`/hi/upsc-pre/`, `/mr/mpsc-pre/`, `/hi/upsc`, `/mr/mpsc/x` and `/upsc-pre/` all resolve to `{exam:null, paused}`. `/neet/` and `/jee/` are unchanged. The catalogue is `sat,jee-main,jee-adv,neet,gre`. Note: production builds no /hi/ or /mr/ directories, so those addresses are 404 on Render. Only the service worker's EXAM_PATH shell fallback would reach the router for them.

### Developer's suite
`tests/civil-pause-test.js`: **162 passed, 0 failed** on d460adb3 and on merged.

### Independent browser probe (real Chrome, new script, not committed)
The probe ran in a Render-like build with the mock backend, at 1366×768 and 390×664 (phone emulation). Result: **374 passed, 0 failed** on d460adb3 and **374/0** on merged. A production feature config (examSwitcher off) gave 32/0 for the student flow. Covered:
- Home (visitor and signed in): no UPSC/MPSC/civil-services/IAS/Prelims text in `body.innerText` or even in hidden DOM `textContent`, and no `a[href]` naming upsc/mpsc. Cards are jee-main, jee-adv, neet, sat and gre. No horizontal scroll, no console errors, no failed requests.
- Search for upsc, mpsc, ias, civil services, UPSC Prelims, upcs, rajyaseva, यूपीएससी, csat and collector: no UPSC/MPSC card. The miss card is described in Bug 2.
- Sign-in and sign-up screens: no UPSC/MPSC wording.
- Paused URLs `/upsc-pre/`, `/mpsc-pre/`, `/upsc-pre/?q=1lxle8ppvl`, `/mpsc-pre/?q=yw4j5aqht4`, `/upsc` and `/mpsc` (static redirects), `/upsc-pre` (301) and `/mpsc/`:
  - Only `#examPaused` is shown. No UPSC wording, and document.title is neutral.
  - Title 28–40px, text and button ≥19px. No horizontal scroll; the button is inside the viewport.
  - No downplaying, promise, 18+ or "sorry" copy.
  - Visitor button "Go to the home page" goes to `/`. Back returns to the paused message and Forward goes home. Reload at `/` shows home.
  - Double-clicking the button adds only one history entry.
- Signed-in student with UPSC stored:
  - Paused screen with "Choose another exam" and "Your account and progress are saved". Reload still shows it, and `xp.pf.enrol.activeExam` stays `upsc-pre`.
  - The seeded `xp.upsc-pre.profile` progress is kept through the pause, the switch and a reload.
  - Choose another exam opens the picker; JEE Main becomes active, and a reload reopens it.
  - No UPSC in the switcher, My exams or Settings.
  - A signed-in visit to the UPSC ad link shows the paused message and does not change the active exam.
- Other exams: `/jee-main/`, `/jee-adv/`, `/neet/` and `/jee` open normally. A signed-in student picking SAT, NEET or GRE opens them. No console errors.
- Corrupted `xp.pf.enrol` (`{not json`, `[1,2]`, `"upsc-pre"`, `{activeExam:"mpsc-pre"}`): the page loads with no console errors.

### Related suites, base vs branch (perl alarm 900s per suite)
| Suite | base 00c9192d | branch d460adb3 |
|---|---|---|
| acquisition, auth-confirm, exam-builder, exam-routing, landing-fit, landing-funnel, landing-g3, landing-v2, m0-signup-flow, onboarding, payments, phase4c-unit, platform-practice, question-link, signup-fast, signup-first | all 0 failed (96/40/149/157/983/34/44/125/61/200/83/276/182/140/101/71) | identical counts, 0 failed |
| csp, pwa, mock, pyq, no-psat89, content-toolchain, build-packs-safety, scoring, practice-nav, preview | 0 failed | 0 failed |
| admin-dashboard | 98/1 (Traffic filter campaign) | 98/1, same check. Merged: 99/1, same check |
| loader | 56/7 | same 7 |
| pack | 53/33 (views vs script.js@6c0320d) | same |
| p4c-retest1 | 0/7 (LAN_URL, crashes) | 0/7 |
| ops (with :5500 served) | 12/1 | 12/1 |
| migration, qtypes, fig-layout, dashboard-pack | crash/fail (env: localStorage SecurityError, data/v4 count, :5500) | same |
| no-easy (with :5500 served) | 37/0 | 37/0 |
| qtypes-e22 (with :5500 served) | 63/0 | 63/0 |
| **picker-polish (with :5500 served)** | **38/0** | **37/1, new** (Bug 3) |
| civil-pause | n/a | 162/0 |

Without :5500, base matches the developer's list (picker-polish 3, qtypes-e22 exit 1, no-easy 1, p4c-retest1 7, admin 1, loader, pack). With :5500 served, picker-polish shows a real regression.

## Bugs

### 1. Medium: picking an exam deletes UPSC/MPSC from the synced "My exams" list
Steps: sign in (mock) with `xp.pf.enrol = {"activeExam":"upsc-pre","exams":["upsc-pre","mpsc-pre","neet"]}`, open `/`, click "Choose another exam", pick JEE Main, reload.
- Expected: active exam jee-main; `exams` still lists upsc-pre and mpsc-pre (archived, delete nothing), so they come back when the pause ends.
- Actual (branch): `{"activeExam":"jee-main","exams":["neet","jee-main"]}`. Base, same flow: `{"activeExam":"jee-main","exams":["upsc-pre","mpsc-pre","neet","jee-main"]}`.
- Cause: core/workspace.js `myExams()` filters on `R().entry(id)`, which is now null for paused packs. `addMyExam()` (picker `choose`, line ~491) and the My-exams Remove handler (line ~1042) write that filtered list back. `exams` is a synced field of `xp.pf.enrol`, so the loss reaches the account. Progress keys themselves are kept.
- Evidence: probe `progress2.js`, run on cp-merged and cp-base (output quoted above).

### 2. Medium: searching upsc / ias / civil services offers to "build" UPSC
Steps: on home (visitor or signed in), type `upsc` (or mpsc, ias, civil services, यूपीएससी) in the exam search.
- Expected: no UPSC/MPSC wording or offer while paused, and no request that contradicts the pause.
- Actual: "We don't have “upsc” yet. We'll review the request, and if it's a public exam with an official syllabus, we'll build practice for it." plus a **Request upsc** button. A signed-in adult also gets "Email me at … when it's ready". The status line reads "We don't have “upsc” yet. You can request it." Submitting sends a request to `request_exam_build`, the queue the owner and the content agents read. That is a false claim (the practice exists and is archived), UPSC wording on the public page, and a back door into the build queue.
- The developer's test checks only `data-exam` / `data-build-exam` ids, not the text, so it passes.
- Suggested fix: classify a query whose best alias hit is a paused pack as its own kind. Then either show nothing extra (just "All exams") or a neutral line, with no request card.
- Evidence: `shots-merged/search-upsc-visitor-1366x768.png` and `search-upsc-signed-in-390x664.png`; the search2.js output lists all five queries for visitor and adult.

### 3. Low: new suite failure, tests/picker-polish-test.js
With the site served on :5500, base gives 38/0 and branch gives 37/1: `no match: "All exams" with every card` expects `cards === 7` and gets 5. Line 29 sets `window.SATPREP_TEST_HOOK = h` wholesale, which wipes lib.js's `paused: false`, so the suite now sees the pause. Either the expectation (5) or the hook needs updating. The developer listed picker-polish as a base failure only because nothing was serving :5500.

### 4. Low: privacy.html still names civil-services exams
privacy.html line 42: "a practice app for … and for Indian entrance and civil-services exams". Line 78 uses the example campaign name "in-launch-upsc-2612". This is public wording the change didn't touch. The owner and compliance should decide whether the notice keeps describing archived processing.

### 5. Low (demo/development only): Settings on the paused screen says "coming soon"
With `examSwitcher` on (DEMO or DEVELOPMENT config; production is null, so off), opening Settings from `#examPaused` shows an empty "Your workspace" select and "Practice for this exam is coming soon; its pattern and syllabus are ready." The cause is `syncSwitcher` setting `sel.value = current || ""`. The same thing already happens from the picker on base. Evidence: `shots-merged/student-settings-1366x768.png`.

## Notes for the deployer and the marketer
- **Live ads still point at the paused pages.** marketing/examstdy/ads/log.md (2 Dec) lists a-v4 (UPSC FB and IG) and b-v4 (MPSC IG) ACTIVE at ₹100/day each, linking to `/upsc-pre/?q=1lxle8ppvl` and `/mpsc-pre/?q=yw4j5aqht4`; the ad sets end 2026-12-06 23:59 IST. If this deploys while they run, paid clicks land on the paused message. Pause the ads first.
- Most browser suites now run with `paused: false` by default (tests/lib.js), so they test the unpaused configuration, not what production serves. Only civil-pause-test covers the paused site. This is acceptable by design, but worth knowing when reading green suites.

## Not tested
- The real production site and real Supabase: by instruction, no production accounts. Account sync of `xp.pf.enrol` was reasoned from STORAGE_KEYS, not watched on a server.
- `/hi/` and `/mr/` paused addresses in the browser: Render builds no such directories (404). They were only unit-checked in the router; the service-worker shell fallback for them was not exercised.
- Plans/paywall dialog: FEATURES.plans is false in production. `sellable()` was code-reviewed only.
- Screen readers and focus order beyond `#pausedTitle` getting focus.

Artifacts (scratch, not committed): `/private/tmp/claude-501/s/686729933483/scratchpad/cp-tester-7f3/` (probe.js, probe-prodcfg.js, search2.js, progress*.js, logs, shots-merged/, shots-d460/, suite summaries).
