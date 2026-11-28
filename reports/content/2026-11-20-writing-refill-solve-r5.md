# SAT Writing refill, round 6: blind solve (r5, 2026-11-20)

Branch `origin/writing-refill` at **164fc1e**, read with `git show`. The author's worktree was not touched. Scope comes from `reports/content/2026-11-20-writing-refill-ids.json`:

- 31 revised refill items (`revision5 != id`)
- 5 new items (`revision5` null, group finite-hard-b)
- 100 older renamed items (`olderRenamedRevision6`)

Total: **136 items**. Bank: data/v4 writing.json, format 3.

Method: I made a keyless copy with `c`, `e`, `f` and `k` dropped and the options shuffled (seed 5150). I solved every item blind and only then compared with `c`. I read the explanations afterwards. Format 3 has no hint field. No open feedback lines were addressed `to: "solver"`.

Per-item results: `reports/content/2026-11-20-writing-refill-solve-r5.jsonl`

## Counts

- **Key match: 136/136.** No wrong key and no item without a correct answer.
- Refill + new (36): 23 agree, 11 style (9 finite-cue, 2 unnatural), 1 ambiguous, 1 level-mismatch.
- Older (100): 95 level-mismatch, 5 style (unnatural key sentence). The keys are all right and none is ambiguous.

## r4 must-fixes: all five resolved

| r4 id | now | status |
|---|---|---|
| wfd59de5ce6 | w60b42d560e | Resolved. "As the strike enters its third week" gives a tensed present anchor. |
| wbe991ee1f9 | w3814752130 | Resolved. The subject is now a count noun ("the shallow ponds"), anchored by "are now covering". |
| w4c4862fdcb | w6971584a42 | Resolved. All four options have different forms. It now plays medium, not hard. |
| wb40406f305 | w5a1b8cd39a | Resolved. All four options have different forms. It now plays medium, not hard. |
| w088a13c779 | w2b8c952fa8 | Resolved. "During the five years that the old bridge was closed ... were spending" reads naturally. |

The r4 minor issue on w38b550d7b6 is also resolved (now w19d53f8a36, "Under the rules that take effect this fall"). The tense medoid cue is gone: the key is the token medoid in 1 of 11 tense items (wb849f81781). Doubled periods are gone from the explanations.

## Must-fix

| id | issue |
|---|---|
| **batch: finite-hard (27 bank-wide; 9 in scope)** | **Odd-one-out cue.** All 10 finite-keyed items use one option set: a bare finite verb, a "which" + finite form, an -ing form and a "having" form. That leaves exactly one bare finite verb. The 17 nonfinite-keyed items have three finite or pronoun-clause options and one nonfinite. "Pick the option whose finiteness differs from the other three" therefore solves about 25 of 27. In the finite-keyed items the key is also the token medoid. The 5 new items share one template and all key "have + past participle". The r4 rule ("never pick a finite verb") has been inverted, not removed. |
| **batch: 100 older "One of the / Every one of the"** | **Level mismatch.** They are correct and unambiguous, but they play easy, not SAT medium. A two-word subject and one front time word decide a 2x2 number-by-tense grid. They are also near-clones of each other. Retire them or rebuild them with real interruptions. |
| w78aa755a08, wdb7acb42ca, wce10bb8fec, web1d2d589e, w59e4a682fd | **Unnatural key sentence.** "Last spring, one of the ... was the one who opens the building" is a tense clash. |
| w97c1cb7bbd | **Ambiguous.** "describe" (the literary present for what books contain) is defensible next to the key "have described". |

## Should-fix

- **wb518b020a8:** "the small office where she started the business every week" makes "every week" modify "started". The verb should be "had started". The item also plays easy: one marker, with present perfect and future decoys.
- **wc854d507de:** plays easy. "About five thousand years ago" alone decides it, and the key "dried" is the strict shortest option.
- **w1e6101d457:** "..., before the lab was renovated in 2010, was placed a row of cabinets" is still awkward. The r4 "was standing" was swapped for a passive inversion.
- **Level, hard items that play medium:** w6971584a42, w5a1b8cd39a, and wb496bdf4df (the same "by the time" → past perfect rule as the medium items wee1e5458dc and wa17d9b6bcd).
- **Minor, no feedback filed:**
  - w08a3bce41d: the idiom is "drove the last spike". It also tests the same rule as wb849f81781.
  - w210f15457a: the key is the medoid, and "his reply" assumes a male mayor.
  - Near-twin wrong pairs remain in we03c79d1d1 and wf7904d8e7f. One pair per item is harmless, as agreed.

## Requested checks

- **Agreement grids with time anchors (older 100):** I found no double key. "Every one" and "one" are singular, and the front anchor sets the tense: "Last ..." takes the simple past, "Since ..." takes the present perfect. "were" or "have been" is never defensible. The key is the strict shortest option in 20/100 items (the past-vs-perfect grid with a "Last" anchor), which is not a cue.
- **"by the time" / "since ... have" tense grids:** wee1e5458dc, wa17d9b6bcd and wb496bdf4df ("had" + past participle) are single-key. "rose" in wee1e5458dc is the usual SAT-wrong simple past. The "since" items (w08a3bce41d, wb849f81781) correctly key the simple past in the since-clause. The future time clauses (w768106dc89, w11049fdd27) key "have given" / "have finished", and the bare present is not offered. The only double key is w97c1cb7bbd.
- **Length cue (36 refill/new):** the key is the strict shortest option in 6 of 36 items. In the tense items, a simple-past key is the shortest in 4 of 5, which is natural.
