# msse crop batch 7a: blind solve (28 items)

- Branch: `msse-fix-crops-batch7-solve`, based on `origin/msse-fix-crops-batch7` (75737510).
- Input: the operator's keyless copy `crops7-keyless.jsonl` (28 items: 5 msse-en, 23 msse-intel). All options are fixed-order picture or figure labels, so I did not shuffle them.
- Method: I opened every figure from the branch's `content/msse-*/img/` and zoomed it 2x to 8x, using a pixel grid and run-counts where lines had to be counted. I recorded all my answers (`my-answers.json` in scratch) before I opened any rows. After that I compared them with the stored `key.correct` values. For the two passage items I read only the set stimulus rows (t15x166jga, gygiuocb4h).

## Summary

| verdict | count |
|---|---|
| agree | 26 |
| disagree | 0 |
| ambiguous (stored key defensible, but a second answer is too) | 1 (e60md0yaqq) |
| no confident answer (I agree it is ambiguous) | 1 (x8lgc40upv) |

My answers matched the stored key on 26 of 28 items. Two of those 26 still need explanation fixes (piqm5jjrdk, rtb5620njz). Six items are level mismatches under the "no easy questions" rule.

### Crop check (the change in this batch)
- In all 28 figures, no printed question number or typed stem line is left. Option numerals (1) to (4) are all present, and no part of a picture option is cut off.
- The figure-layout labels "Question Figure" / "Answer Figures" are kept in pup-2018 q38, q39, q49 and pup-2025 q27, q28, q29, q30, q36, q37. They are part of the figure layout, not booklet text, so I see no need to act. I mention them so the reviewer knows they were seen.
- pss-2024 q27/q28 are option strips only. The code words are in the stem, which is correct.

## Non-agree items

1. **msse-intel:e60md0yaqq** (key 3; my blind answer 2): ambiguous, low severity.
   - The key's rule ("all three parts are the same kind of shape", which fails only in the pointed oval) does pick out (3).
   - Another rule picks out a different figure just as cleanly. (2) is the only figure cut by three lines; (1), (3) and (4) are each cut by two.
   - Fix: keep 3 as MSCE's key. Either acknowledge the second reading in the explanation, or retire the item as two-rule.
2. **msse-intel:x8lgc40upv** (key 1; I have no confident answer): ambiguous. The explanation already says this.
   - New detail to add: the striped bar has 3 sections in (1), 4 in (2), 5 in (3) and 4 in (4). That does not single out (1) either.
   - The scan is too coarse to count petals reliably. Keep it flagged or retire it.

## Agree, but explanation, hint or figure needs work

- **msse-intel:piqm5jjrdk** (key 4 = MSCE; my answer 4, reached on my own). The key is right, but the explanation argues against it.
  - When traced, the arrow and symbol layout splits 2-2, as the explanation says. (1) and (3) put the arrow between dash and cross; (2) and (4) put it between triangle and circle.
  - The deciding detail is the cross. At 8x zoom, (1), (2) and (3) draw it as an "×", while (4) draws it as an upright "+". The triangles (all point right) and the dashes (all slant "/") stay the same in all four, so the + is a deliberate one-figure difference.
  - Fix:
    - Rewrite the explanation: "(4) is the only figure whose cross is drawn upright (+); the others show ×".
    - Change the hint, which steers students to the arrow, i.e. to the 2-2 split. Suggested: "Compare each small sign's shape, not just its place."
    - The alt says "a cross" in every figure, so a screen-reader user cannot solve the item. Say "an × (a + in figure 4)", or leave the alt neutral and accept that this item depends on the picture.
  - The difficulty label hard / 5 suits the item.
- **msse-intel:rtb5620njz** (key 2; my answer 2). The explanation says no property separates (2) from (3) and (4). I found one.
  - The number of hatch lines is the number of sides + 2. I counted at zoom, with pixel run-counts along transversals.

    | figure | sides | hatch lines |
    |---|---|---|
    | rectangle (given) | 4 | 6 |
    | triangle (given) | 3 | 5 |
    | hexagon (given) | 6 | 8 |
    | (2) pentagon | 5 | 7 (fits) |
    | (3) pentagon | 5 | 5 |
    | (4) octagon | 8 | 9 |

  - Fix: replace the "more than one defensible answer" wording with this rule. The item then has one answer. Hard fits.
