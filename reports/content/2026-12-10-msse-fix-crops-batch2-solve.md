# msse-fix-crops-batch2 blind solve (2026-12-10)

> Recorded verbatim by the operator from the xp-item-solver's returned text (its session barred report files and scripts). Keyless copy made by the operator with `tools/strip-keys.js` (`%TEMP%\strip-keys\crops-b2.jsonl`).

**Batch:** 14 re-cropped figure items from the 2026 PSS Class 8 Paper 2 (msse-intel), worktree `crops-b2` (branch msse-fix-crops-batch2 @ d4cc22e8).
**Method:** Solved from the keyless copy `C:\Users\anoop\AppData\Local\Temp\strip-keys\crops-b2.jsonl` and the new crops only. The source rows were opened only after all answers were recorded. Every crop was viewed at its natural pixel width (sizes match the revision notes, e.g. Q51 1227x301, Q48 1167x294), with the old booklet crops for comparison. Options were not shuffled: all items are `fixedOrder` with figure-labelled options, and Bash was unavailable.
**Counts:** 12 agree, 2 level-mismatch, 0 disagree, 0 ambiguous, 0 factual-error.
**Blind against key:** 12 matched outright; Q51 was split between (2) and (4); Q71 was (1) against key (2), and the key holds on re-check.

Two of my blind answers didn't match the key cleanly:
- **Q71:** I answered (1); the key is (2). I assumed every letter was flipped top-to-bottom and didn't check the N. In the question figure the N is unchanged, which a flip can't do (it would become И). So the bottom row is turned half round and (2) is right. The detail is small but readable at full size.
- **Q51:** I couldn't choose between (2) and (4). After the reveal I looked again at full size: (2) is missing the short left-hand line between the circles, and it's plainly visible. That was my miss, not a legibility problem.

Q48 was low-confidence, but my blind answer of (2)+(4) matched the key.

## Per item

| Q | id | Blind answer | Key | Verdict | Notes |
|---|---|---|---|---|---|
| 30 | w0bik3bvgf | 7 | 7 | agree | 7 convex + 3 concave = 10 (not an option); my lists match the explanation's TLBR, TLQO, TOPR, OQBP, LOPB, LORB, OQBR and the concave TLOR, TLOS, ORBP. The stem doesn't say "convex"; the explanation says so. Figure complete; alt true and leak-free (no count); hint names a method only. Level hard: fair. |
| 31 | 0xdewj438c | 16 | 16 | agree | Corner sum 59 = inner sum. No other tested rule gives 19 or 11. Alt omits the horizontal middle line that quarters the diamond (it does name four inner parts) – low. Hint points at the rule but you still have to compute. Hard: borderline medium-hard. |
| 38 | ofwfhf5aj1 | (4) | (4) | agree | Mark, beak, dot and lines all mirror; (2) keeps the mark's arm pointing left. Explanation true and points to the bent mark. Added white row: heading and oval bottoms intact. Alt generic but true. |
| 39 | vj69ssbq7b | (1) | (1) | agree | Alt describes each option feature by feature (accessibility equivalent; it gives no verdict). Added white row: no loss. Medium plays at the easy edge of medium; earlier ruling noted, not flagged. |
| 42 | ux4uvtq53q | 30 | 30 | agree | Same rule as the explanation: half-sums on the upright inner cells, differences on the slanting ones. Alt lists both rings but not that each inner cell sits between two outer ones, which a blind reader needs – low. |
| 44 | hkfefjv7ln | (4) | (4) | level-mismatch | Stock Venn item that plays easy, but is labelled medium-hard/3. Hint "Can one person be all three?" plus the options leaves (1) and (4), so it doesn't settle the answer. Added white row: no loss. The explanation doesn't say why (1)–(3) fail – minor. |
| 47 | jh0df7abli | (4) | (4) | agree | Black triangle top-left, oval quarter, BL–TR diagonal, short line from the BR corner. The explanation matches my reading on each point. |
| 48 | nr1lbxpcrc | (2)+(4) (low confidence) | (2)+(4) | agree | The explanation matches my placement of (4) (hexagon corner and top edge, circle arc, S-curve) and of (2) (lower bone end and circle arc). I couldn't confirm its claim that the S-curve "does not touch the hexagon at all"; it runs close to the hexagon's upper-right corner – check it enlarged. "Lower circle" suggests there are two circles; there is one. |
| 49 | rkze7t8u3t | (3) | (3) | level-mismatch | Quarter-fold with three cuts; each wrong option fails on one obvious feature. Labelled hard/4 but plays medium-hard. The explanation doesn't name (2)'s diamond – minor. |
| 50 | dlz59ja4ee | (1) | (1) | agree | Star symmetric about both fold lines, ovals left and right, single dot. Folds 2 and 3 don't show the dot; the explanation's "cut before folding" reading is fine. Alt says the dot is "near the top"; it's top-left – trivial. |
| 51 | kifa19ltkr | (2) or (4) (unresolved) | (4) | agree | Explanation verified at full size: (1) has an extra line, (2) has no left tick and a rounded inner bottom, (3) has the crescent turned. The stem-strip whitening lost no ink (outer-circle tops and neck lines intact). Alt doesn't mention the side ticks (not false). |
| 66 | aktapadxdm | (3) | (3) | agree | Arrow turns anticlockwise; mark and half-circle turn clockwise. Explanation identical to my working. |
| 71 | whqzf97eac | (1) | (2) | agree (blind miss) | Top row flipped top-to-bottom, bottom row turned half round. The deciding evidence is that N is unchanged (a flip would show И). Suggest the explanation say that outright. Hard: fair. |
| 75 | tpnww86exi | (2) | (2) | agree | Blocks of four: marks always dot, horizontal, vertical, empty; shapes start one place later in each block. Explanation true. Alt is not enough for a blind reader but leaks nothing. |

