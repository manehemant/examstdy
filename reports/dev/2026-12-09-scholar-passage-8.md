# Scholarship passage sets 8 (developer, 2026-12-09)

Branch `scholar-passage-8` (worktree `.claude/worktrees/passage8`), based on 35111c60 (release candidate scholar-fixes-7). This fixes "passage sets mix levels" (Task 5 of `reports/dev/2026-12-09-scholar-fixes-7.md`). Static and build only: no SQL, no edge functions. Nothing is committed.

## The problem, measured
- `pickUnits` kept a passage's questions together but bucketed the passage by its first question. A Medium set could therefore hold a hard question, and a Hard set could be a medium passage with a hard question at the end.
- Of the shipped passages, msse-4 has 30 of 81 that mix medium and hard questions, and msse-7 has 37 of 99 (counted pack-wide, approved build). Every one is a past-paper passage. Many of their medium questions are toughness 1, which practice drops anyway, so whether a passage really mixes levels must be judged on the questions practice serves.
- Some passages are split over two chapters. For example, msse-4's `msse-mr:iri8y6m4eq` has questions in `fl-comprehension` and `fl-vocabulary`. pickUnits groups by set ID across its whole pool, so when both chapters are picked together (a series' All chapters, a plan task with both), the passage is one unit.

## What changed

### Serving: a passage is Hard when any of its questions is (core/runner.js)
- `unitBucket` (core/runner.js:206) returns `hard` when any level in the unit is hard (medium-hard counts as hard). Otherwise it returns the first question's bucket, as before.
- `pickUnits`' `bucketOf` (core/runner.js:370) now uses it. A Medium set never holds a hard question. A Hard set can still hold a medium question from a hard passage, and no set holds an easy one (the floor is unchanged: `servable`, `PYQ.inPractice`, toughness-1 past questions excluded).
- Auto sets are unchanged. They aren't titled with a level, and their mix still counts question levels.

### Counts by the same rule (tools/build-content.js, core/runner.js)
- **Manifest field `units`** (tools/build-content.js:312-329 `mixedUnits`, collected at :463-470, written at :541-542, documented in the header at :55-58).
  - If a key or set ID ever contains `,`, `;` or `=`, the build stops with an error (:324-325) rather than writing counts the runner would misread. No exam name has one today.
  - It lists, per chunk, only the passages whose questions fall in more than one set difficulty, judged across the whole pack. The format is `"setId=key,key;setId=key"`.
  - Each key is the existing `practiceBucket` (`level|exam|year|flags`), in shipped order.
  - Passages at a single difficulty aren't listed, because their per-question counts are already right.
  - The runner applies practice's own filter to the keys. This is needed because reserved years depend on runtime config and on the newest paper in the manifest, exactly as for the existing `practice` buckets.
- **Runner** (core/runner.js):
  - `practiceServes` (:209) is the stand-in-question test, pulled out of `practiceCount` (:219) unchanged.
  - `mixedParts` (:232) reads a chapter's `units` entry and keeps the questions the chapter's counts hold: `practiceServes` for packs with practice buckets, else the floor.
  - `unitBy(C, chapters)` (:245) takes the per-question counts and moves each mixed passage's questions to the passage's `unitBucket` level. It merges a passage's parts across the chapters given, as pickUnits' pool does.
  - In `ctx` (:165-175), each chapter now has `perQ` (the old per-question counts), `parts` and `by = unitBy(...)` (per set difficulty).
  - `taskServes` (:1157) and `servedDiff` (:1170) read `unitBy` for their chapter list, so plan lines, plan counts, Start set titles and the Difficulty list all match what pickUnits serves.
  - A test hook, `RUNNER.unitBy` (:1536), is added.
- **Fallback.** A manifest built before this change has no `units`. `parts` is then empty and `by` equals the per-question counts, which is the old behaviour. That only happens with a stale pack.js, and pack.js and the runner ship together under the same SHELL bump.

### Rebuild
- I ran `node tools/build-content.js` (approved items only). **No content-dist file changed**: same chunk hashes, same ID indexes, same question links. That was checked with `git status` and asserted in the new test, which compares each manifest with git HEAD after removing `units`.
- The manifest diff is exactly the added `units` field. pack.js carries the same block (tools/build-packs.js), and `packs/registry.js` carries the new pack.js hashes.

  | File | Bytes before → after | `units` entries |
  |---|---|---|
  | packs/msse-4/pack.js | 242,155 → 245,908 (+3,753) | 9 chunks, 32 passage parts |
  | packs/msse-7/pack.js | 238,751 → 243,535 (+4,784) | 13 chunks, 41 passage parts |
  | packs/jee-adv/pack.js (paused) | +92 | 1 |
  | packs/upsc-pre/pack.js (paused) | +3,897 | 39 |
  | packs/mpsc-pre/pack.js (paused) | +12,153 | 78 |

