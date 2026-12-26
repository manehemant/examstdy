# scholar-validators-15: official-weight source check and facts freshness warning (2026-12-09)

Branch `scholar-validators-15` (worktree `.claude/worktrees/val15`, from `origin/scholar-r14` @ 23d77656). This change is tooling, pack.json notes, one new test and one doc paragraph. No page code changed and no shipped file changed. Nothing is committed; that is for the operator. I did not touch core/mock.js, core/strings.js, core/i18n.js, styles.css or tests/scholar-r14-test.js.

## Background

Compliance N1 and N2 (reports/compliance/2026-12-09-scholar-fixes-3-delta-7f28f370.md on production). `core/workspace.js` `weightKind` returns "official", which the page shows as "about N% (official)", for any chapter that meets all three conditions:
- it has a numeric `weight`;
- `estimated` is not `true` (a missing field counts as official, because `EXAM_PACKS.syllabus` uses `estimated: t.estimated === true`);
- its `method` is not a past-paper count (`pyq-count-YYYY-YYYY`).

Nothing checked that such a weight really comes from the conducting body.

## The rule

The validator is `node tools/build-packs.js --check`. It runs `validate(id)` on every pack, paused ones included. It now also runs a new `checkFacts(pack, { today })`.

**N1 (error, fails `--check`).** Every chapter that the workspace would label official must have `"weightSource": "<source id>"`. That id must meet all of these:
- it resolves to an entry in the pack's `sources` or `facts.sources`;
- that entry has `"byConductingBody": true`;
- that entry has an `https://` url.

The test uses the same condition as `weightKind`: a numeric weight, `estimated !== true`, and no `pyq-count-YYYY-YYYY` method. It reads both syllabus shapes: the plan shape (`syllabus[].chapters[]`) and the model shape (`syllabus.sections[].domains[].topics[]`). An estimated weight, a past-paper count, or a chapter with no weight needs nothing.

**N2 (warning, exit code unchanged).** A live (unpaused) pack prints `packs/<id>: warn facts.verifiedOn is <date>, <n> days ago (over 180): ...` when `facts.verifiedOn` is more than 180 days old. It prints a "missing" warning when there is no date. Paused packs are skipped. This is the validator's first warning channel. It follows the `warn` wording of tools/validate-content.js, and the pack still counts as valid.

