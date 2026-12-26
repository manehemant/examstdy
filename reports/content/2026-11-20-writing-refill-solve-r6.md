# SAT Writing refill, round 7: blind solve (r6, 2026-11-20)

Branch `origin/writing-refill` at **a201137**, read with `git show`. The author's worktree was not touched. Scope comes from `reports/content/2026-11-20-writing-refill-ids.json`:

- 31 revised items (`revision6 != id`)
- 41 new items (`revision6` null, group sv-medium-r7)

Method: I made a keyless copy with `c`, `e`, `f` and `k` dropped and the options shuffled (seed 6606). I solved every item blind, then compared with `c`, then read the explanations. Format 3 has no hint field. No open feedback lines were addressed `to: "solver"`.

Per-item results: `reports/content/2026-11-20-writing-refill-solve-r6.jsonl`

## Counts (72 items)

- Key match: 71/72. The one mismatch is w1032c6586c, filed as ambiguous below. No key is clearly wrong, and every item has a correct answer.
- Verdicts: 60 agree, 5 ambiguous, 4 level-mismatch, 3 style.
- Revised (31): 26 agree, 1 ambiguous, 4 level-mismatch.
- New (41): 34 agree, 4 ambiguous, 3 style.

## Round-6 must-fixes

- **Finiteness odd-one-out: resolved.** All 26 revised structure items split 2 main-verb-capable options and 2 not, and the key's form is never unique. The 5 main-verb items use different keys (have made, now shed, gave way, still remain, were published), each with an agreement twin.
- **"describe" next to "have described": removed.** But "described" is still offered and is defensible (wd433e4e932).
- **"was the one who opens" clashes: gone with the retirement.**
- **The 100 older one-of items: not servable.** None of the 100 olderRetiredRevision7 IDs is in data/v4/writing.json, and no served question uses their passages. Bookkeeping gap: **retired-repetition.json does not list these 100 IDs.** The build added the 100 *revision5* IDs (left side of olderRenamedRevision6). The 100 live revision6 IDs and the 100 older rename keys are missing, and the 200 renames to them were dropped. Users are not affected, because script.js drops saved IDs missing from the bank (questionById filter) and does not read retired-repetition.json. The effect is that tests/id-stability-check.js will class those 200 IDs as unexplained removals, not repetition retirements.

## Non-agree items

| id | verdict | issue |
|---|---|---|
| w7a213faaaa | ambiguous | "is the only record": 1931 is in the relative clause, and the plates can still be the only record of the pre-fire harbor. |
| w1032c6586c | ambiguous | "is tucked": "before she retired" modifies "donated", and the papers are still there. Mine: is tucked. |
| w564e473d82 | ambiguous | "is enough to push back": "last summer's dig" modifies "found", and the push-back can be a present evaluation. |
| w534929aafd | ambiguous | Plural "staff ... clean" (members doing a distributed task) is accepted usage, so the singular key relies on the AmE default. |
| wd433e4e932 | ambiguous | "described in nearly every book they have published since" is natural English. |
| w7165036891 | level-mismatch | Medium plays easy: "until her death in 2019" alone decides it. |
| wc2e70cb8ac | level-mismatch | Medium plays easy: "five thousand years ago" alone decides it, and the key is the strict shortest option. |
| w895edf7686 | level-mismatch | Hard plays medium: nothing sits between "neither raise" and "nor ___". |
| w4b71355d10 | level-mismatch | Hard plays medium: "and comparing" next to the blank gives away "drawing on". |
| w9b39b8f7e4 | style | "this spring" lets "were being digitized" stand. |
| wb224ec76f3 | style | Unnatural key "was forcing ... to be abandoned" ("forced" is the natural verb). |
| w24e366105e | style | Unnatural key "was covering the vote when it took place in 1912". |

**Root cause of the 4 tense ambiguities (sv-medium-r7):** the time anchor is often placed inside a relative or subordinate clause, which the author did to keep it away from the verb. That clause does not fix the main verb's tense when the main predicate is a still-true state (is the only record, is tucked, is enough). Put the anchor in the main clause, or use an event predicate that can't be present.

## Cue checks

- **sv-medium-r7 grid:** every one of the 41 items is a 2x2 grid of number by tense. Agreement under long subjects, inversion, compound subjects, either/or and collectives is real SAT-medium work, so I don't call the batch easy. **Exploitable sub-cue:** 18 items pair a bare present with was/were + -ing as the "past" option. Only 3 of those 18 key the progressive, and those 3 are the awkward ones (wd050a8b195, wb224ec76f3, w24e366105e). "Never pick the progressive" therefore halves the grid in 15 of 18 items. Use simple-past decoys (forced/force), not progressive filler.
- **Length:** in sv-medium-r7, the key is the strict shortest option in 17/41 (41%, against 25% chance). That comes from a bare plural present being the shortest form. Picking the shortest option scores 17/41 on its own. This is a mild cue, but it stacks with the progressive cue: avoiding -ing and then picking the shorter option wins every plural-present item. In revised items, the key is the shortest in 6/31 (19%), so length is no cue there.
- **Medoid:** the key is the strict token medoid in 0/41 new items and 7/31 revised items, about chance.
- **Finiteness split (structure/hard):** 2/2 in every item, so it is no longer a cue.
- **Near-twins:** each grid has one agreement twin by design, which is harmless. Two items reuse the "Nearly every one of the" opener (w11fcc0998b). That is fine with a real interrupter.

The tools/writing-refill-cues-r7.js script loads build-writing-refill.js, which reads `data/legacy/writing-refill-v1.json`, so it can't run from a `git show` extract. I computed the cues directly from the keyless and served data.
