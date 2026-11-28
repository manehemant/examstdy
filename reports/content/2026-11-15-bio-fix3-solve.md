# Bio fix round 3: blind re-solve (2026-11-15)

Scope: items changed in f2facbd. I re-solved ixrkvgeh6z, 5wzucjhptx and 63jt2u1174 from a keyless copy with shuffled options, then compared with the keys. I also checked the regenerated hints on 0musf8872k and bk4bllwj2x. Source: NCERT Class 11 Biology ch. 8 and ch. 14 (Reprint 2026-27).

## Counts

- Agree 5, disagree 0, flag 0.
- Items needing changes: none.

## Match-list analysis

The vote score of an option is the sum, over rows A-D, of how many options share its pairing for that row.

| id | my answer = key | row splits (key count) | vote scores | consensus row | decisive single rows |
|---|---|---|---|---|---|
| ixrkvgeh6z | A-IV B-II C-I D-III | 2/2 in every row | 8,8,8,8 | none | none |
| 5wzucjhptx | A-III B-IV C-I D-II | 2/2 in every row | 8,8,8,8 | none | none |
| 63jt2u1174 | A-III B-II C-I D-IV | A 1/4, B 2/4, C 2/4, D 1/4 | 6,6,6,6 | none | A, D |

- ixrkvgeh6z and 5wzucjhptx now use a 2x2 set of near-miss swaps: key, swap of A and B, swap of C and D, and both swaps. Voting and per-row majority give no information, and no single row decides; one row from each pair is needed. The design does show which List II values belong to A/B and which to C/D. Each item still needs two real judgements (loose versus tough glycocalyx and fibres versus pigment membranes; 159 versus 104 and 40 versus 45), which is fine at NEET medium.
- 63jt2u1174: List I is now out of the middle-to-tip order, so the old hint no longer reads straight across. Two rows still decide the item alone. That is the same as the round-2 match-lists I passed, and acceptable at NEET easy.

## Hints

- ixrkvgeh6z: "Recall NCERT's account of the bacterial glycocalyx, and of the surface and membrane structures of prokaryotes." Neutral. The old "tougher one" echo is gone.
- 5wzucjhptx: "Recall NCERT Table 14.1, comparing atmospheric air with alveolar air and alveolar air with deoxygenated blood." Neutral. It points to the source table and the two comparisons, which is what the item tests.
- 63jt2u1174: the hint is unchanged. Now that List I is reordered it recalls the NCERT sequence without giving the mapping. Acceptable.
- 0musf8872k: "Picture the lungs at the end of a quiet breath out: which of the given volumes are still inside them?" It no longer names ERV and RV or says to add them. Cleared.
- bk4bllwj2x: "Picture the lungs at the end of the deepest possible breath in: which of the given volumes are inside them then?" It no longer says "all four". It is still a strong nudge, but the student has to supply the concept. Cleared.
- The new hints come from the generator templates (respiratory-volumes.js), and these are the only FRC and TLC instances in breathing.jsonl, so no stale copies remain.

## Other checks

The explanations and why-texts for all three match-lists match their distractors, including the new List I order in 63jt2u1174. Per-item lines: `2026-11-15-bio-fix3-solve.jsonl`.