- **Paused packs.** The build writes `units` for every pack with mixed passages, so jee-adv, upsc-pre and mpsc-pre (all paused) get the field too. That keeps their titles honest under the new serving rule if they're ever reopened. If you'd rather this release touch only msse, `mixedUnits` can be limited to packs with `practice.pyq` (one condition at :541). I left it general because the runner's serving rule is general.

### Versions
- `index.html`: `core/runner.js?v=34` (was 33), `packs/registry.js?v=22` (was 21).
- `sw.js`: SHELL_VERSION 138 (was 137).
- Pack scripts are versioned by hash in the registry, which the build rewrote.

## How many chapters change offers
"Offers" means the Medium/Hard choices in Choose chapter and the level a plan task names. Counts are per set difficulty, `perQ → by`, with numbers from the browser run (route-server build, mock backend).

| Pack / medium | Chapters | Counts move | Offers change |
|---|---|---|---|
| msse-4 Marathi medium | 30 | 3: fl-comprehension {h20,m6}→{h24,m2}; fl-vocabulary {m16,h17}→{m15,h18}; intel.like-terms {h19,m2}→{h21,m0} | **1**: `msse-intel.like-terms` Medium+Hard → Hard |
| msse-4 English medium | 29 | 2: mr.tl-comprehension {h9,m5}→{h11,m3}; intel.like-terms (as above) | **1**: `msse-intel.like-terms` → Hard |
| msse-7 Marathi medium | 30 | 3: fl-comprehension {h12,m10}→{h19,m3}; en.tl-reading {h2,m2}→{h3,m1}; intel.series {h24,m3}→{h26,m1} | 0 |
| msse-7 English medium | 30 | 2: mr.tl-comprehension {h10,m5}→{h15,m0}; intel.series (as above) | **1**: `msse-mr.tl-comprehension` Medium+Hard → Hard |

- The edge case exists in real data. In msse-4 `msse-intel.like-terms`, both media, the only 2 medium questions practice serves sit in a passage with hard ones. In msse-7 English medium `msse-mr.tl-comprehension`, all 5 sit in such passages.
- Before this change those chapters offered "Medium" and the set served the hard passage. With only the one-line serving fix they'd have offered "Medium" and fallen back to Hard. Now Medium isn't offered, and a medium plan task there says "hard" with its true count.
- No chapter gained an offer. Every series' All chapters still offers Medium and Hard.
- Thin Medium sets: msse-4 Marathi medium `fl-comprehension` now serves 2 medium questions (it was 6 per question, but 4 of those sat in hard passages). msse-7 `en.tl-reading` and `intel.series` serve 1. The plan's line already says the true count ("2-question … set"), as introduced in msse-polish-1.

## Tests

New: `tests/scholar-passage8-test.js`, **144 checks**.
- **Node (8):**
  - Each msse manifest's `units` equals the mixed passages recomputed from the content-dist chunks (per chunk, keys in shipped order).
  - pack.js carries the same.
  - Apart from `units`, the manifest equals git HEAD's.
  - The runner source uses `unitBucket` in pickUnits and `unitBy` in servedDiff and taskServes.
- **Browser (port 5921; msse-4 and msse-7 in Marathi and English medium):**
  - Every chapter's per-set counts add up to its question counts.
  - On every chapter with a passage that mixes medium and hard after practice's filter (2-3 per pack and medium): the Difficulty list offers exactly the levels the counts have, never Easy.
  - A Medium set and a Hard set are started through Choose chapter › Start set. Each title names the level asked. Medium has no hard question. Neither has an easy or toughness-1 question.
  - The same chapter is also drawn whole (a 2000-question set). It serves **exactly** `by[level]` questions, so the counts behind the plan lines are true.
  - On each real edge chapter, Medium isn't offered. A Medium set asked anyway (set from script) is Hard and titled Hard. A medium plan task says "hard" with its true count.
  - Fixture: msse-7 `fl-vocabulary` is turned into an edge chapter by rewriting its manifest `units` as pack.js registers it. The same edge assertions hold, so the edge path stays tested if content changes.
  - Every series' All chapters offers what it serves (passages merged across chapters).
  - No console errors.