- **msse-intel:0czb2xaa4q** (key 4; agree). Note for the explanation: every given figure is drawn with 7 straight lines, and both (2) and (4) also have 7. A student who counts lines gets two answers. The concavity rule in the explanation separates them, so I see no change needed. You could add that (4) fits both rules.
- **msse-intel:786cn27t1v** (key 3; agree). The explanation never says why (1) is wrong. Add: "(1) leaves the bow as it was (its notches still at the bottom); in (3) the bow is flipped".
- **msse-en:xh6ytugw7a** (key 2; agree): figure and alt mismatch.
  - In the drawing the two hands are the same length (about 100 px each).
  - The alt says "short hand … long hand", and the explanation relies on the lengths.
  - The item can still be solved by elimination, because only "quarter past five" pairs a hand on 3 with one near 5. Remove the length claims from the alt and explanation, or say the hands are drawn alike.
  - Labelled medium-hard but plays medium.
- **msse-intel:718dvn059b** (key 1, 2; agree): style. The stem does not give the code (AIR = △□● …), and `set` is null. Served on its own, the item cannot be solved, and the explanation says "using the code from Q27". Copy the three code words into the stem, or put it in a set with oxdfekkcex.
- **msse-en:b33ltvbqa8** (key 2; agree): alt cue. "The screen is wider than it is tall" decides rectangle vs square for screen-reader users. Use "a flat screen on a stand" instead.

## Level mismatches (owner rule: no easy items; medium must not play easy)
- msse-en:leq9o1xjse (medium): both answers are copied word for word from one sentence of the passage. Plays easy.
- msse-en:elbiu2mali (medium): the missing action is a direct lift from the passage. Plays easy.
- msse-en:b33ltvbqa8 (medium): naming a TV screen as a rectangle. Plays easy.
- msse-intel:gb6t98c0h0 (medium): spot the matching grid (the hatching direction differs, a dot is added). Plays easy.
- msse-intel:s7ar926nq0 (medium): CRY in a mirror; (1) is the only option in YRC order. Plays easy.
- msse-en:xh6ytugw7a (medium-hard): plays medium.
- Borderline, no action needed: d20gnvh966 (medium). The stem prints the whole grid, and naming rabbit, kangaroo and crocodile is quick.

## Hint-plus-options and no-solve cues
- piqm5jjrdk: the hint misleads (see above).
- strub25ozv: the hint ("swap the rows, then flip each shape") is the method for any water image, not a giveaway. OK.
- s7ar926nq0: (1) is the only option with the order changed, so a student can pick it without checking each letter's reflection. This is a one-feature cue and adds to the level mismatch.
- gb6t98c0h0, 6s110wvu2e, a3t77nuij7: each wrong option changes exactly one detail, which is how this item type works. No cue.
- I found no rank, doubles or match-list cues in the printed options.

## Per-item answers (1-based)
leq9o1xjse 1,3 agree · d20gnvh966 2 agree · b33ltvbqa8 2 agree (alt cue, level) · elbiu2mali 3 agree (level) · xh6ytugw7a 2 agree (alt/figure, level) · nk7yu0zyvf 3 agree · l8yy7ljdc0 3 agree · piqm5jjrdk 4 agree (explanation/hint wrong) · 5eml1yr506 1 agree · 786cn27t1v 3 agree (explanation gap) · 7noxqittp7 4 agree · 3nlytsmsfi 3 agree · gb6t98c0h0 3 agree (level) · 0czb2xaa4q 4 agree · imnun8qud1 1 agree · g0o6q57gk5 4 agree · s7ar926nq0 1 agree (level) · strub25ozv 4 agree · mm8wysqs29 3 agree · nekzisjf58 1 agree · p4i81z69f4 3 agree · 6s110wvu2e 4 agree · a3t77nuij7 4 agree · rtb5620njz 2 agree (explanation: rule found) · e60md0yaqq 2 vs key 3 ambiguous · x8lgc40upv none vs key 1 ambiguous · oxdfekkcex 3 agree · 718dvn059b 1,2 agree (stem lacks code)