**Schema.** There are two small fields and no new structure:
- `chapter.weightSource` reuses the existing source-id convention (the same ids that facts' `source` fields use).
- `sources.<id>.byConductingBody: true` is set only on documents the conducting body itself publishes.

Both are notes for the validator. `published()` in tools/build-packs.js drops them wherever they appear (`NOTE_KEYS`), so the page never receives them. The rule is documented in ops/platform-plan.md section 1, after the pack.json example.

## Data added

| Pack | Chapters given `weightSource` | Source flagged `byConductingBody` |
|---|---|---|
| msse-4 | 42 (all; method `msce-syllabus-2025-11-unit-weight`) | `msce-syllabus-2025-11` (https://2027.puppssmsce.in/scholarship-syllabus, MSCE's syllabus page with the भारांश) |
| msse-7 | 42 (all) | `msce-syllabus-2025-11` |
| gre (paused; the check runs on it) | 1 (`gre-v.rc`, 0.50) | `ets-verbal` (ETS Verbal Reasoning overview: "About half of the measure ... passages", quoted in packs/gre/facts.md) |

No other pack has an official-labelled weight. jee-main, jee-adv and neet are all estimated, upsc-pre and mpsc-pre are pyq-count, and sat has no weights. The real packs therefore have 85 such chapters, and all 85 are now cited. I flagged only the cited sources. Other MSCE and ETS entries are left unflagged, so nothing is marked that I haven't checked.

## Files

- `tools/build-packs.js`:
  - `NOTE_KEYS` and `dropNotes()`, used by `published()`;
  - `FRESH_DAYS = 180`, `weightedChapters()` and `checkFacts()`;
  - `validate()` throws on `checkFacts` errors;
  - the CLI prints `warn` lines;
  - the header usage text is updated;
  - the exports add `checkFacts`, `NOTE_KEYS` and `FRESH_DAYS`.
- `packs/msse-4/pack.json`, `packs/msse-7/pack.json`, `packs/gre/pack.json`: the fields above.
- `tests/pack-facts-test.js` (new).
- `ops/platform-plan.md`: one paragraph on chapter weights.

## Verification

- `node --check tools/build-packs.js`: OK.
- Before the pack.json edits, `node tools/build-packs.js --check` reported INVALID for msse-4, msse-7 and gre (uncited official weights). So the check finds exactly the three packs the compliance note names.
- After the edits, `node tools/build-packs.js --check` reports every pack.js and registry.js **up to date**, with exit 0 and no warnings today. msse-4 and msse-7 were verified on 2026-12-06, so the first warning will appear after 2027-06-04.
- `node tools/build-content.js --check`: up to date (14 banks; msse-4 1221 and msse-7 1223 questions, unchanged).
- `node tests/pack-facts-test.js`: **39 passed, 0 failed**. It covers:
  - all 9 real packs: no errors or warnings on 2026-12-09, and `validate()` passes;
  - the count of official-labelled chapters is 85;
  - fixtures that must fail: no weightSource, no `estimated` field at all, an unflagged source, an unknown id, an http url, and the model-shape syllabus;
  - fixtures that must pass: an estimated weight, a pyq-count method, and a chapter with no weight;
  - freshness: 342 days old warns with no error, 180 days does not warn, 181 days warns, a paused pack does not warn, and a missing date warns;
  - the notes are absent from the published JSON and from pack.js;
  - CLI on a temp copy: removing one chapter's weightSource gives `--check` exit 1 with `packs/msse-4: INVALID chapter msse-mr.fl-comprehension (shown as an official share): needs weightSource ...`. A verifiedOn of 2025-01-01 prints `packs/msse-4: warn facts.verifiedOn is 2025-01-01, ... days ago (over 180)` and exits 0;
  - the real tree passes `--check`.
- Neighbouring suites (`node tests/run-suites.js ...`):
  - build-packs-safety-test 8/0, exam-routing-test 162/0, content-toolchain-test 267/0, civil-pause-test 190/0.
  - pack-test and loader-test fail, but not because of this change. Their failures compare SAT's `TOPIC_NAMES`, `RW_DOMAINS` and similar against `script.js@6c0320d`, and loader-test compares render.yaml, the index.html script order and `expand()` against `@04e7ca4`. This change doesn't touch any of those files, and every pack.js and registry.js stays byte-identical. Because I can't run git in the worktree, I didn't re-run these two suites on the base commit to show the failures were already there.
- I did not do a browser run: no file the page loads changed. registry.js hashes and pack.js bytes are the same, so `SHELL_VERSION` and the cache strings need no bump.

## Shipped-file impact

**None.** The build drops `weightSource` and `byConductingBody` (`NOTE_KEYS` in `published()`). msse-4, msse-7 and gre already had other notes removed (trademark.rules, contentHold/paused), so their published JSON was already re-serialised the same way. `node tools/build-packs.js --check` confirms that packs/*/pack.js and packs/registry.js are unchanged, with no rebuild needed. bank.js and content-dist are untouched.

## Notes for the tester and compliance

- The warning uses the real date. In a CI or tester run after 2027-06-04, `--check` will print warn lines for msse-4 and msse-7 but still pass. The test pins `today` to 2026-12-09.
- `byConductingBody` is a claim about the source. Compliance may want to confirm that the two flags (MSCE syllabus page, ETS Verbal overview) are right; both are already the sources cited in packs/msse/facts.md and packs/gre/facts.md.
- GRE `gre-v.rc` stays "about 50% (official)" on ETS's "about half"; facts.md already notes it is an approximation. Changing that label is out of scope here.
- Saved progress: no effect (no question ids, banks or page code touched).