Updated: `tests/scholar-fixes3-test.js`.
- A comment said pickUnits picks "by its first question". It now gives the any-hard rule.
- Fix 2's language check took the first chapter with `by.medium >= 2` for a 5-question task and expected "5-question". On msse-7 Marathi medium that is `fl-comprehension`, which now honestly serves 3 medium questions (7 of its 10 sit in hard passages), so the line said "3-question" and the check failed. It now takes a chapter with `by.medium >= 5`. The behaviour under test (the line's language) is unchanged.

Results, on worktree files, every suite through `%TEMP%\f3-scratch\wrap.js` (BASE_URL cleared; each suite builds and serves the worktree itself):

| Suite | Result |
|---|---|
| scholar-passage8 (new) | **144 / 0** |
| phase4c-unit | 276 / 0 |
| scholarship-only | 523 / 0 |
| scholar-fixes7 | 53 / 0 |
| scholar-tables5 | 55 / 0 |
| scholar-pyq-mr6 | 28 / 0 |
| practice-marathi | 151 / 0 |
| i18n | 63 / 0 |
| scholar-fixes3 | 102 / 0 (after its test fix above; 101 / 1 before it) |
| scholar-lows4 | 40 / 0 |
| msse-polish | 33 / 0 |
| msse-polish2 | 56 / 1, **stale at base, not this change** (see below) |
| msse-practice | 30 / 0 |
| msse | 121 / 0 |
| platform-practice | 182 / 0 |
| no-easy | 37 / 0 |
| variety | 16 / 0 |
| content-toolchain | 267 / 0 |
| build-packs-safety | 8 / 0 |
| age-unlock | 19 / 0 |
| pyq | 39 / 0 |
| mock | 255 / 0 |
| practice-nav | 63 / 0 |
| pack-test | 53 / 33, **SAT-era, not this change** (see below) |
| loader-test | 56 / 7, **SAT-era, not this change** (see below) |

`node tools/build-content.js --check`: up to date. Content versions are unchanged (msse-4 df9c1d13fffb, msse-7 93b62bf15f74).

Failures not caused by this release:
- **msse-polish2 N4** (`tests/msse-polish2-test.js:121-124`) pins the old privacy.html sentence "(on a parent account you can also change it on the parent page)". scholar-fixes-7 removed that sentence on purpose (its report, Task 1). I haven't touched privacy.html, so this fails at base 35111c60 too. The pin needs updating to the fixes-7 wording. I left it alone because it's that release's legal wording. **It must be fixed before fixes-7 and this release ship.**
- **pack-test** (TOPIC_NAMES etc. against `script.js@6c0320d`) and **loader-test** (render.yaml shell checksum, SAT script order, `expandSection@04e7ca4` on SAT data) check SAT code and data against old commits. This release changes none of script.js, render.yaml or SAT data; its only index.html change is two `?v=` numbers. I didn't run these two on the base tree to prove they fail there too.

`node --check` passes on core/runner.js, tools/build-content.js, sw.js and the new test.

## For the tester
- **msse-4, either medium, Intelligence Test › Choose chapter › गटाशी जुळणारे पद / Like terms (fits the group)** (`msse-intel.like-terms`): Difficulty offers Mixed and Hard only. Start a Hard set: the title says Hard, with hard passages whole. The old "Medium" choice is gone.
- **msse-7, English medium, Marathi (third language) › Comprehension** (`msse-mr.tl-comprehension`): the same, Hard only.
- **msse-4 Marathi medium, Marathi › आकलन** (`fl-comprehension`): Medium is offered and serves 2 questions, neither hard. Hard serves passages that may include a medium question, which is expected (a passage stays whole), but never an easy one.
- A **medium plan task** on either edge chapter (if the plan offers one) reads "…, hard" / "…, कठीण" with its true count.
- **All chapters** in each series still offers Medium and Hard.
- The SHELL 137 → 138 update prompt.
- Content is unchanged: same questions, same past-paper counts and the same full papers.

