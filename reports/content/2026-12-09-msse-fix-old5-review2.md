# msse-fix-old5-2026: re-review, round 2 (xp-quality-reviewer, 2026-12-09)

Branch `msse-fix-old5-2026` (worktree `.claude/worktrees/old5fix`) at `2680a28b` ("Content fix round 2"). Diff reviewed: `git diff HEAD~1 HEAD`. Inputs: my round-1 review `reports/content/2026-12-09-msse-fix-old5-review.md`, and the author's "Round 2" section in `reports/content/2026-12-09-msse-fix-old5-author.md`. Nothing is committed by me, and no content or status was changed.

## Verdict: PASS (all four items)

| Item | Round-2 change | Verdict | Promotable now |
|---|---|---|---|
| `msse-math:8hwmgjl69o` | `content.mr.explanation`: "टक्के-अंक" → "शेकडा-अंक"; last sentence ends "…चुकीचे आहेत."; rev 3 → 4 | **PASS** | **Yes** (stays `approved`; out of practice as disputed) |
| `msse-math:adp79gp1vv` | none in round 2 (PASS in round 1) | **PASS** | **Yes** (stays `approved`) |
| `msse-math:waqjy2wx7p` | `difficulty.toughness` 2 → 1; label and `packs.msse-4.level` stay medium; notes and revision; rev 2 → 3 | **PASS** (round-1 FLAG cleared) | **Yes** (stays `approved`; out of practice under `practice.pyq.floor`) |
| `msse-math:a086zmmszv` | `fig.alt` only, plus notes and revision; rev 1 → 2 | **PASS** (round-1 alt FLAG cleared) | **Yes** (stays `approved`; landing five) |

**Promotable list: `8hwmgjl69o`, `adp79gp1vv`, `waqjy2wx7p`, `a086zmmszv`.** None needs a status change; the coordinator merges, the owner approves.

## 1. Nothing else changed

Field-level JSON diff of the two content files, HEAD~1 → HEAD (`%TEMP%\old5rev2\cmp.js`). Only three items differ, and only in these paths:
- **a086zmmszv:** `rev`, `content.mr.tr.rev`, `fig.alt`, `revisions[0]` (new), `notes` (appended dated line).
- **waqjy2wx7p:** `rev`, `content.mr.tr.rev`, `difficulty.toughness`, `revisions[1]` (new), `notes` ("medium/t2" → "medium/t1 (plays easy; … practice.pyq.floor …)").
- **8hwmgjl69o:** `rev`, `content.mr.explanation`, `content.mr.tr.rev`, `revisions[2]` (new).

Stem, options, key, `fixedOrder`, figure file, sources, review logs, `status`, labels and levels are unchanged on all three. Earlier `revisions` entries are untouched (append-only). adp79gp1vv is unchanged. The other changed files are build outputs (re-hashed `numbers`, `operations`, `geometry` en chunks and the `geometry` mr chunk, two `content-dist/q/` link files, the msse-4 and msse-7 manifests and `pack.js`, `registry.js` cache-busters), the author's report and three appended feedback lines. msse-7's manifest changes only by chunk file names and hashes (it shares the msse-math chunks).

## 2. `waqjy2wx7p`: PASS

Checked against the **built** data, not only the source:
- `content-dist/msse-math/numbers.672c988c7649.en.json` row: `d: "medium"`, `lv: {"msse-4": "medium"}`, `tg: 1`, `py: PUP Class 5, 2026, n 31`, no `kd`.
- `packs/msse-4/manifest.json` practice bucket for `msse-math.numbers.greatest-smallest`: `medium|MSCE PUP Class 5|2026|0|1` → `medium|MSCE PUP Class 5|2026|1|1`. Flag bit 1 is "toughness 1" (`build-content.js` `practiceBucket`), so the runner's counts also treat it as below the floor.
- `core/pyq.js` run on the loader's mapping of that row, with `packs/msse-4/pack.json` (`practice.pyq.floor: true`): `belowFloor` true, `isDisputed` false, `isReserved` false, **`inPractice` false**. It stays in the Feb 2026 old Class 5 full paper as printed.
- `tests/msse-test.js` "an old question that plays easy (toughness 1) under a medium label stays out of practice" passes.

Level: medium label + t1 is right for an item that a stem constraint plus "biggest of the rest" decides (round-1 §3). The notes and revision line now say so. Key 98760 unchanged (round-1 exhaustive solve stands).

The item still has a `?q=` link file (`content-dist/q/waqjy2wx7p.json`, as before round 1); its teaser shows only after an answer (`core/landing.js` renders it inside `if (done)`). Not a round-2 change and not a fault, noted for completeness.

## 3. `a086zmmszv`: PASS

New alt: "A circle with six straight segments drawn from its centre to the circle, ending at about the 12, 1:30, 4:30, 5:30, 7:30 and 10:30 clock positions."