**Crops:** all 14 carry everything needed. Nothing is cut off. The Q38, Q39 and Q44 white rows and the Q51 whitened strip removed no figure ink.
**Alts:** all true and leak-free. None counts or classifies what the question asks (this applies the open msse-fix-old5 alt-leak checklist line addressed to solvers).
**Hints:** all name a method only. None settles the answer with the options. Q44 and Q31 cue strongly but leave work to do.

## Consensus / medoid check (for information)

For each multi-feature figure item: is the key the majority choice on every feature, so that it could be picked without solving?
- **Key is the majority on every feature (solvable without solving):** Q38, Q39, Q47, Q49, Q50, Q51.
- **Key is the plurality choice:** Q66 (the arrow feature is a 2–1–1 split).
- **Key not decided by majority:** Q71 – (1) and (2) are near-twins that differ only by swapping p and q, so the medoid ties. Q75 – the key is the only option right on position 1.
- **Not applicable:** Q48 (choose two).
- **Near-twin pairs that contain the key:** Q38 (2/4), Q47 (3/4), Q49 (2/3), Q50 (1/2), Q71 (1/2).

This is the usual pattern for official past papers and needs no fix. It is listed per the reviewer's checklist row for solvers.

## Feedback lines (appended by the operator to `reports/content/feedback/msse-fix-crops-batch2.jsonl`)