## Changed files (uncommitted)
- `core/runner.js`
- `tools/build-content.js`
- `packs/msse-4/manifest.json`, `packs/msse-4/pack.js`, `packs/msse-7/manifest.json`, `packs/msse-7/pack.js` (rebuilt: `units` only)
- `packs/jee-adv/…`, `packs/upsc-pre/…`, `packs/mpsc-pre/…` manifest.json and pack.js (paused; rebuilt: `units` only)
- `packs/registry.js` (pack.js hashes)
- `index.html` (runner v34, registry v22), `sw.js` (SHELL 138)
- `tests/scholar-passage8-test.js` (new), `tests/scholar-fixes3-test.js` (comment)
- `reports/dev/2026-12-09-scholar-passage-8.md` (this file, new)

Scratch files are in `%TEMP%\passage8\`, outside the repo.

## Round 2 (same day): small additions that ship with this release

Static only: no SQL, no edge functions, no `content/_pyq-keys`. Nothing is committed.

### 1. "Add a child" hidden until May 2027 (compliance ruling, option d)
The ruling is in `reports/compliance/2026-12-09-scholar-fixes-7-delta-35111c60.md` on `origin/scholar-fixes-7-compliance`. The add-child form makes the parent tick "My child is between 13 and 17", which is likely false for a Class 4/7 child, and that statement goes into the consent record.
- **`parent.js`**: a new `const ADD_CHILD_OPEN = false`. Its comment gives the reason and points to the ruling and to the new backlog item. Four places check it:
  - the "Add a child" button;
  - the form opening by itself when a parent has no children (`refresh`);
  - the `add-open` click;
  - the `add` submit, so a stray submit adds nothing.
- **Kept, so restoring is one flag:** `addFormHtml`, the submit branch with `ageBand: "13-17"`, `backend.addChild`, and the server paths.
- **Existing children work as before:** cards, View as, Rename, Reset PIN, Exams, Remove, reports, plans, "Who's practising?" and child mode.
- **The intro states only what's true:**
  - With children: "Your children practise on a device where you're signed in: …", the same wording as before minus "Add each child here…".
  - With no children: "There are no child profiles on this account." No date is promised and no "coming soon" text is added. The identity-check note (which speaks of "your children's profiles") shows only when there are children.
- **`ops/backlog.md`**: a new item, "Reopen Add a child", under the family-picker section. It lists the ruling's option (c) steps: SQL, the `family` function, notice 2026-12-b, the form without the box, and privacy.html with a new date. Then the flag goes back to true.
- **`privacy.html`** (`#parents`, the paragraph at :117): one sentence added at its end: "Parents can't add new child profiles at present; the profiles already added keep working as described here." Nothing else is restructured. Lines :65, :66 and :126 describe the profiles and consent records that exist, and they're still true for those, so they aren't changed. They're part of option (c).
- **"Last updated"**: compliance's ruling calls option (d)'s privacy sentence "a small material change, so bump the date". `PRIVACY_UPDATED` (`supabase/functions/_shared/brand.js:42`) is already 2026-12-09, today, so the shown date is already the date of this change and brand.js isn't touched. If this ships on a later day, set `PRIVACY_UPDATED` to the deploy day, and the `PRIVACY_PIN` date in `tests/phase4c-unit-test.js` with it. brand.js is also an edge-function file, so that would mean an edge deploy. The ruling says that isn't needed for (d) only because the date is already today's.
- **Tests that added a child through the form** now seed one through the backend, as a family set up before would have. The new helper is `tests/lib.js` `seedFamily(page, { ppin, kids })`, which works for Puppeteer and Playwright. It's used in scholar-fixes7, family-pin-reset and p4c-final-parent.

### 2. Stale test checks
- **`tests/msse-polish2-test.js` N4** now asserts the current birth-year row: "To correct your birth year, email privacy@examstdy.com. Your country can't be changed." It also asserts that "change it on the parent page" appears nowhere in privacy.html.
- **`tests/p4c-final-parent-test.js`: kept, with the dead path retired.** The picker flow used to:
  - send a 15-year-old to a parent (the `parent-needed` panel);
  - sign the parent up through the `parent-signup` panel, which has no route since 2026-11-29;
  - add a child through the form.

  Now the family is made as one from before: `signUpParent` through the backend, confirmed by its email link, then `seedFamily`. The flow also checks that the parent page offers no "Add a child". The rest is still real, so it stays: "Who's practising?", the child's PIN opening child mode, practice and Desmos under the production CSP, and the parent PIN ending child mode. The same goes for the card and plus student-consent flows (legacy accounts, confirm.html), which never ran before because the picker crash ended each engine's run. The card flow needed one line, `showScreen("landing")` before its SAT practice, as the picker flow already had (SAT practice is paused, so the site opens on home). Only Chrome is installed on this PC, so Firefox and WebKit weren't run.

