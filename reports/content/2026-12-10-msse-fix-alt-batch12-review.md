# msse-intel alt-text batch 12: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer. This is a strict change audit to the same standard as the batch 7 to 11 reviews.
- **Worktree / branch:** `.claude/worktrees/alt12`, `msse-fix-alt-batch12` @ 62719cf7 (author round and blind solve committed). The batch is the diff against `origin/msse-fix-alt-batch11`.
- **Inputs:**
  - the author report and the blind solve;
  - feedback line 1 (solver to reviewer);
  - the three records, new and at the base;
  - the three PNGs, read at ×1 and zoomed (×2, ×3, ×6), with pixel column scans;
  - the batch 11 review, for the standing rulings.
- **Scope (3 items, all `draft`):**
  - `pup-pyq-2022`: ann2hodhb4 (Q60, like terms);
  - `pse-pyq-2026` (April 2026 Class 4, reserved for full papers, `tr.status` reviewed): habjtw237l (Q74, water image);
  - `pss-pyq-2018`: uhsvgyzhhf (Q74, paper folding).
- **Not done:** no edit in `content/`, no status change, no commit.
- **Scripts (scratch, `%TEMP%\rev12\`):**
  - `fd.js`: field diff against the base;
  - `zoom.js`: nearest-neighbour crops on batch 5's decoder;
  - `col.js`: dark-pixel runs down image columns, used for the ring gaps;
  - `cues.js`: lengths, banned words and per-slot medoid;
  - `fb.js`: appends to the feedback file only.

## Verdict: FAIL for the batch (2 of 3 promotable)

| Item | Key | Alt | Explanation | Level | Verdict |
|---|---|---|---|---|---|
| ann2hodhb4 (like terms) | (4) agree | true | true | mh t3 kept: confirmed (low end, not t1) | PASS |
| habjtw237l (water) | (1) agree | true; (4) now right | true | mh t3 kept: confirmed, not t1 | PASS (one non-blocking nit) |
| uhsvgyzhhf (folding) | (1) agree | true | true | **hard t4 plays easy → medium t1** | **FLAG (blocking, level only)** |

## 1. Bookkeeping (`fd.js` against `origin/msse-fix-alt-batch11`)

- Three content lines changed, one per file. Line counts are unchanged (53/60/58), and only the three batch ids differ.
- **Fields changed:** `fig.alt`, EN and MR explanation, `rev` (+1), `content.mr.tr.rev` (= `rev`), `review.status` (approved → draft), two appended `review.log` entries (operator flag, then author → draft) and one appended `revisions` entry.
- **Unchanged:** stems, options, `key`, `fixedOrder`, `fig.src`, hints, levels, `key_note`, `notes`, `_pyq-keys`. `generator` is null (PYQ).
- **Keys against `key_note`:** 4, 1, 1. Each matches MSCE's final key in both media.
- `tr.status`: "reviewed" on habjtw237l, "draft" on the other two.

## 2. Keys, solved from the print and from the alt alone

- **ann2hodhb4 → (4).** Every question shape has all its sides but one lined just inside: hexagon 5 of 6 (top bare), trapezium 3 of 4 (long top bare), triangle 2 of 3 (right bare). The octagon has 7 of 8 lined with the top bare (×3). (1) has 2 of 4, (3) has 3 of 5, and (2) has no straight sides.
- **habjtw237l → (1).** I flipped the question top to bottom in my head and checked it part by part at ×2 and ×6: the hatched point goes to the bottom, the ring stays nearer the knob, the knob points down, and the band goes near the top with its thin white strip against the outline. Only (1) has all four.
- **uhsvgyzhhf → (1).** The triangle is one eighth of the square (×3: upright side at the bottom middle, rising to just below the centre; long side on the centre-to-corner diagonal). Its bottom side is the paper's outer edge. The dot is whole, about 1 px inside that edge, 0.33 of the way from the upright side to the corner. Reflecting across the diagonal puts a second dot on the right edge, a third of a half side below the middle. The two middle folds then give eight whole dots, two by each side, one either side of its middle.

All three match the stored key, and each alt leaves exactly one option.

## 3. Alt text against the print

- **ann2hodhb4 (×1, octagon ×3):** every count and every bare side is true, including (1)'s bare bottom and right sides and (3)'s bare upper-right and lower-right sides.
- **habjtw237l (×2 and ×6; column scans at ×1 through the ring's centre).** Gaps are knob-to-ring / ring-to-hatched part, at ×1:

| Figure | Gaps | Alt clause | True? |
|---|---|---|---|
| Question | 4 / 22 px | ring "below" the hatched part, then the knob | yes |
| (1) | 5 / 22 | "nearer the knob" | yes |
| (3) | (same as question) | "nearer the knob" | yes |
| (4) | 6 / 16 | "nearer the knob" | yes |
| (2) | 2 / 4 | "almost touching the hatched part" | yes, but see below |

  - **(4), the old error:** at ×6 the band runs against the outline at the top, with no white strip, and the ring sits where (1)'s does. The old "band and circle in different places" was wrong. The new clause is exact.
  - **(2):** the white panel's straight top edge stops well short of the outline. The band is lower than in (1). The ring is 4 px from the hatched point, so "almost touching" is true. But the ring is 2 px from the knob, so it is still nearer the knob. Set against "nearer the knob" on the other three, the wording can suggest otherwise. This is a non-blocking nit (feedback line 3). The band alone decides the key, so the nit affects neither the key nor single-answer.
  - The question clauses (shield pointed at top, hatched part's lower edge peaking at its middle, knob, straight sides narrowing to the band, white strip below) are true.
- **uhsvgyzhhf (×3):** every clause is true: the triangle's sides, "up to near the centre", "about a third of the way", and "whole dots, against the edge" for (1) (the dots touch the edges). (2) and (4) have four half dots on top/bottom and left/right; (3) has eight half dots at (1)'s places. (1)'s printed dots are loosely placed (the bottom pair about halfway along the half side, the top pair 0.37 to 0.44 of the way). No option differs on place, though, and neither the alt nor the explanation claims an exact place in (1).
- **Banned words** (batch 10 list plus "odd"): 0 hits in the alts. **Explanations:** 0 hits for "correct", "बरोबर", "option n", "पर्याय n", "mirror image of", "exact copy" and "same picture".

## 4. Explanations

- **ann2hodhb4:** exact. Every relation is stated with the bare side, and each figure is named by its bracketed number with its count.
- **habjtw237l:** exact. The three distractor faults match the print. "(3) still has the pointed end at the top, so nothing has moved" is a statement about orientation, not a claim that (3) is a copy. (2)'s "ring almost touching the hatched part" carries the same nit as the alt.
- **uhsvgyzhhf:** exact. It covers the eighth fold, the outer-edge dot, the reflection onto the right edge "just below its middle" (a third of a half side), the count fault of (2) and (4), and the half-dot fault of (2) to (4).
- No explanation calls a distractor an exact copy or an exact transform.

## 5. Levels (owner norm: nothing easy; medium must not play easy, hard must not play medium)

**Standing ruling (batches 3, 5, 7 and 8).** An item goes to t1 when every distractor falls at a glance on one visible feature, read off the question with no lookup or transform (a6mpw6sf1x, s7ar926nq0, ehms5lunh1, fo8y8eao3p, z8blkxn0n5). It does not go to t1 when the separating feature needs the transform or a discovered relation (cyeewog8vy, n0sknittag).

- **ann2hodhb4: mh t3 kept, at the low end, and not t1.**
  - The solver's "one count separates all four" holds only after the pupil has found the relation, all sides but one lined. That relation is the concept the item tests, and it has to be discovered across shapes with 6, 4 and 3 sides.
  - The visible marker, inner lines, is on all four answers, including the circle's inner circle, so nothing separates the answers at a glance.
  - Once the relation is found, (1) and (2) fall quickly and (3) needs a count of bare sides.
  - Medium t2 is equally defensible (the n0sknittag shape), so mh t3 is not a mismatch. No change.
- **habjtw237l: mh t3 confirmed, and not t1.**
  - The band's place does separate all four, but only against the flipped question.
  - (3) falls at a glance. (2) needs a look at the lowered band and panel.
  - (4) differs only by the missing thin white strip, a fine detail at ×1.
  - This is the jeowzi0mge / ie3q8ex5qh shape. Medium t2 would be the floor if anyone pressed it, but mh holds.
- **uhsvgyzhhf: hard t4 is a level mismatch. Relabel to medium t1 (blocking).**
  - Only (1) has whole dots, and the question's dot is whole. The half dots of (2), (3) and (4) are plain semicircles at ×1.
  - So one visible feature, matched straight to the question, removes all three distractors, and no unfolding is needed. The count separates only (2) and (4), and both fail on kind anyway.
  - The author called (3) "the fine trap", but it is fine only for a pupil who unfolds and ignores the dot's kind. A pupil who just matches what the dot looks like gets the key.
  - This is the z8blkxn0n5 shape: "matching the question's strip picks the key without any mirror reasoning", endorsed at medium t1. It is also fo8y8eao3p's shape: one feature separates all four answers at a glance.
  - The paper-folding norm (hard t4) does not override a one-marker decision. 1yskrw9sgr and 5fk08io75f needed real unfolding to separate their options; this item does not.
  - I am overruling both the author (hard t4) and the solver (t3–4).
  - **Fix:** `difficulty.label` medium, `toughness` 1, `packs.msse-7.level` medium, with rev, revisions and review.log entries. Nothing else changes. Through `practice.pyq.floor` (confirmed in `packs/msse-7/pack.json`) the item then leaves practice and stays in the 2018 PSS full paper as printed.
- **Printed-easy check:** one hit (uhsvgyzhhf). None of the three is labelled easy.

## 6. Hints

- All three are unchanged and each names a method: feature comparison, the water rule and layer counting.
- The options are "Figure (n)" / "आकृती (n)", so the hint-plus-options test settles nothing. habjtw237l's hint removes only (3).

## 7. Marathi proofread

**habjtw237l (required, `tr.status` reviewed): changed explanation, proofread against the EN clause by clause.**

- Faithful throughout: "वर-खाली बदलते आणि डावे-उजवे तसेच राहते", "रेषांनी भरलेले टोकदार टोक वरून खाली जाते", "लहान वर्तुळ … यांच्यामध्ये, उंचवट्याजवळ राहते", "गोल उंचवटा आता खालच्या दिशेला येतो", and "काळा पट्टा, बाह्यरेषेजवळच्या पातळ पांढऱ्या पट्टीसह, तळाजवळून वरच्या टोकाजवळ जातो".
- All three distractor clauses are faithful. (2): "पांढरा भाग बाह्यरेषेपर्यंत पोहोचत नाही … जवळजवळ टेकलेले आहे". (3): "अजून वरच आहे, म्हणजे काहीच हललेले नाही". (4): "बाह्यरेषेला भिडलेला आहे, त्याच्या वर पांढरी पट्टी नाही".
- Grammar is correct: neuter "वर्तुळ … राहते / टेकलेले आहे", masculine "पट्टा … जातो / सरकलेला / भिडलेला आहे" and "उंचवटा … येतो".
- "आकृती (1) हे दाखवते" is the house form.
- **Fixes required: none.** The explanation may ship as reviewed once the item is approved.
- **Optional:** a comma after "लहान वर्तुळ" in both places, so that "लहान वर्तुळ रेषांनी भरलेला भाग…" cannot be misparsed. If the (2) nit is taken up, mirror it in Marathi as "उंचवटा आणि रेषांनी भरलेला भाग या दोघांनाही जवळजवळ टेकलेले आहे".

**Draft `tr` (ann2hodhb4, uhsvgyzhhf):** no clear error in the changed explanations.

**Info, outside this batch:** ann2hodhb4's unchanged MSCE stem reads "गट तयार **हातो**". All 5 pup-2022 like-terms items read the same, while the 31 items from other years read "होतो". This is either a booklet misprint, which needs a "printed so" note as on uhsvgyzhhf's "उलघडल्यावर", or a conversion slip. It should be checked against the 2022 booklet (feedback line 4).

## 8. Answer-cue sweep (n = 3; clause from "(n) " to the next label, trailing separator dropped)

| Item | Lengths 1/2/3/4 | Key | Unique longest | Unique shortest | Medoid |
|---|---|---|---|---|---|
| ann2hodhb4 | 127/116/135/119 | 4 | (3), two bare sides named | (2), no sides | none (0/0/0/0) |
| habjtw237l | 180/196/180/176 | 1 | (2), panel and ring | (4) | tie (1)/(4) |
| uhsvgyzhhf | 137/125/139/125 | 1 | (3) | tie (2)/(4) | (3) |

(With the label included, `cues.js` gives +4 on each clause; the ranks are the same. The figures reproduce the author's and the solver's.)

| Rule | Hit rate / accuracy | Call |
|---|---|---|
| Longest picks the key | 0 of 3 unique; pooled batches 6–12: 0 of 35 | No hit cue. "Never strictly longest" stays the standing near-zero rule. Each unique longest is a different printed fact, so it is not blocking (the batch 8 ruling). |
| Key strictly shortest | 0 of 2 unique; pooled 6 of 45 (13%, chance 25%) | No cue. |
| Same fact at two lengths in one slot | none (uhsvgyzhhf's "whole dots, against the edge" is now one character shorter than "half dots, cut off at the edge") | Pass. |
| Per-slot medoid / per-feature agreement | 0.75 of 3 (25%, chance) | No cue. On uhsvgyzhhf the medoid points away from the key. |
| Odd-one-out per feature | uhsvgyzhhf "kind" slot: whole/half/half/half, with the key the odd one out | This is in the print, not the alt. It causes the level fault in section 5, and the t1 relabel handles it. |
| Near-twin / unique closest pair | uhsvgyzhhf (1)–(3) differ only in kind, and the pair holds the key; habjtw237l (1)–(4) differ only in band | Print-inherent (MSCE one-change distractors). |
| Word overlap with the question | uhsvgyzhhf "whole dot" / (1) "whole dots" | Unavoidable for a faithful alt, and the same cue is in the print. Covered by the relabel. |
| Match lists / statement frequency / numeric families (doubles, factor pairs, midpoints, precision, bounds, magnitudes) / stem-readable options | not applicable ("Figure (n)" options) | — |
| Key positions | (4), (1), (1) | Fixed by the print (`fixedOrder`). |
| Generator 500-seed and out-of-sample sweep, `--check` | no generator (PYQ) | Not applicable. |

## 9. Validator

`node tools/validate-content.js msse-intel --strict --sweep` (this worktree, at 62719cf7) gives **0 errors and 1 warning**: the existing `pyq-accept` on pruaz9g6bl. It counts 1224 items: 1170 approved, 3 draft, 31 flagged and 20 retired.

## 10. Feedback (`reports/content/feedback/msse-intel-fix-alt-batch12.jsonl`)

I appended lines 2 to 5. Line 1 is untouched.

| Line | Item | To | Severity | Content |
|---|---|---|---|---|
| 2 | uhsvgyzhhf | author | major, blocking | Level mismatch. Relabel hard t4 → medium t1; no other field changes. |
| 3 | habjtw237l | author | minor, non-blocking | (2)'s ring is almost touching both the knob and the hatched part. Reword at the next touch; optional Marathi comma. |
| 4 | batch | author | info | Level rulings, the Marathi proofread (no fix), the "हातो" info, cues. Answers line 1. |
| 5 | batch | solver | minor | Missed level giveaway on uhsvgyzhhf: whole versus half removes all three distractors, not just (3). Checklist line added. |

## 11. Spot-check (for the owner)

- **Sample:** seed 20261210. That is 2% of the 2 passed items, rounded up to one, plus a second pick as in batches 8 to 11.
- **Pick 1:** the sorted passed ids are [ann2hodhb4, habjtw237l]. 20261210 mod 2 = 0 → **msse-intel:ann2hodhb4 (2022 PUP Q60)**.
- **Pick 2:** the remaining id → **msse-intel:habjtw237l (2026 PSE Q74)**. This also covers the reviewed Marathi.
- **ann2hodhb4, what to check** (`img/pup-2022-p2-both-q60.png`):
  - Each question shape has all sides but one double-lined.
  - The octagon (4) has every side lined except the top.
  - The pentagon (3) has its two right-hand sides bare.
  - Level medium-hard (t3), pack msse-4.
- **habjtw237l, what to check** (`img/pse-2026-p2-both-q74.png`):
  - (1) has the hatched point at the bottom and the black band near the top, with a thin white cap above it.
  - (4)'s band touches the outline at the top.
  - (2)'s band sits lower, under an open white panel.
  - (3) is the question unchanged.
  - The Marathi explanation ships as reviewed.
  - Level medium-hard (t3).

## Result

**FAIL** (batch-level): one blocking level fault.

- **Promotable now (2):** msse-intel:ann2hodhb4, msse-intel:habjtw237l.
  - Both are `draft`. The coordinator promotes and the owner approves.
  - habjtw237l's Marathi has been proofread and may ship with `tr.status` reviewed. It stays in the 2026 full paper only (reserved year).
- **Not promotable:** msse-intel:uhsvgyzhhf.
  - It goes back to the author for the relabel to medium t1 (feedback line 2). Nothing else is wrong with it.
  - After the relabel the change is mechanical. A re-check of the level fields and bookkeeping is enough, with no new blind solve.
- **Error rate in scope:** 1 of 3 items with an open blocking fault (33%, 95% Clopper-Pearson 0.8% to 90.6%).
  - Key errors: 0/3 (0% to 70.8%).
  - Alt errors: 0/3. The old (4) error on habjtw237l is fixed; one non-blocking precision nit remains.
  - Explanation errors: 0/3.
  - Level errors: 1/3 (uhsvgyzhhf).
  - Hint giveaways: 0/3.
  - Marathi fixes required: 0.
  - Item-level alt cue faults: 0/3. The one print-level cue is the uhsvgyzhhf level fault itself.

## Re-check (2026-12-10, author round 2, commit 7dd20b10)

Scope: msse-intel:uhsvgyzhhf (2018 PSS Q74) only, on the level fault in feedback line 2. The author's reply is feedback line 6.

- **Diff (`git diff HEAD~1 -- content/msse-intel/pss-pyq-2018.jsonl`):** only this item's line changed, and only in three places.
  - `packs.msse-7.level`: hard → medium.
  - `difficulty`: label hard → medium, toughness 4 → 1. irt is unchanged.
  - The batch 12 rev 2 `revisions` note gains a "Round 2" sentence. It cites the review and feedback line 2, gives the reason (the whole dot matches only (1), so one feature removes all three distractors with no unfolding), and says no other field changed.
  - Not touched: key, fixedOrder, content (en and mr), fig.alt, hint, provenance, notes, `rev` (still 2), `content.mr.tr.rev` (2), and review.status (draft) and its log. No other item in the file changed. The commit's only other files are the author report and feedback line 6.
- **Bookkeeping:** line 2 asked for a rev bump and a review.log entry. Under the operator's standing instruction from the batch 7 ruling ("extend the batch's revision entry rather than bumping rev twice"), the author extended the rev 2 entry instead. I accept this. The item is already draft at rev 2 from this batch, with nothing served in between, and it matches fo8y8eao3p, whose batch 8 round 2 was added to its rev 3 entry. The entry's earlier "Level kept at hard" sentence is superseded by the Round 2 sentence that follows it. It reads in order and is not an error.
- **Shape against the precedents:** fo8y8eao3p (pup-pyq-2017) and z8blkxn0n5 (pup-pyq-2018) carry `packs.<pack>.level` "medium", `difficulty` medium/1, the reason in the revisions entry, and notes left unchanged. uhsvgyzhhf now has the same shape (pack msse-7 rather than msse-4). Medium is the lowest served level in msse-7 (levelPrior: class-7 and class-6 both medium; owner rule 2026-11-20), so t1 is in band. As ruled, the item leaves practice under the PYQ floor and stays in the 2018 PSS full paper.
- **Validate:** `node tools/validate-content.js msse-intel --strict --sweep` (at 7dd20b10) gives 1224 items, **0 errors** and 1 warning. The warning is the old `pyq-accept` on pruaz9g6bl (owner-blocked), not this item. No generator is involved.
- **No new blind solve:** key, alt, explanation, hint and Marathi are byte-identical to the round I passed on everything except level.

**uhsvgyzhhf: PASS.** It may be promoted now. Feedback line 2 is closed (closing line 7).

- **Spot-check (for the owner):** with seed 20261210 and one passed item in this re-check, the pick is **msse-intel:uhsvgyzhhf** (`img/pss-2018-p2-both-q74.png`).
  - The question's dot is whole and sits just inside the bottom edge.
  - Only (1) has whole dots: eight of them, two by each side.
  - Level medium t1, pack msse-7.
- **Batch 12 now:** all 3 items are promotable. ann2hodhb4 and habjtw237l were already promoted and approved in 63a62373. The coordinator promotes uhsvgyzhhf and the owner approves.
- **Open blocking faults:** 0 of 3 (0%, 95% Clopper-Pearson 0% to 70.8%). habjtw237l's non-blocking alt nit (line 3) stays open for its next touch.

**Re-check result: PASS.**
