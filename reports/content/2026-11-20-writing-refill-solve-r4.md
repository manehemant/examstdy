# SAT Writing refill, rounds 4 and 5: blind solve (2026-11-20)

Branch `origin/writing-refill` at **75a713c** (read with `git show`; the author's worktree was not touched). Changed set taken from `reports/content/2026-11-20-writing-refill-ids.json`: round 5 = `id != revision4` (56), round 4 = `revision4 != revision3` (52). Deduped, that is **90 items**: tense 12, modifier-hard 11, parallel-hard 15, finite-hard 13, and subject-verb 39 (sv-intervening 9, sv-inverted-collective 20, sv-hard 10).

Method: I made a keyless copy with `c`, `e`, `f` and `k` dropped and the options shuffled, solved every item blind, and only then compared with `c`. Format 3 has no hint field, so the hint-plus-options test does not apply. I read the explanations (`e`) only after comparing.

## Counts

- **Key match: 90/90 (100%). No wrong keys and no item without a correct answer.**
- Verdicts: 53 agree, 3 ambiguous, 11 level-mismatch, 10 style (5 cue, 5 unnatural), 13 notation-error (explanation only, key fine). Clean-agree rate: 53/90 = 59%.
- No feedback lines were addressed `to: "solver"`. All 350 earlier lines were marked fixed. I spot-checked the round-3 deictic-anchor fix on the changed SV stems: 16 of 18 present-keyed stems now have a tensed present verb. Two items still do not (below).

## Must-fix

| id | rule | key | issue |
|---|---|---|---|
| `wfd59de5ce6` | sv-inverted-collective | are preparing | **Ambiguous.** The anchor "With the strike entering its third week" has no tense, so "were preparing" is also grammatical. |
| `wbe991ee1f9` | sv-inverted-collective | are being lost | **Ambiguous.** "millions of liters of water" is a quantity, and a notional singular ("is being lost") is defensible. |
| `w4c4862fdcb` | parallel-hard | reduces feelings of anxiety. | **Giveaway.** Three options are "reducing ..." variants, so the key is the odd one out. |
| `wb40406f305` | parallel-hard | cut funding for schools. | **Giveaway.** Three options start with "cutting", so the key is the odd one out. |
| `w088a13c779` | sv-intervening | were losing | **Unnatural.** "When the old bridge closed in 1998, commuters ... were losing" puts the result in progress at the moment of its cause. |
| batch: finite-hard | 13 items | -- | **Cue.** The key is the only nonfinite or relative option in 13/13, and in about 21/22 bank-wide. "Never pick a finite verb" solves the cell. |
| batch: tense grid | 12 items | -- | **Cue.** The key is the medoid in 11/12 (tense 8/8) and the plain simple past in 10/12. |

## Should-fix

- **Ambiguous (minor).** `w38b550d7b6`: the only anchor is "Starting this fall". "were required" is defensible after the fact, and "will be required", the natural form, is not offered.
- **Level: easy items labeled medium.** `w8733b38bc0`, `w96a3f1c93d`, `w46ecba2bc0`, `wc38896457a`, `w62395b29eb`. Each has a single explicit past marker and a base/past/perfect/future grid. Under the no-easy-items rule these need a real decoy or should be retired.
- **Level: hard-labeled items that play as medium.** Tense: `w7fb437e28e`, `wc749027186`. Finite, comma-framed appositives where the key is the only -ing or relative option: `w65ad39a6a3`, `w468ed2c8a6`, `w71fe5c4a12`, `w2c8658adbe`. The no-comma reduced-relative items (`wec30a65ca5`, `w7c42875711`, `w12c8ec573d`, `w2ab212cc53`) are genuinely hard.
- **Odd-one-out opener (modifier).** `w2136430594`, `wd2fe6c12be`, `w72336265e5`: all three wrong options start with the same wrong subject. `w72336265e5` is also the strict shortest.
- **Forced past progressive reads awkwardly.** `w44ffaf87f5` ("were still allowing"), `w036fbb0427` ("Tucked ... were lying"), `wc78fca5344` ("was standing a row of cabinets"), `w35949b783e` (habitual "was reviewing ... before every playoff game"). None is a second key, because simple past is never offered. They are just less natural than "allowed / were / stood / reviewed".
- **Near-twin padding (batch, minor).** Round 5 cut the parallel medoid rate by adding wrong options that are wording variants of other wrong options ("communicating with all families" / "communicating with families"; "to open more cooling centers in / each summer"). Twins can be dropped as a pair. It is harmless when only one pair exists, but it produced the two giveaways above.
- **Explanation notation.** All 15 changed parallel-hard explanations end with a doubled period inside the quote ('twice a day.."').

## Progressive vs simple past (the requested check)

There is no double key in any tense/SV item. The SV grids offer only progressive past forms (was/were Xing) against present forms, never a simple past, so past progressive and simple past never compete. In the 20 mixed grids I solved (2 simple present + 2 past progressive, past anchor), the progressive is keyed by the anchor. The round-4 note says that bank-wide the mixed grids are keyed progressive 20/46, so form alone does not decide. The cost is naturalness, listed above. The tense grids never offer a progressive. In `w78714c2749`, "gave" is only weakly defensible ("will share ... next month, after they gave"), so the future-time-clause key "have given" stands.

## Cue table (changed items, keys, shuffled order irrelevant)

| rule | n | key shortest (ties) | key medoid | key longest |
|---|---|---|---|---|
| tense | 8 | 0 | **8** | 0 |
| tense-hard | 4 | 0 | 3 | 0 |
| modifier-hard | 11 | 1 | 2 | 0 |
| parallel-hard | 15 | 5 | 1 | 0 |
| finite-hard | 13 | 0 | 0 | 6 |
| sv (all) | 39 | 0 | 0 | 9 |

The shortest-key cue that round 5 targeted is gone in these items. What is left is the tense medoid, the finite form cue and odd-one-out wrong options.

## Files

- `reports/content/2026-11-20-writing-refill-solve-r4.jsonl`: 90 lines (id, my answer, key match, verdict, reason)
- `reports/content/feedback/sat-writing-refill-2026-11-20.jsonl`: 41 lines appended, all `open` (37 item lines to the author, 4 batch lines to the generator)