### 3. Tester lows from 35111c60
- **"← Back toExamStdy"** (privacy.html, trademarks/index.html): `inline-flex` turns the text before `<span data-brand>` into its own flex item and trims its trailing space. The link now has `&nbsp;` there, with a CSS comment explaining why. Measured in the browser at 360 and 1366 on both pages, the gap between "to" and the brand is 4.1-4.4 px.
- **Past-papers subheader at 1024:**
  - English: on the scholarship pages the page's translator rewrites this text even in English (the parent wording), so the fix is in `core/strings.js` `mk.noNeg`: `"{n} correct, …"`.
  - Marathi: `"बरोबर उत्तराला {n} गुण, …"`.
  - `core/pyq.js` also ties a mark to its word with a no-break space, for when the translator doesn't run. The translator's `norm` reads a no-break space as a space, so matching is unchanged.
  - Measured with a Range over the phrase in every column header: one line at 1024, 1280 and 1366 for msse-4 and msse-7, in English and Marathi. Before the strings fix, English at 1024 was two lines. scholar-fixes7's table-fit checks still pass at those widths.
- **Old script versions:** auth/confirm loaded `config.js?v=14` and `backend.js?v=48`. These are the same root files index.html loads as v15 and v54 (`<base href="/">`), so they're aligned. confirm.html (config v6, backend v48), checkout.html (v14, v48) and admin.html (config v14) had the same drift, so they're aligned too. This changes only query strings.
- **Stale comments:** account.js (~2012) and backend.js (~1214) now say that no screen calls `update_my_birth_year()` / `updateMyBirthYear`. Settings dropped its control in scholar-polish-2 and the parent page dropped its control in scholar-fixes-7; a year is corrected through privacy@.

### Versions
- `index.html`: `parent.js?v=18` (was 17), `core/strings.js?v=15` (was 14), `core/pyq.js?v=17` (was 16).
- `sw.js`: SHELL_VERSION 139 (was 138). 138 never shipped, but testers may have round 1's 138 cached.
- account.js and backend.js changed only in comments, so their `?v=` isn't bumped.

### Tests
New: `tests/scholar-release8-test.js`, **43 checks**.
- **Node:**
  - The flag and its comment, the four gates, the kept form and `addChild`, the plain zero-children text, the backlog item, the privacy sentence and date.
  - Retirement of the dead p4c-final path, and N4.
  - `&nbsp;` in both back links, the pyq.js no-break space, and `mk.noNeg` in both languages, including through the translator.
  - Page script versions against index.html, the comments, and the version bumps.
- **Browser (port 5923):**
  - A parent with no children: no button, form or 13-to-17 box, the plain line, 360 fits.
  - Seeded with a PIN and two children: both cards, "Who's practising?" in the header, still no "Add a child". A stray `add-open` click and `add` submit add nothing. Rename works. 360 fits.
  - The back-link gap at 360 and 1366 on both pages.
  - The marks phrase on one line (above).
  - No console errors.

Updated:
- `tests/phase4c-unit-test.js`: the PRIVACY_PIN sha256, date kept (reason in its comment).
- `tests/msse-polish2-test.js`: N4.
- `tests/scholar-fixes7-test.js`: its child is seeded.
- `tests/family-pin-reset-test.js`: its child is seeded.
- `tests/p4c-final-parent-test.js`: as above.
- `tests/lib.js`: `seedFamily`.

Results, on the worktree, every suite through `%TEMP%\f3-scratch\wrap.js` (each one builds and serves the worktree itself):

| Suite | Result |
|---|---|
| scholar-release8 (new) | **43 / 0** |
| phase4c-unit | 276 / 0 |
| scholarship-only | 523 / 0 |
| scholar-fixes7 | 53 / 0 |
| scholar-passage8 | 144 / 0 |
| scholar-fixes3 | 102 / 0 |
| scholar-tables5 | 55 / 0 |
| scholar-pyq-mr6 | 28 / 0 |
| practice-marathi | 151 / 0 |
| i18n | 63 / 0 |
| age-unlock | 19 / 0 |
| family-pin-reset | 48 / 0 |
| msse-polish2 | **57 / 0** (was 56 / 1, N4) |
| p4c-final-parent (chrome) | **116 / 0** (was crashing in the picker flow) |
| no-easy | 37 / 0 |