```
{"id":"msse-intel:hkfefjv7ln","from":"solver","to":"author","severity":"minor","rule":"level-mismatch","issue":"Stock Venn (one person can be writer, doctor and lecturer) plays easy; labelled medium-hard/3","fix":"relabel medium with toughness 1-2, as for other easy MSCE past-paper items (practice floor), or record why medium-hard stands","report":"reports/content/2026-12-10-msse-fix-crops-batch2-solve.md","status":"open"}
{"id":"msse-intel:rkze7t8u3t","from":"solver","to":"author","severity":"minor","rule":"level-mismatch","issue":"Quarter-fold with 3 cuts; each wrong option fails on one obvious feature (side triangles, diamond, extra circles); hard/4 plays medium-hard","fix":"relabel medium-hard/3, or record why hard stands; optionally name figure 2's diamond in the explanation","report":"reports/content/2026-12-10-msse-fix-crops-batch2-solve.md","status":"open"}
{"id":"msse-intel:0xdewj438c","from":"solver","to":"author","severity":"minor","rule":"alt true to figure","issue":"Alt says 'cut by its middle vertical line and an inner diamond' but omits the horizontal line that splits the diamond into four inner parts","fix":"add 'and a level line across the diamond'","report":"reports/content/2026-12-10-msse-fix-crops-batch2-solve.md","status":"open"}
{"id":"msse-intel:ux4uvtq53q","from":"solver","to":"author","severity":"minor","rule":"alt sufficiency","issue":"Alt lists both rings but not that each inner cell sits between two outer cells (28 between 21 and 35, etc.), which the rule depends on","fix":"add one clause saying the inner cells sit between neighbouring outer cells, starting with 28 between 21 and 35","report":"reports/content/2026-12-10-msse-fix-crops-batch2-solve.md","status":"open"}
{"id":"msse-intel:whqzf97eac","from":"solver","to":"author","severity":"minor","rule":"explanation says where to look","issue":"Blind solver took a uniform top-to-bottom flip and chose (1); the decisive evidence is that N is unchanged (a flip would show И), which the explanation gives only as 'N looks the same'","fix":"add: 'if the bottom row were flipped, N would appear as И; it is unchanged, so the bottom row is turned half round'","report":"reports/content/2026-12-10-msse-fix-crops-batch2-solve.md","status":"open"}
{"id":"msse-intel:nr1lbxpcrc","from":"solver","to":"author","severity":"minor","rule":"explanation true to figure","issue":"Could not confirm at native size that the S-shaped curve 'does not touch the hexagon at all' (it passes close to the hexagon's upper-right corner); 'lower circle' implies two circles","fix":"re-check enlarged; if it is close, word it as 'does not meet the hexagon's top edge'; say 'the circle'","report":"reports/content/2026-12-10-msse-fix-crops-batch2-solve.md","status":"open"}
{"id":"batch:msse-fix-crops-batch1","from":"solver","to":"reviewer","re":"row 33","status":"fixed","note":"Applied in crops-batch2: consensus/medoid run on every multi-feature figure item and reported; all crops viewed at natural pixel width before any legibility call (no item marked ambiguous for legibility)"}
{"id":"msse-math:a086zmmszv","from":"solver","to":"reviewer","re":"msse-fix-old5 row 4","status":"fixed","note":"Applied in crops-batch2: every fig.alt read as a keyless solver; none counts or classifies what its question asks"}
```

## Solver jsonl

```
{"id":"msse-intel:w0bik3bvgf","answer":"7","verdict":"agree","reason":"7 convex (10 with concave; 10 not offered); explanation states the convention"}
{"id":"msse-intel:0xdewj438c","answer":"16","verdict":"agree","reason":"corner sum 59 = inner sum; alt omits the level line"}
{"id":"msse-intel:ofwfhf5aj1","answer":"(4)","verdict":"agree","reason":"mark, beak, dot and lines all mirrored; (2) keeps the mark's arm pointing left"}
{"id":"msse-intel:vj69ssbq7b","answer":"(1)","verdict":"agree","reason":"order S Ʒ A, A upright, corner top right"}
{"id":"msse-intel:ux4uvtq53q","answer":"30","verdict":"agree","reason":"half-sums (upright) and differences (slanting) both give 30"}
{"id":"msse-intel:hkfefjv7ln","answer":"(4)","verdict":"level-mismatch","reason":"stock Venn plays easy; labelled medium-hard/3"}
{"id":"msse-intel:jh0df7abli","answer":"(4)","verdict":"agree","reason":"top-right quarter turned upside down: triangle, oval quarter, diagonal, short line"}
{"id":"msse-intel:nr1lbxpcrc","answer":"(2),(4)","verdict":"agree","reason":"blind low confidence but matches; check the S-curve/hexagon claim enlarged"}
{"id":"msse-intel:rkze7t8u3t","answer":"(3)","verdict":"level-mismatch","reason":"each wrong option fails on one obvious feature; hard plays medium-hard"}
{"id":"msse-intel:dlz59ja4ee","answer":"(1)","verdict":"agree","reason":"star symmetric about both folds, ovals left and right, single dot"}
{"id":"msse-intel:kifa19ltkr","answer":"(2)/(4) blind; (4) on re-check","verdict":"agree","reason":"(2) lacks the left tick, visible at native width; my miss"}
{"id":"msse-intel:aktapadxdm","answer":"(3)","verdict":"agree","reason":"arrow anticlockwise; mark and half-circle clockwise"}
{"id":"msse-intel:whqzf97eac","answer":"(1) blind; (2) on re-check","verdict":"agree","reason":"N unchanged, so the bottom row is turned not flipped; suggest the explanation say so"}
{"id":"msse-intel:tpnww86exi","answer":"(2)","verdict":"agree","reason":"blocks of four; mark order fixed, shapes start one place later"}
```