**Matches the figure.** I viewed `content/msse-math/img/pse-2026-p1-both-q59.png`. Centre about (117, 122); endpoints about (127, 18), (188, 45), (196, 188), (143, 222), (47, 195), (38, 55). Bearings clockwise from 12: about 6°, 43°, 130°, 165°, 224°, 310°, which agrees with the author's 6/43/130/164/224/309.
- Six segments from the centre: correct.
- 12, 1:30, 5:30, 7:30: correct to the clock face.
- "About 4:30" and "about 10:30" are really about 4:20 and 10:20 (5° off). The pair is still opposite in the alt (4:30/10:30) as in the figure (130°/310°), so the rounding changes no diameter.
- 12/5:30 reads as non-opposite in the alt (12's opposite is 6) as in the figure (about 21° short of straight). So the trap survives for a non-sighted reader, and is not exaggerated into a straight line.

**No answer cue.**
- It classifies nothing: no "diameter", "through the centre", "edge to edge" or count of opposite pairs.
- The only number it gives is 6 segments, and 6 appears in all four options, so it singles none out.
- A screen-reader user now has to do the same work as a sighted one (find the opposite pairs, then count halves), and can actually reach (2, 6), which the old alt did not allow.
- The alt is the only figure text (`fig.alt` is single-language by schema; `core/qlink.js` and `core/landing.js` read only it). The Marathi explanation's "आकृतीत २ व्यास आहेत" is post-answer text, which is fine.

Built check: the new alt is in `content-dist/q/a086zmmszv.json` and `geometry.483c738e82fa.en.json`; the old alt appears nowhere in `content/` or `content-dist/`. Its teaser ("…In the figure two segments pass") shows only after an answer, so it is not a pre-answer cue. Landing five unchanged: `7f0q5zl0je, jqf27tslxs, k9nmw8a8se, 0cam59uov6, a086zmmszv`.

## 4. `8hwmgjl69o`: PASS

- **"(20 शेकडा-अंक)":** correct, and now matches the stem's शेकडा and the explanation's "शेकडा 60 / शेकडा 40". It is a calque of "percentage points", but the same sentence glosses it ("दोन शेकडा प्रमाणांतील 20 चा फरक … पुरुषांच्या संख्येच्या 20% नव्हे"), so a Class 4 parent or teacher reads it without trouble. Natural enough for an explanation.
- **"…दोन्ही पर्याय कोणत्याही अर्थाने चुकीचे आहेत.":** grammatical; plural "आहेत" agrees with "दोन्ही पर्याय". The sentence is now complete.
- The rest of the Marathi explanation is unchanged; the mathematics (840, 60/40, 50%) is unchanged and correct.
- `tr` stays draft (rev 4), and the built msse-4 chunks carry no Marathi row for this item (only `operations.72de8fcd0f42.en.json` and the id index list it). So the Marathi does not ship until satprep-content-reviewer's native read, which is the right gate.
- Disputed status, key and the English text unchanged; `isDisputed` true and `inPractice` false on the built row.

## 5. `adp79gp1vv`: PASS (carried from round 1)

No change in round 2 (confirmed by the field diff). Round-1 verdict stands: key Figure (3), Marathi fix correct, medium-hard/t3, spare 1 on the msse-4 landing.

## 6. Commands (run by me at `2680a28b`)

| Command | Result |
|---|---|
| `node tools/validate-content.js msse-math --strict --base origin/msse-pyq-1721-release` | 1092 items (1069 approved, 4 flagged, 19 retired), **0 errors, 0 warnings** |
| `node tools/validate-content.js msse-math --strict --sweep` | same, **0 errors, 0 warnings** |
| `node tools/build-content.js --check` | up to date (msse-4 version `9bdd1e0567ab`, msse-7 `e3ee7150e5ca`) |
| `node tools/build-packs.js --check` | all packs and `registry.js` up to date |
| `node tools/landing-five.js --check msse-4 msse-7` | both up to date (5 + 10 spares) |
| `node tests/msse-test.js` | **121 passed, 0 failed** |
| `git status --short` | clean |

No generator is involved (fixed-order past-paper items), so no seed sweep or generator `--check` applies. Item-level cue status: the a086zmmszv alt cue is gone; the waqjy2wx7p stem-readable distractors are handled by t1 (out of practice); the adp79gp1vv per-part consensus remains documented (past paper, not editable). No new cue found.

## 7. Feedback, scorecards, spot check, numbers

- **Feedback** (`reports/content/feedback/msse-fix-old5-2026.jsonl`): the author's lines 5 to 7 mark lines 1 to 3 fixed, and I confirm all three. Their `fixedIn` says "uncommitted", which went stale when the operator committed `2680a28b`; cosmetic, no action needed. Line 4 (to solver: read `fig.alt` as a keyless solver would) stays open for the solver's checklist. No new feedback lines from this round.
- **Scorecards:** `reports/content/2026-12-09-msse-fix-old5-review2.scorecards.jsonl`.
- **Human spot check (owner).** 2% of the 3 items changed in round 2, rounded up to 1, with seed 20261209. Index = 20261209 mod 3 = 1 in the order (8hwmgjl69o, waqjy2wx7p, a086zmmszv), which picks **waqjy2wx7p**. (adp79gp1vv was round 1's sample.)
  - Open `/msse-4/?q=waqjy2wx7p`. Solve it: each digit once rules out 98769 and 98768; 98760 is even with digit sum 30, so it is divisible by 6 and larger than 98754. The answer is option 1.
  - Then confirm it does not appear in topic, daily or mini-mock practice for msse-4 (it should show only in the Feb 2026 old Class 5 full paper).
- **Error rates (Wilson 95%):**
  - Wrong keys: 0/4 (0–49%).
  - Round-2 changes with a fault: 0/3 (0–56%).
  - Items with an open fault after round 2: 0/4 (0–49%).
  - Stem, option, key or status edits: 0.

**PASS. Promotable now: 8hwmgjl69o, adp79gp1vv, waqjy2wx7p, a086zmmszv** (all stay `approved`). The one remaining gate is outside this review: the native read of the draft Marathi on 8hwmgjl69o and waqjy2wx7p, which do not ship until it happens.

Scratch, not committed: `C:\Users\anoop\AppData\Local\Temp\old5rev2\` (`cmp.js`, `built.js`, `built2.js`).