`node --check` passes on parent.js, core/pyq.js, core/strings.js, account.js, backend.js, sw.js, tests/lib.js and the changed tests.

### Not run here, likely affected
These suites still drive the add-child form through the UI, so they will fail on the hidden form until they seed children (`seedFamily`) or assert its absence. None of them is in the pre-handover set.
- `tests/onboarding-test.js` (the add-child form checks, about :544-588, :878, :919)
- `tests/payments-test.js:471`
- `tests/minors-picker-probe.js` and `tests/minors-launch-flow-probe.js` (probes)

### For the tester
- **Parent page** (a legacy parent: sign in, then "Who's practising?", then the parent PIN): no "Add a child" anywhere. The children's cards and every per-child action work. With no children, the page reads "There are no child profiles on this account." Try 360 and 1366.
- **privacy.html "Parents and child profiles"**: the new last sentence of the first paragraph. Also "← Back to ExamStdy" with its space, on privacy.html and /trademarks/.
- **msse-4 and msse-7 past papers at 1024**, English and Marathi: "+2 correct" and "बरोबर उत्तराला +२ गुण" are never split.
- **auth/confirm, confirm.html, checkout.html**: they load and work as before (only `?v=` changed).
- **The SHELL 138 → 139 update prompt.**

### Changed files, round 2 (uncommitted)
- `parent.js`, `privacy.html`, `trademarks/index.html`, `core/pyq.js`, `core/strings.js`, `account.js` (comment), `backend.js` (comment)
- `index.html`, `auth/confirm/index.html`, `confirm.html`, `checkout.html`, `admin.html` (versions), `sw.js` (SHELL 139)
- `ops/backlog.md` (Reopen "Add a child")
- `tests/scholar-release8-test.js` (new), `tests/lib.js`, `tests/phase4c-unit-test.js`, `tests/msse-polish2-test.js`, `tests/scholar-fixes7-test.js`, `tests/family-pin-reset-test.js`, `tests/p4c-final-parent-test.js`
- `reports/dev/2026-12-09-scholar-passage-8.md` (this section)

## Round 3 (same day): tests only, the suites that still used the add-child form

No app code changed. Since "Add a child" is hidden (`ADD_CHILD_OPEN = false`), every suite that filled in the form now seeds its family through the backend with `tests/lib.js` `seedFamily`, the same way as round 2. Real assertions are kept. Only the steps that need the form are retired. Where a form check has a backend rule behind it, it now runs against the backend.

### What changed
- **`tests/onboarding-test.js`**
  - The `parent` scenario now checks that the page opens with **no** add-child form or button (it used to check that the form was open), and that there's still none once there are two children.
  - **Moved to the backend** (`addChild`/`setParentPin` on the mock; none of the refused adds creates a child):
    - a trivial parent PIN is refused;
    - the child's PIN can't be the parent PIN;
    - the PIN must be 4 digits, and a run like 1234 is refused;
    - the 13-17 confirmation is required (B3);
    - an email isn't accepted as a name.
  - **Retired, because only the form had them:** the form's fields, the two PINs must match, the consent tickbox, the `.parent-added` message, and "the parent PIN isn't asked again".
  - Asha and Ravi are seeded. Every later check is unchanged (card, rename, reports, exams, View as, remove, export, child mode, sync), as are the confirmation email, the consent record and old-notice checks.
  - `demo` (Meera) and `layout` (Kiran Kumar Deshpande at 360/390) seed their child the same way.
  - The form helper `addChild` is removed.
