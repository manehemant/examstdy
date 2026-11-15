# e25-practice handoff (paused 2026-11-15)

Branch `e25-practice`, from origin/e18-exams 928fb3a. Pushed.
Not yet merged with origin/e18-exams or origin/phase-4c again. Merge both (no rebase) before the final push.

## Done
- `tools/content-schema.js` has a `select-sentence` qtype:
  - options 2-26, single key, stem and explanation required, in ORDER_QTYPES;
  - fixedOrder must be `true`: an error if it is missing or has any other value;
  - warning `sentence` when an option isn't exactly one sentence;
  - cue-longest is skipped for this type.
- `node --check` passes. No tests have been run on this branch.

## Next, in order
1. **Schema docs and validator tests.**
   - Add a select-sentence row to content/SCHEMA.md.
   - Add validator tests to tests/content-toolchain-test.js as a separate block. Don't add to the shared fixture: that would change its counts.
   - Cover: a valid item; fixedOrder missing; fixedOrder false; two keys; the non-sentence warning; the build keeps the written order.
2. **`tools/build-content.js --include-reviewed`.**
   - Ships reviewed and approved items into `content-test/` (git-ignore it).
   - The manifest's `dir` stays `"content-dist/"`, so content-test/ is a drop-in overlay for the server.
   - Also writes `content-test/packs/<id>/pack.js` (manifest embedded) and `content-test/packs/registry.js`.
   - Restrict each pack to the banks its pack.json syllabus names (build-packs `banksOf`). That matches the requested map exactly.
   - Reviewed items exist for every bank; none are approved.
3. **Manifest blocks in pack.js.**
   - In tools/build-packs.js TEMPLATE and in the 6 non-SAT pack.js files, add a `// BEGIN manifest.json` block (`const MANIFEST = null;`) followed by `if (MANIFEST) root.LOADER.register(MANIFEST);`.
   - Reset the block to null when manifest.json is gone.
   - Make `built()` and `registrySource()` accept an alternate source directory, for the test build.
4. **Deploy files.**
   - render.yaml: copy `content-dist` only if it exists, never content-test or content-preview. Copy `core/runner.js` and add it to the checksum.
   - sw.js: add core/runner.js to SHELL_FILES, cache content-dist chunks when first used, bump SHELL_VERSION.
5. **core/scoring.js.**
   - `itemParams` uses `QTYPES.of(q).guessFloor` when QTYPES is loaded. I checked this gives SAT exactly the same values.
   - Add `marks(result, scheme)`: correct, wrong, blank, full, partial (pairs or `{chosen, minCorrect, marks}`), otherwise.
6. **core/runner.js, a parallel runner** (details in Design decisions below).
   - Home inside #examHome: Today plan, level line, cards per subject with a chapter choice, and an Auto set.
   - Its own #pfQuiz and #pfResults screens.
   - QTYPES render the questions.
   - Delegating QTYPES.ui handlers route to the runner only while #pfQuiz is on show.
   - Keys as in SAT.
   - Marking scheme: from the default variant's section, matched by subject and qtype; fall back to the subject's first section. GRE is unscored (raw number right).
   - Hinted answers get their marks but count u:0, not mastered.
   - Chart value: θ, then expectedMarks over the series' sections divided by chartScale.max. GRE uses scaleFraction.
7. **script.js:** one generic showScreen line that hides `main .screen[data-pf-screen]`. Cache-bust script.js and styles.css, and add the runner.js script tag.
8. **core/workspace.js:** open the runner when the pack has a registered manifest.
9. **Tests.**
   - Add an `overlay` option to tests/route-server.js.
   - Write tests/platform-practice-test.js.
   - Run the full regression.

## Design decisions
- **Parallel runner, not script.js's quiz.** That quiz is tied to SAT-only recording and to the #results DOM the golden master captures. The runner reuses the CSS, QTYPES and the pack-aware dashboard functions in script.js.
- **Storage.** No new key kinds. It uses only xp.<pack>.(scores|level|plan|practice) and xp.<bank>.(seen|mistakes), plus platform-wide daily and stats through recordAnswers.
  - These keys stay on the device, because SCOPES lists only SAT.
  - They are included in the data export already.
  - **Open question for compliance:** add the new packs to SCOPES and the SQL so the keys sync.

## Failing tests
None run yet.
