# Crop batch 8a, fix round 2 (held items)

- **Author:** xp-content-author, 2026-12-23
- **Branch:** `msse-fix-crops-batch8a-fix2`, from local `msse-fix-crops-batch8a-held` (31e3d35f)
- **Input:** `reports/content/2026-12-11-msse-fix-crops-batch8a-solve.md` and `...-review.md` (held table and feedback lines 30-33)
- **Touched:** `content/msse-intel/pss-pyq-2017.jsonl` (2 rows), `pup-pyq-2026.jsonl` (2 rows), `reports/content/feedback/msse-fix-crops-batch8a.jsonl` (4 lines set to fixed), this report. Not touched: `content/_pyq-keys/*`, images, other rows, content-dist.
- No key, option or optionMarks change on any row. Status stays draft; nothing promoted or approved.

## Per item

| id | Held for | Fix |
|---|---|---|
| y7jmwzi3sp | Solver ambiguity (Q75) | Already **approved** (12-11, `key_disputed` stands, review ruling 1). No change needed or made. |
| y1f76lghd0 | Row still `flagged`, `review.js promote` refuses it | Appended one flagged -> draft log entry (xp-content-author, 2026-12-23) citing the review's ruling 2; `review.status` is now draft. No field change: key [3] (MSCE 17), `key_disputed`, and the 19-triangle explanation stay as the reviewer passed them. |
| d950yeouzm | Alt sentence stated the rule | Deleted "So the capped arms have turned a quarter turn clockwise, while the small circle has moved a quarter turn anticlockwise, from the top to the left." Rest of the alt unchanged. rev stays 3 (unreleased). |
| paj9urlwa4 | Hint gave the rule | en: "Look for one rule that links every outer number with the number in the centre." mr: "प्रत्येक बाहेरील संख्येला मध्यातील संख्येशी जोडणारा एकच नियम शोधा." The wheel has 144 in the centre (alt), so the wording fits. |
| zv5hr5ufwn | Hint ruled out all but (3) | en: "Picture the question figure reflected in the water and compare each answer with it one part at a time." mr: "प्रश्नाकृतीचे पाण्यातील प्रतिबिंब कल्पून प्रत्येक उत्तराची त्याच्याशी एकेक भाग तपासून तुलना करा." |

No image re-crop was needed: the review found all 18 crops pixel-exact, so I did not touch images.

## Checks
- `node tools/validate-content.js msse-intel --strict` (run from the worktree): 0 errors; 1 warning, the known `pruaz9g6bl` `pyq-accept`. Counts: 1224 items (1167 approved, 8 draft, 29 flagged, 20 retired).
- No hint shares a deciding word with a key; both new hints are method-only.

## Feedback
Set to `fixed` (with `fixedIn` and a note): lines 30 (d950yeouzm), 31 (paj9urlwa4), 32 (zv5hr5ufwn), 33 (y1f76lghd0). Nothing disputed. Line 20 (to operator) was answered by the review's ruling 2 and is not mine to close.

## For the reviewer / operator
- The Marathi hints for paj9urlwa4 and zv5hr5ufwn are new; please add them to the proofread list.
- I did not rewrite revisions entries. The d950yeouzm note is in this report only; add a revisions line if the audit wants one.
- No rebuild: run `node tools/build-content.js` after promotion.
- Promote path for all four: change audit only, then `review.js promote`.
