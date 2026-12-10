# msse-fix-crops-2026 review (msse-en, 2026 PSS P2 Marathi medium Q14, Q15, Q22)

The reviewer (`xp-quality-reviewer`) returned this report as text, and the operator recorded it verbatim.

- **Reviewer:** strict exam setter, 2026-12-10
- **Tree:** `.claude/worktrees/crops2026`, branch `msse-fix-crops-2026` @ efabeffb (base e364e9b3, production)
- **Trigger:** r26 tester Bug 1, whole-question crops

## Scope and integrity
- **Files changed:** `git diff --numstat` shows the 3 PNGs and `pss-pyq-2026.jsonl` +3/−3 (hunks at lines 46–47 and 54), plus the author report and feedback.
- **Rows changed:** the base and branch files were parsed and every row compared. 57 rows in each, and no other row differs.
- **Fields changed** in each of the 3 rows: only `rev`, `review.status`, `review.log` and `revisions`.
- **Logs:** append-only for all 3 (two log entries each: approved → flagged by examstdy-operator, then flagged → draft). `revisions` is append-only too, one entry each.
- **Rev:** Q14 3 → 4, Q15 2 → 3, Q22 2 → 3. `resetProgress` is not set, which is correct for a figure-only change.
- **Unchanged:** stem, options, key, level, toughness, provenance and fig src/alt.
- **Validator:** `node tools/validate-content.js --all` gives 0 errors and 1 warning, the known `pyq-accept` on msse-intel:pruaz9g6bl. msse-en shows 0/0 with 3 draft.

## Crops (old vs new, both viewed)
The old images were viewed from the main checkout's copies of the same paths. The allow-list refused `git show … > tmp` and `git hash-object`, so they could not be hash-matched to the base blobs. Their content and 1593 px width match the author's "before" sizes and the tester's description.

| Item | Old | New | Verdict |
|---|---|---|---|
| 37an265nb4 Q14 | "14.", stem, options Joker/Painter/Chef/Carpenter, drawing at right | Chef drawing only, complete (cap, face, sign, smiley apron); the flat bottom edge is the drawing's own edge in the booklet | Crop OK |
| fni3p2wiau Q15 | "15.", two-line stem, options Free/Hair/Go/Less, top edge of the next box | Word web only: Back joined to Yard, drop, ground and "?"; all 5 boxes and 4 connectors present; no foreign ink | Crop OK |
| hxemkmbxf5 Q22 | "22.", stem, options, decorative right border | Full grid: Chandrayaan; L-a-n-d down; M-o-–-n; r-–-v-e-– down; V-i-k-–-a-m. Both blanks visible, no border, no stem descenders | Crop OK |

- **Keys re-solved without the key:**
  - Q14: Chef, index 2, official key 3.
  - Q15: Less, giving backless; index 3, official key 4.
  - Q22: the blanks are o (Moon) and r (Vikram / rover), so "o, r"; index 0, official key 1.
  - All three agree with the stored keys.
- **No answer cue in the images:** the stem, options and number are gone, and nothing else is marked.
- **Phone width:** native pixels, no resampling. On a 276 px figure box, Q22 shows at scale 0.40 (it was 0.17), so glyphs are about 9–10 px. Q15 shows at 0.44 and Q14 at about 0.9. All are legible, and the zoom button is there for the crossword. Taken from the author's numbers and the image sizes; no browser was run.

## Alt text (fig.alt is the `<img alt>`, read by screen readers and shown if the image fails to load)

**Q22 hxemkmbxf5: FAIL, alt leak.**
- The alt reads "M O _ N (Moon) … V I K _ A M (Vikram) … R _ V E _ (rover)". That names all three completed words, so a screen-reader user gets both missing letters, o and r, which is the key.
- This breaks the Feb 2026 alt-leak standard (2026-12-07 audit, hjauu5i9ja).
- Fix: drop the three words in brackets. This is an alt-only change and needs no `resetProgress`.

**Q14 37an265nb4: FAIL, alt leak.**
- The alt says "a tall white cook's cap". The item asks the student to name the job from the picture, and "cook's" names it.
- Fix: "a tall, puffy white pleated cap and an apron with a smiley badge…"

**Q15 fni3p2wiau: PASS.**
- The alt describes the web exactly as it is drawn and adds nothing.
- The hint "Put 'back' before each option" is a method, not a giveaway. The student still needs to know that "backless" is a word.

The alt leaks were already in production; this fix did not introduce them. But both items are open at draft now, and promoting them would re-approve the leaks. The fix is a one-field edit per item in this same branch, then a quick re-check.

## Level
- Q14: medium, toughness 1. It is decided by one obvious marker (the chef's hat), but toughness 1 keeps it out of practice under the existing floor, the same treatment ckqbznw4q3 got. Consistent.
- Q15 and Q22: medium-hard, toughness 3. Fine.

## Scorecard
| id | verdict | reason |
|---|---|---|
| msse-en:fni3p2wiau | pass | crop clean and complete; alt neutral; key verified |
| msse-en:37an265nb4 | fail | crop OK; alt "cook's cap" names the key (Chef) |
| msse-en:hxemkmbxf5 | fail | crop OK; alt lists Moon/Vikram/rover, which solves the item |

## Feedback filed
- to author: alt fixes for hxemkmbxf5 and 37an265nb4.
- to author: a checklist row. "Alt still matches" must also include the alt-leak test against the key.
- No solver report exists for this fix, so there are no solver rows.

## PUP 2026 follow-up (one line)
Agree it needs its own brief: re-crop the 8 `pup-2026-*` figures, removing only the number, stem and border and keeping picture options (q1, q23) inside the figure. In the same pass, run the alt-leak test on them, and add an automatic flag for any figure wider than 1500 px whose ink touches an edge, so whole-question crops can't ship again.

## Result
- **FAIL.**
- **May be promoted now:** msse-en:fni3p2wiau.
- **Held for a round-2 alt edit:** msse-en:37an265nb4, msse-en:hxemkmbxf5.
- **Spot-check id** (2% of passed items, at least 1): **msse-en:fni3p2wiau**.
- **Crop error rate:** 0 of 3 (95% Wilson interval 0–56%).
- **Item fail rate:** 2 of 3 = 67% (95% Wilson interval 21–94%), all from alt texts that were already there.
- **Release step:** `node tools/build-content.js` must run, because `content-dist` has not been rebuilt.