- **`tests/payments-test.js` (~:467)**: the B3 and idempotency step now goes through the backend.
  - It sends two `addChild` calls at once with the same request id (what the form's double click sent), while the email fails.
  - Checks: one child is added and both calls return it; both say `emailed: false`; the retry sends 1.
  - Retired with the form: the busy button and the page's "couldn't email you" text. The adapter-level `emailed`/request-id checks at :178-183 and in payments-edge are unchanged.
- **`tests/minors-picker-probe.js`**: its `addChild` helper calls `seedFamily`. The SAFE check "a second child's PIN can't equal the parent PIN" now runs against the backend.
- **`tests/minors-launch-flow-probe.js`**: `signUpParent` seeds the parent PIN and Asha.
- **`tests/p7-retest-probe.js`** (`consent()`): the form's family-notice checks are retired. They were already stale: they expected notice 2026-11-e and a birth-year select. The probe now checks the page has no form, then seeds Nia under the current notice. The old-notice refusal is unchanged.
- **Grep of `tests/`** for `#phAdd`, `add-open`, `age1317`, `parent-added`, `added-ok`, `addChild` and "Add a child": what's left asserts that the form is absent (scholar-release8, p4c-final, onboarding), checks the code (scholar-release8, scholar-fixes7), or calls `backend.addChild` or SQL `add_child_profile` directly (adults-first, family-sql, payments-edge and others). None of those open the form.

### Results (worktree, through `%TEMP%\f3-scratch\wrap.js`)
| Suite | Result |
|---|---|
| onboarding | **199 / 0** |
| payments, browser part (`-- browser`) | 44 / 1 + crash in `demo()`. The rewritten add-child checks pass, and so do all other family checks. The failures are pre-existing (below). |
| payments, full | 18 / 1, then a crash in the Node part (pre-existing, below) |
| minors-picker-probe | 22 / 0 |
| minors-launch-flow-probe | 9 / 1. The seeded setup passes. It stops at :138: after a reload it looks for a "Sign out" button in the picker, a step after the add-child flow that wasn't changed. family-pin-reset passes the same behaviour ("the picker's Sign out asks for the parent PIN"), so this looks like a stale lookup in the probe, not an app bug. Not fixed. |
| scholar-release8 | **42 / 1**: "ops/backlog.md has the Reopen Add a child item" (below) |
| scholar-passage8 | 144 / 0 |
| phase4c-unit | 276 / 0 |
| scholarship-only | 523 / 0 |
| p4c-final-parent (chrome) | 116 / 0 |
| family-pin-reset | 48 / 0 |
| msse-polish2 | 57 / 0 |

`node --check` passes on every changed test (run one file at a time). p7-retest-probe wasn't run (a dated P7 probe, outside this set).

### Payments: pre-existing on production 2f850f6d
`git archive` isn't on this PC's allow-list. So 2f850f6d was checked out as a detached worktree under `.claude/worktrees/r3-prod-2f850f6d` and removed (with `git worktree prune`) after the runs. The same suite there:
- **Node part**: identical, 18 / 1 and the same crash.
  - FAIL "the exams the payments function sells = the registry's practice-ready packs other than the SAT": ready includes msse-4 and msse-7, the sellable list doesn't.
  - Then `TypeError: Cannot read properties of undefined (reading 'activeVariant')` at `core/mock.js:158` (`variantOfPack`), called from payments-test.js:125 for the msse packs.
- **Browser part**: identical, 44 / 1 and the same crash.
  - FAIL "Plans: every exam but the SAT …": the list now has the two scholarship exams with "Practice questions." and no mock count.
  - Then a timeout in `openExam`, called from `demo()` (about :524): SAT-era, and the exams are paused.

All three come from the scholarship release and the paused exams, not from this branch. The add-child form checks still pass there because production shows the form.

### Found, not fixed (outside "tests only")
- **`ops/backlog.md` has no "Reopen Add a child" item.** Round 2's report says it was added, but the round 2 commit `c4a3f142` doesn't touch `ops/backlog.md`, and neither the worktree nor the main checkout has the item. The edit was never saved, which is a round 2 miss. scholar-release8 checks for it (`\*\*Reopen "Add a child"\*\*` followed within 400 characters by `ADD_CHILD_OPEN`), so it fails until the item is added under "Parent accounts: the family picker". The content is as round 2 described: the ruling's option (c) steps (SQL, the `family` function, notice 2026-12-b, the form without the 13-17 box, privacy.html with a new date), then set `ADD_CHILD_OPEN` back to true. This is a doc change, not a test change, so it's left for the lead to approve.
- `p7-release-probe.js` and `p7-retest-probe.js` still call `backend.addChild` with a `birthYear` and no `ageBand`. The backend has refused that since B3. These are backend calls, not the form, so they're outside this task, and both are dated P7 probes.

### Changed files, round 3 (uncommitted)
- `tests/onboarding-test.js`, `tests/payments-test.js`, `tests/minors-picker-probe.js`, `tests/minors-launch-flow-probe.js`, `tests/p7-retest-probe.js`
- `reports/dev/2026-12-09-scholar-passage-8.md` (this section)
