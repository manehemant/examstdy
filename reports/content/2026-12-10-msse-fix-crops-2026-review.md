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

## Round 2 re-check (2026-12-10, branch @ ab13308f, diff a1f84747..ab13308f)

**Scope.** The diff touches 3 files: `content/msse-en/pss-pyq-2026.jsonl` (2 rows changed, lines 46 and 54), the author report (adds the Round 2 section) and `reports/content/feedback/msse-en-fix-crops-2026.jsonl`.
- **Bank rows.** A word diff of both rows shows changes only in `fig.alt` and in the text of the existing msse-fix-crops-2026 `revisions` entry. The Round 2 sentence was added and the stale "alt text still matches" wording was replaced.
- **Unchanged:** `rev` (Q14 still 4, Q22 still 3), `review.status` (draft), `review.log`, stem, options, key, level, toughness, provenance, `fig.src` and `resetProgress` (not set). No other row changed, and Q15 (line 47) is untouched.
- **Batch-extension rule met.** The round 2 edit was folded into this batch's own revisions entry, with no rev bump and no new log entry. The status log was not touched. `revisions` was extended in place, which is what the round 1 feedback asked for.
- **Feedback file.** The three reviewer rows (6–8) moved open → fixed, with `fixedIn` and `note` added. That is the normal close-out, the same form as author rows 1–4. Rows 1–5 are unchanged, and row 5 (PUP 2026 follow-up) stays open.

**Q14 msse-en:37an265nb4 (key Chef): PASS.**
- New alt: "A man in a tall, puffy white pleated cap and an apron with a smiley badge, holding a sign that reads 'Increase my salary'."
- I opened `img/pss-2026-p2-mr-q14.png` and checked each part against the drawing. Tall puffy white cap: yes. Apron or bib with a smiley badge: yes. Sign reading "INCREASE MY SALARY": yes. The alt is true to the image.
- Leak test: the alt names no job and no job word (chef, cook, kitchen, baker), and no option word appears. The pleated cap is only what a sighted student sees, so a screen-reader user still has to recognise the hat. That is the same task.

**Q22 msse-en:hxemkmbxf5 (key "o, r"): PASS.**
- New alt: "Crossword grid. Across: 'Chandrayaan'; below it 'M o _ n'; at the bottom 'V i k _ am'. Down: 'L a n d' through the second a of Chandrayaan, and 'r _ v e _' from the r of Chandrayaan, with its two blanks in the rows 'M o _ n' and 'V i k _ am'."
- I opened `img/pss-2026-p2-mr-q22.png` and checked the alt cell by cell.
  - L sits above the 7th letter of Chandrayaan, which is the second a. Correct.
  - The r column runs r, blank (Moon row), v, e, blank (Vikram row). Correct.
  - Lower case matches the print.
- Leak test: no completed word (Moon, Vikram, rover) appears, and no blank is filled. Placing the blanks in their rows is what a sighted student sees, so it is not a solving step. The student still has to supply o and r.
- Minor, non-blocking: the revisions note says "'am' shares one cell". At this resolution the bottom row looks like six cells of the same width as the Chandrayaan cells, with a and m in separate cells. The alt itself does not say how many cells there are, so neither the alt nor the key depends on this. If the author touches the row again, the wording could be checked. No feedback row was filed.

**Q15 msse-en:fni3p2wiau:** unchanged since round 1 (pass), and it remains promotable.

**Validator:** `node <tree>/tools/validate-content.js --all` gives 0 errors and 1 warning. The warning is the known `pyq-accept` on msse-intel:pruaz9g6bl (2018), which is outside this change. msse-en shows 0 errors, 0 warnings, 1179 items, 3 draft.

**Solver row:** none. No solver report exists for this fix.

### Round 2 scorecard
| id | verdict | reason |
|---|---|---|
| msse-en:37an265nb4 | pass | crop OK; alt true to the image and names no job; key Chef verified |
| msse-en:fni3p2wiau | pass | unchanged from round 1 |
| msse-en:hxemkmbxf5 | pass | crop OK; alt gives the grid as printed, with no completed words; key "o, r" verified |

### Round 2 result
- **PASS.**
- **May be promoted now:** msse-en:37an265nb4, msse-en:fni3p2wiau, msse-en:hxemkmbxf5.
- **Spot-check id:** 2% of 3 passed items rounds up to 1. With a fixed seed of 20261210, which is 2 mod 3, the pick is index 2 of the sorted ids: **msse-en:hxemkmbxf5**.
- **Error rate:** 0 of 3 (95% Wilson interval 0–56%).
- **Release step:** `node tools/build-content.js` must run, because `content-dist` has not been rebuilt.
