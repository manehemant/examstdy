# Human review queue

Current source: content re-audit 6 of 2026-10-26 (report: reports/content/2026-10-26-reaudit6.md). Change audit of all 555 changed or re-tagged items, two blind solves each; whole-bank counters in reports/content/2026-10-26-reaudit6.template-counts.json (from `node tests/audit-reaudit6-counts.js`). Every failed or flagged sampled item is listed in the first section with its reason, followed by the bank-wide id lists for the critical and major template faults. Earlier sections are kept for history and are superseded where they disagree.

Severity: critical = wrong key, two or more defensible answers, or equivalent choices; major = a fault a student or parent would notice, or a difficulty tag two or more steps off; minor = polish.

## 2026-11-20 SAT Math quality audit

Source: reports/content/2026-11-20-math-quality-audit.md (data: origin/repetition-fixes f1ea5b0, data/v4/math.json). Stratified sample of 224 items (seed 20261120), solved blind; scorecards in reports/content/2026-11-20-math-quality-audit.scorecards.jsonl; per-family verdicts in reports/content/2026-11-20-math-quality-audit.families.csv. Every flag below is a template fault. Fix it in the generator, not item by item.

### Failed (critical): 0 items

None. All 224 blind solves matched the stored key, and an independent recompute of 6,874 text-only items found 0 wrong keys and 0 equivalent choices.

### Flagged (major): 59 sampled items

Off-blueprint or below-level family, marked RETIRE (31 sampled; 1,869 items in the bank, 21 families):
- algebra|alg-like: m92fe30e96d, m5ac197cc45, m84b84b94dd, m2f2d92c026
- arithmetic|arith-signs: m2d9c98fa86, m74e3003bf8
- arithmetic|dec-mult: me0a0f06d67
- arithmetic|arith-order: m3ee1f822be, mb98d9d77f6, m2caaa93b28, mdbe372c138, m98fa1762c7
- arithmetic|arith-negsq: mf909272540, m51410b56e8, m99c615b2b0
- arithmetic|frac-add: m45eaaea7af
- numbers|num-gcf: m110ca7f614, m84c45ba2b8, me53fd73dfa
- numbers|num-lcm: m7402c8c6e3, m14f2ffcdd2, m9ee32a515c, m4637df1535
- numbers|num-prime: mc428d94ad2
- numbers|num-rem: m3dba243031, m156553eab7, m16edf4ca26
- numbers|num-units: m1d331a3000
- probability|prob-cards: m3ff9634331, md544aaf522
- statistics|stat-mode: m495ce9e3d7

Difficulty tag two bands too high: tagged hard, but the effort is SAT easy (28 sampled; 1,416 in the bank):
- m9ef70075a4 (algebra|alg-foil, tagged hard), mce7c1cf59d (algebra|alg-foil, tagged hard), m0c368b8a25 (algebra|alg-foil, tagged hard), maccde1e68e (algebra|alg-foil, tagged hard), me3c97ba413 (exponents|exp-sci, tagged hard), m8db719b0a9 (exponents|exp-sci, tagged hard), ma2a14210e7 (line-graphs|shift, tagged hard), m995c05ae04 (line-graphs|shift, tagged hard), ma03f302e8a (linear-equations|xint, tagged hard), m267e2a1739 (linear-equations|xint, tagged hard), m1622f049d5 (linear-equations|xint, tagged hard), m32567b7750 (linear-equations|xint, tagged hard), mc27056e7d0 (ratios|ratio-parts, tagged hard), m3207a54aed (ratios|ratio-parts, tagged hard), mec21dd4f9b (ratios|ratio-parts, tagged hard), m8e6e347be8 (ratios|ratio-parts, tagged hard), m1cc79a69c3 (scatterplots|scat-extend, tagged hard), m78c96612d4 (scatterplots|scat-extend, tagged hard), m6ad8b31743 (scatterplots|scat-extend, tagged hard), md9191952e9 (scatterplots|scat-extend, tagged hard), m26e9edd2cc (statistics|stat-mean-missing, tagged hard), ma17ddcda3e (statistics|stat-mean-missing, tagged hard), m0487eea33e (statistics|stat-mean-missing, tagged hard), m45225e58f7 (statistics|stat-mean-missing, tagged hard), m66c851c623 (systems|sys-words, tagged hard), m4af4fbee02 (systems|sys-words, tagged hard), mfd37eafb18 (systems|sys, tagged hard), m95a81079ff (systems|sys, tagged hard)

### Flagged (minor): 145 sampled items

- Tag one band too high, mostly medium items that are SAT easy (99; 7,813 in the bank): ma5bd5448f0, mb9a237a9d5, m6fdcc6262d, mf6a692fe52, m9b8807af4b, m1d1a64328e, m278a831ccb, mfaa35a8c3c, mff9c13d013, m9c6c5b6417, m6611b7735b, m39f9a65218, m5225382835, m016faf5eba, m538fb8b1d5, ma7161bc6a3, mbe64be901f, m82b4d6a358, m4f20e0a6dd, mcc9b1a2d6c, mb820a3a7f1, m8e720102bd, m68e1886aed, m7cbf4e57a3, mc86f3531d2, m41c42d3854, m421d95856f, mbd0fbc7f84, mcf581466c3, m382a5a8539, m5b8d3a84a0, m50946e2b07, m83e87bc03a, mbd2c887692, ma6bf2b8ab7, m24094ea436, m416088f953, mc122e6e5e3, m104bf73972, m404dcb5168, me56da2bc23, m9bb032280c, mc32e38d49e, m0f6648c593, m368b311e31, m3df37c9968, m7c2962d4fb, m369ed3f8f3, mbbbc07e785, m7e39d7644f, md682fdd160, m0723326e4d, md64563e3e5, m8f91217538, m3a0ad50276, m53949f3ccb, m9870178977, mf0cdedafb6, m1b021d3667, m46400c33be, me56578201e, m628f1e56ea, m2b2118ee07, ma361abdbc5, m7ea1352877, mcb218efafa, m4135e171d2, ma14aff40f4, m15963880f8, m369165bcd2, m4919c90472, mac4649d317, m9641ca8fbd, mdaea5cd638, mc223a87ca8, mbe62ed6b08, m7057dc871f, m0594e0ccdd, m599543236e, m1b89aa7c35, mec57a2e3cb, m618dbdecde, me1333074ab, ma476e0f88c, m7227a59178, mdec3d0bd78, mb88e3c07dd, mfcf0e24ca0, mdeba8b26e1, md081ee3e72, mb13c6d78a1, m94e1f7cee5, m09167f55df, md074eec365, m0c50a64dc6, m4cc6a0c5da, m6c7c3e2ba5, m9c02105bff, m35c794c20a
- Below SAT level (toughness 1) in a CAP family (46): mffd0546501, m06ca53ea29, mfb0561e934, mf09c47f64f, m246304db7b, m7f48951339, m9277985732, mbe436428cc, m1a465b292c, m6908816427, mac9d5c3537, me7f19dd63c, mbd51ef295e, m5de61f12ca, me651cb0a73, mdcebc991e7, m81694a327a, m0b9568ea33, m595eece0a2, m9cb3361bdf, m7f19f58e2e, m74bbc2d3b5, m63815eb416, m9f1ff76abb, m50803ea016, mace13a080f, m6fb1418e8c, m8f4d90bb00, m95c260feb9, m9338e2a9fe, mf725e5ec73, mf3b98a719b, mc43c093343, m80c2d935c6, mb187d606c7, m74f3e09bbe, m6fd46a70e2, m57e659d9aa, m0878f350b3, mb9a8da748c, m5af5a26ee2, m5cc3843fe1, m3344ac45dd, m25b6b0828f, m3c90afe544, m99bf7d0a1f
- Domain label wrong in packs/sat/pack.js: the topic "algebra" is Advanced Math (equivalent expressions), and "functions" fn-linear and fn-solve are Algebra (2,421 in the bank; 15 sampled outside RETIRE families): m9ef70075a4, mce7c1cf59d, m0c368b8a25, maccde1e68e, ma5bd5448f0, mb9a237a9d5, m6fdcc6262d, mf6a692fe52, me3c97ba413, m8db719b0a9, m4f20e0a6dd, mb820a3a7f1, m8e720102bd, m68e1886aed, m41c42d3854

### Human spot check (2% of 20 passed, seed 202611202): 1 item

mb668f1b5fa

## 2026-10-26 re-audit 6

Source: reports/content/2026-10-26-reaudit6.md. Change audit: all 555 changed or re-tagged items of bank fix round 6 (order seed 20261026; spot-check seed 202610266), two blind solves each. Failed and flagged sampled items are listed with their reason. Template faults reach beyond the sample; bank-wide counts and ids are in reports/content/2026-10-26-reaudit6.template-counts.json.

### Failed (critical): 0 items

None.

### Flagged (major): 0 items, grouped by fault

### Bank-wide template faults, critical and major (not limited to the sample)

None. All 41 critical and major counters are at 0 on the whole bank (44,955 items).

### Resolved since re-audit 5

The 16 major items listed under re-audit 5 below are fixed: the 11 blush/laugh items and the 4 its/his items were replaced by new ids with the sibling distractor removed, and we827795493 was replaced by wd6b03d8ab2 ('restore' changed to 'convert'). Counters `r.shapeB-blush-laugh-sibling-supported`, `w.its-his-animal` and `wc.rather-than-restore-near-fit` are 0.

### Human spot check (2% of passed, seed 202610266): 12 items

r8b891f7cdf, r149fca5f6f, wdcb58d46c8, wd6b03d8ab2, wb5c9b0269a, w2580c42296, w918eeda208, w203b715ca2, w820a72aad1, w88cec912c3, w3a682e68cd, w7161fd7c4e

## 2026-10-26 re-audit 5

Source: reports/content/2026-10-26-reaudit5.md. Sample seed 20261026, 2756 items reviewed (two blind solves each). Failed and flagged sampled items are listed with their reason. Template faults reach beyond the sample; bank-wide counts and ids are in reports/content/2026-10-26-reaudit5.template-counts.json.

### Failed (critical): 0 items

None.

### Flagged (major): 6 items, grouped by fault

#### r.shapeB-blush-laugh-sibling-supported (4)

- Arguable second answer: the passage says the character's face went warm and that they laughed along (or joked at their own expense), so the distractor 'laughed it off while their ears were still red' is supported as well as the key 'blushed as soon as they saw the error'. The key is the closer paraphrase of the opener, which is why this is major, not critical. Fix: Exclude 'laughed it off while their ears were still red' as a miss when the opener is the blush line and the closing is a laughing line (and the mirror case).

Ids: r89a529660a, r12f68e81fd, r9437ac5ee8, rb4e1f2867a

#### w.its-his-animal (1)

- Arguable second answer: 'The dog wagged ______ tail happily' with 'his' as a distractor and no rationale for it; 'his' is common usage for a pet. Fix: Drop 'his' and 'her' from the animal frame's distractors; use the apostrophe forms and 'their' instead.

Ids: weab8e4a2e4

#### wc.rather-than-restore-near-fit (1)

- Arguable second answer: 'Rather than restore the old factory, the town turned it into a market hall' reads logically; only the 'keeping its brick walls' clause makes 'demolish' the better choice. Fix: Replace 'restore' with a clearly wrong distractor (for example 'admire').

Ids: we827795493

### Bank-wide template faults, critical and major (not limited to the sample)

#### r.shapeB-blush-laugh-sibling-supported: 11 items, major

Arguable second answer: the passage says the character's face went warm and that they laughed along (or joked at their own expense), so the distractor 'laughed it off while their ears were still red' is supported as well as the key 'blushed as soon as they saw the error'. The key is the closer paraphrase of the opener, which is why this is major, not critical.

Ids: rfa6113c9af, rb4e1f2867a, r78be2e41cb, r12f68e81fd, r89a529660a, r9c62964060, rec4ad470a1, rf77a78844f, ra6f8b26a6d, r1bb5a48516, r9437ac5ee8

#### w.its-his-animal: 4 items, major

Arguable second answer: 'The dog wagged ______ tail happily' with 'his' as a distractor and no rationale for it; 'his' is common usage for a pet.

Ids: w81642968ba, wee6151272e, weab8e4a2e4, wb17f84bc58

#### wc.rather-than-restore-near-fit: 1 item, major

Arguable second answer: 'Rather than restore the old factory, the town turned it into a market hall' reads logically; only the 'keeping its brick walls' clause makes 'demolish' the better choice.

Ids: we827795493

### Human spot check (2% of passed, seed 20261026): 55 items

mbb5a271a02, r7759465a6e, w09fdeddf6b, m522a35d81a, rc88eaa62b6, me4b0589bba, m0a48e95a50, r12e5e3f9df, radf7748c2f, mde2808f628, wf26a0780c3, m54ada297dd, mc17eae170f, md6fd0b3b21, wd8b0477cf7, m39c5209adc, r0f173ed81f, md1f2530896, w5f87109e9d, m9751350509, m8587ccbd0c, rbe1d43c2ad, m9376118d70, m53949f3ccb, r951473aeb0, w8bef9a11d9, w901dba58f9, rc39815e368, m5694c22aac, r61380fb7c7, w4a7aa2e0fe, rc7ecf36824, m24a51d2510, m915e20d0f0, wa0ea9d6436, rab879bee84, m7d6b0b7c98, r73eac6676b, r656b38b0cb, m52fb2b803b, r56ed71f8ff, wb19e41ef1a, r9ceab81110, ref15f7d53c, w209d273f21, r094bf9537c, r207fdab0f9, r3454ece4fc, w94ba0e659e, reeac54ee31, w17b181ee49, rad1511d9c3, wcd3de62bac, rd514aa30cc, m4341753446

## 2026-10-27 re-audit 4

Source: reports/content/2026-10-27-reaudit4.md. Sample seed 20261027, 3715 items reviewed. Failed and flagged sampled items are listed with their reason. Template faults reach beyond the sample; bank-wide counts and ids are in reports/content/2026-10-27-reaudit4.template-counts.json.

### Failed (critical): 2 items

| id | section/topic/tag | reason | suggested fix |
|---|---|---|---|
| w2b51df55f4 | writing/transitions/medium | [tr.planned-carefully-cause-distractor] Two defensible answers: 'expected the project to take at least a week. They planned every step carefully. ______, the work was finished in just two days.' The keyed contrast word answers the expectation, but the cause distractor ('As a result', 'For this reason', 'Thus') answers the sentence right before the blank: careful planning explains the fast finish. | Drop the 'They planned every step carefully' sentence (or move it before the expectation), and exclude cause words from this frame's distractors as NO_CAUSE_DISTRACTOR does. |
| w1668051547 | writing/transitions/medium | [tr.planned-carefully-cause-distractor] Two defensible answers: 'expected the project to take at least a week. They planned every step carefully. ______, the work was finished in just two days.' The keyed contrast word answers the expectation, but the cause distractor ('As a result', 'For this reason', 'Thus') answers the sentence right before the blank: careful planning explains the fast finish. | Drop the 'They planned every step carefully' sentence (or move it before the expectation), and exclude cause words from this frame's distractors as NO_CAUSE_DISTRACTOR does. |

### Flagged (major): 3 items, grouped by fault

#### m.percent-subgroup-question-ambiguous (1)

- Ambiguous stem: 'x% of the members check out books online, and y% of those members also use the music service. What percent of all the members use the music service?' Members outside the first group may also use the service, so the asked-for percent is not determined; the key x*y% answers a different question. Fix: Ask 'What percent of all the members check out books online and also use the music service?' (as the park-bicycle frame does).

Ids: m95e255420e

#### LEVEL (1)

- Tagged hard but reviewer toughness is 1 of 5. Fix: Re-tag from toughness (or IRT once live data exist).

Ids: w448b4f4999

#### r.shapeB-guessed-heard-overlap (1)

- Arguable second answer: the middle line ('the kind of moment that had happened before', 'simply repeated themselves') partly supports the distractor 'had heard the same explanation before'; the key 'knew what would be said before hearing it' overstates 'had already guessed'. Fix: Exclude 'had heard the same explanation before' as a miss when the middle line is a repetition line, or key 'guessed what would be said'.

Ids: r6fdaf9d12e

### Bank-wide template faults (not limited to the sample)

#### tr.planned-carefully-cause-distractor: 34 items, critical

Two defensible answers: 'expected the project to take at least a week. They planned every step carefully. ______, the work was finished in just two days.' The keyed contrast word answers the expectation, but a cause word ('As a result', 'For this reason', 'Thus') answers the sentence right before the blank: careful planning explains the fast finish.

Ids: w399c50da59, w760a6c6ee0, w8a19114dc3, w2b51df55f4, w86fab23622, wba90bd2b6f, w063850a06c, w9066b1594c, w22a38e4051, w5bcbb612d3, w611def4612, w702f2eb1b0, w659baed3af, w1924f3c5b1, w19641b8565, w4e7d507243, wa7cb7ee83b, w2ca1eeddb9, w23d1f06e10, w556332c8f5, w1668051547, wa70aa43091, w410c39a8d7, w10ab4c51e4, w65b8f329c4, w8cb587bf2a, w69ce23fc7d, w60d06f1c82, we7c97a7b19, webf0582cda, w0c999d3aba, we41eda1de6, wc9a3053848, wd4de26c578

#### tr.planned-carefully-concessive-key: 9 items, major

Weak key: a concessive word ('Still', 'Nevertheless', 'Even so') right after 'They planned every step carefully' says the fast finish happened despite the planning, which is illogical.

Ids: wf0e1fa3d57, w988e55b156, w8ffbd3d6f2, w7eb9684402, wddbb06ba1b, wc38756b982, w8f8e5f4061, wab5658f066, w8a2740b933

#### m.percent-subgroup-question-ambiguous: 14 items, major

Ambiguous stem: 'x% check out books online, and y% of those members also use the music service. What percent of all the members use the music service?' Members outside the first group may also use the service, so the asked-for percent is unknown; the key (x*y%) answers 'check out books online and use the music service'.

Ids: mb7df38ca07, m0e10dd36ad, m029634f98b, m1611cc0325, m10cd473170, m7e6c1e5ded, m11cee4d36e, m7a68e04860, m290deee687, m7fa42445e1, m79b71de9bf, m95e255420e, mb4fed83a2c, m9b0fbd25ed

#### r.shapeB-guessed-heard-overlap: 11 items, major

Arguable second answer: the passage says the moment 'had happened before' (or 'simply repeated' itself), which partly supports the distractor 'had heard the same explanation before', while the key 'knew what would be said before hearing it' overstates 'had already guessed'.

Ids: r6690ee69d7, r278ad7ed41, r6fdaf9d12e, r5873c3fbc7, r2acfb47687, rfec395b96f, r19ea396726, r987aee2e76, r5212a7fb57, rd1a3b6f361, r0a730252f4

### Human spot check (2% of passed, seed 20261027): 75 items

wcff3a8781a, we23ab63c28, m01b6c08902, r399ada503d, r934e0eb44c, wee9fe9f637, w61fecb101f, w323b27b1ee, m39f9a65218, wfae981fc67, mc4f6767aaf, m1c423fb725, wa28931ab69, m792108bbc2, m2dd41dd4f6, r6cd2b45ac4, r9310ea818f, mb83194f246, w548e608b19, w4d12718f44, m9d1a7726db, mcf6bca2046, r924f956e65, wef6ea2f2bb, w328ff534d2, r54462d2801, wc4f867de1c, w1c815d196f, w6ddd70c3dd, w8193ee9792, r69451f49b1, m4e850aef72, w50051176d7, m2bfee3028e, rb495bd6f7a, w7fb0856a6a, wf520839dba, me16c999070, r30fd80cd20, wd1608e3c93, rebea8f2945, mf218cf8d21, wc46bc0b930, wa798968448, mc19e5721a0, m4f20e0a6dd, m6617b5c6d2, mb1efbf15d8, m63731b099e, m1cef4f1dde, w17450059ad, m926784b4c7, mda21d545c7, m47985194e5, r3d9bfe6e0d, r070b9f1fe2, m121d81ab26, rf4548a2aa8, w421737597a, r7c43670fb5, w63a23a159b, m7e4a53871f, m7b5b1b7558, wa1f1839346, rd145ec4327, m7e67119660, w27fa0aa568, rc4cd2de6a7, m5d08e531e4, r6c249b40f6, r29892ed7c7, w3c1d126d30, r3ee98ab685, r8725b5bfcb, w2b84175951


## 2026-10-26 re-audit 3

Source: reports/content/2026-10-26-reaudit3.md. Sample seed 20261026, 3871 items reviewed. Failed and flagged sampled items are listed with their reason. Template faults reach beyond the sample; bank-wide counts and ids are in reports/content/2026-10-26-reaudit3.template-counts.json.

### Failed (critical): 10 items

| id | section/topic/tag | reason | suggested fix |
|---|---|---|---|
| m4d61621fd6 | math/scatterplots/easy | [m.scatter-assoc-ambiguous] Two defensible answers: the plotted points bend visibly, so 'A curved, nonlinear association' is as defensible as the keyed 'linear'. | In the association generator, reject point sets whose quadratic fit explains more than 5 points more variance than the line (as fitProblem does for drawn lines). |
| m37ed15cf92 | math/scatterplots/easy | [m.scatter-assoc-ambiguous] Two defensible answers: the plotted points bend visibly, so 'A curved, nonlinear association' is as defensible as the keyed 'linear'. | In the association generator, reject point sets whose quadratic fit explains more than 5 points more variance than the line (as fitProblem does for drawn lines). |
| r2449d0e1e7 | reading/inference/hard | [r.vonNeumann-outside-knowledge] Two defensible answers: the key ('the intended shortcut is to find how long until the trains meet') needs the solver to work the puzzle; the passage never states the shortcut, while 'von Neumann did not know the elegant shortcut' is the literal reading of 'No, I summed the series'. | State the shortcut in the passage and ask what the anecdote implies about von Neumann, or re-key. |
| w6e9c7db158 | writing/word-choice/medium | [wc.neg-frame-category-misfits] Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame. [wc.manner-forthright] Two defensible answers: a forthright manner can make a meeting uncomfortable. | Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them. Drop 'forthright' as the antonym of 'duplicitous' in this frame (use 'trustworthy' or 'reliable'). |
| w98a4b80d19 | writing/word-choice/medium | [wc.neg-frame-category-misfits] Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame. [wc.manner-forthright] Two defensible answers: a forthright manner can make a meeting uncomfortable. | Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them. Drop 'forthright' as the antonym of 'duplicitous' in this frame (use 'trustworthy' or 'reliable'). |
| w761246bf78 | writing/word-choice/medium | [wc.neg-frame-category-misfits] Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame. [wc.disappointingly-modest] Two defensible answers: 'disappointingly modest' is idiomatic, so the antonym fits as well as 'pretentious'. | Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them. Never use 'modest' as the antonym in the 'disappointingly' frame (use 'unpretentious' only with a clue, or 'down-to-earth'). |
| wf18620ddeb | writing/word-choice/medium | [wc.neg-frame-category-misfits] Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame. [wc.disappointingly-modest] Two defensible answers: 'disappointingly modest' is idiomatic, so the antonym fits as well as 'pretentious'. | Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them. Never use 'modest' as the antonym in the 'disappointingly' frame (use 'unpretentious' only with a clue, or 'down-to-earth'). |
| w1dd00576d2 | writing/word-choice/medium | [wc.neg-frame-category-misfits] Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame. [wc.disappointingly-modest] Two defensible answers: 'disappointingly modest' is idiomatic, so the antonym fits as well as 'pretentious'. | Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them. Never use 'modest' as the antonym in the 'disappointingly' frame (use 'unpretentious' only with a clue, or 'down-to-earth'). |
| w32151244ce | writing/word-choice/medium | [wc.neg-frame-category-misfits] Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame. [wc.disappointingly-modest] Two defensible answers: 'disappointingly modest' is idiomatic, so the antonym fits as well as 'pretentious'. | Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them. Never use 'modest' as the antonym in the 'disappointingly' frame (use 'unpretentious' only with a clue, or 'down-to-earth'). |
| w450fa6734f | writing/word-choice/medium | [wc.neg-frame-category-misfits] Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame. [wc.disappointingly-modest] Two defensible answers: 'disappointingly modest' is idiomatic, so the antonym fits as well as 'pretentious'. | Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them. Never use 'modest' as the antonym in the 'disappointingly' frame (use 'unpretentious' only with a clue, or 'down-to-earth'). |

### Flagged (major): 233 items, grouped by fault

#### wc.neg-frame-category-misfits (177)

- Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame. Fix: Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them.

Ids: wa42cf34ce1, w1260613e62, w86f697205a, w1a24f763de, w66d0ddaa36, w34e4e76b5e, w27d9a6e852, w0570e89287, w06a1c9c288, w0e213b14c9, w0f15f16555, w12cd86267b, w12e94ddde8, w13ca2aba46, w1d40ae773d, w1fb9cfdff7, w21fd5b53d8, w22871d598a, w23835ee578, w2441d6ca4b, w29b66577d4, w3275d2a590, w3671c021ac, w391cce422f, w3f307f5f26, w3f64724d6a, w3fa5b78a81, w407807bcca, w44075269ee, w44f8a8b9ec, w45f7c77d27, w4671bec403, w499d206ed1, w4aad5870dc, w4b63c90e7e, w4e73b680b3, w50f5584861, w5397dfcec3, w5584cd218b, w575b4c33d4, w57a02e5ac7, w57c3020225, w5a1dee40bd, w5ac6f5ead4, w5e516c6f3c, w5e79f6f348, w5fbbd24dc2, w6028641c7d, w631c5a4224, w63ccbe97e5, w646d165975, w647d396324, w64933885e5, w64c24ddc6e, w64f3eb13db, w65731a8dc1, w67a68d42fa, w6856382059, w6875fc3a85, w6939ecf94a, w6a1f75a9cc, w71959c763c, w73eb0a75a1, w74541856d7, w755c6afa5d, w760192b6bc, w7935249bbd, w8115a28166, w835f686e83, w84e74e5c74, w855ea75f7d, w874928d8aa, w87d30e9910, w891dd556b5, w8b136a9b91, w8bed01c35f, w8c5815204a, w8c75f2d01b, w8d2988b2b8, w8d77f5d628, w8e7e716a70, w93e104a827, w95dc6090c2, w9765f5c69d, w98c80dca82, w9e28d50720, w9fbb007b64, wa409d3577c, wa41d39e83c, wa6d26152dd, wa70a9537d1, wa897cd0594, wa8c0a60d6d, wa9b7756270, waba439705b, wac9e511d89, wacc003bf6c, wad1091e77c, waf7478807c, wb16e49d5d6, wb1cd6de2cf, wb36e573edd, wb4b6068af7, wb4d5443911, wb5f4cb70cc, wbb9dc8a71c, wbc93599510, wbd5a7fa996, wc1287f8171, wc2e9c416e8, wc4fda80108, wc99225128e, wcd07b2bc2c, wd0cc19253b, wd15fda5d95, wd46d24faed, wd71b35949c, wd74fd2e4f0, wd7912e5563, wd7a5233f58, wd9961c5b2e, wdb28427bcc, wdd459f4ea8, wdd78cba454, wdff3365ebf, we0c35f6475, we58ca17267, we652554b11, we7fd5f1420, we866289e04, we947eeb15a, web4cd54683, web5765c238, wee9919258e, wef6602c228, wef7f10f44a, wf1a6c9a516, wf275492d72, wf3390ddff3, wf401a21ecd, wf81acbaa96, wfb1c4b2bfb, wfbe04bafea, wfef302aa1d, wffad036e96, w0bb00b4779, w414dfb1c2b, w31ed49bd05, wf6e72095af, w9859063db3, wd52e52b789, w2978a3a5a2, wbcaebb6935, wb6b3a178fe, w5349cdeb9e, w36b68df7cf, w45a3eefc6c, w71a9db857c, w0b6d7c66c3, w21b7dbe52f, wfc9ed0496b, w192469f232, w9d6854d30b, wc9a6613e33, wfae01b0ed1, w5d019c2770, wed2c46e9c8, w64097a12aa, wfe26b4e468, w2dcf58f481, w7169d6d4f9, w6dd28b5ad8, w528918e266, w8221f7ec6c, w9e95935033, w8bdf7584c8, w80c0c9dd8d

#### wc.clue-frame-trait-collocation (28)

- Personality word in front of a task: 'cordial work on the experiment', 'gracious methods', 'unassuming handling of the costume'. The key sentence is unidiomatic in an item that tests precise wording. Fix: Use the 'praised the ___ attitude' or a person frame ('the ___ host') for cordial, amiable, gracious and unassuming.

Ids: wb2cea9589b, wfc059c60cc, w2b0fa8e4cb, w0a79e65d4b, w4ed90f949b, w5f557588e0, w9dc81e057e, wf4d1b72240, wd49d04c549, wa45c672eba, w2528459223, w58c4c1bbb9, w126dfb3f09, w8711f3dc65, wa0f81675f9, wca649169f7, w38816ca3df, weedb80609f, w441b0cfd2e, we26dc82b83, w829270290f, w1ccab26cbf, w415bc69a2b, w36e3b754ab, w947fa0b06a, w89c4abe00c, wadd2d892b9, w5ab3ea4c8f

#### wc.critics-modest + wc.neg-frame-category-misfits (7)

- Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame. Fix: Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them.
- Arguable second answer: critics can call a work modest and lose interest. Fix: Drop 'modest' from the critics frame.

Ids: w1af65ccd38, w8bf489b338, w5abff21312, w5c0195feef, w01aa04c1e0, wd7780bd768, wf14a728f4a

#### wc.manner-honest + wc.neg-frame-category-misfits (6)

- Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame. Fix: Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them.
- Arguable second answer: a bluntly honest manner can make a meeting uncomfortable. Fix: Use 'trustworthy' or 'reliable' as the antonym.

Ids: w065b1f8176, w30014698de, wb528a0fcc7, wc4c6561af6, w2c66d7a46e, w3f80c7963d

#### r.study-inference-dangling-reference (4)

- Lead refers to a sentence the variant removed ('Halvorsen's explanation implies ...', 'before Grey paid for the new building'). Fix: Generate the lead from the sentences actually kept.

Ids: r02192c28fa, rd837ed2ae2, rabe67f7994, rafa73f075b

#### wc.disappointingly-serious + wc.neg-frame-category-misfits (4)

- Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame. Fix: Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them.
- Arguable second answer: 'disappointingly serious' fits many works as well as 'frivolous'. Fix: Use 'weighty' or 'substantial' as the antonym, or add a clue.

Ids: w9dbe547946, wf7dc4eea59, w98129f8a5e, w2d10a7b44c

#### r.shapeB-near-verbatim-key (3)

- Round-2 giveaway only partly fixed: every content word of the key is in the passage, and no distractor shares a word with it. Fix: Paraphrase the key (synonyms, not reordering), and draw one distractor that reuses passage words but misstates them.

Ids: r452612ad21, r5ac923a3ef, r78eb88b459

#### LEVEL (2)

- Tagged hard but reviewer toughness is 1 of 5. Fix: Re-tag from toughness (or IRT once live data exist).

Ids: m4e18eca8d5, r816d4bf658

#### wc.m1-clarify-frame (1)

- Legacy 'clarify' against three synonyms of 'make unclear'. Fix: Use distractors that are near misses in precision (summarize, repeat, defend).

Ids: w614acdaf00

#### wc.m1-sentiment-odd-one-out + wc.m1-welcomed-frame (1)

- Giveaway: the three distractors share one sentiment and the key has the other. Fix: Redesign the frame like the new clue frames: four choices of one sentiment, separated by a clue.
- Legacy 'made everyone in the room feel welcomed' frame: cordial against three hostile words. Fix: Retire it or give it a clue and same-sentiment distractors.

Ids: wacdda597bc

### Human spot check (2% of passed, seed 20261026): 73 items

m0824c31f7d, mdfc086cff5, m9912aed7d9, r1710d787f7, r1b7a4e98b2, mdee4da489d, r8a5ff0379e, m31bb85c0c9, ree19f10414, w4ec6118fa7, r1b786abd6a, w8a7343eb4f, r579262c16a, ma3749719e2, wfb8140a947, ra7ee5447d1, m93dd0fbc8e, m7ae0fdea57, m440d028706, re487e7af51, w238605eb78, m12cf805717, mb7d58d3281, rf435af39db, w031394fb15, m8e720102bd, w16fbe2358d, wd59f82998d, m58df13414a, w8d70710455, m10201e2912, m20ae37965e, w6ddd70c3dd, w82648fadf0, m8f3c0ffd28, mfa6b147ea1, mf60f2ba64f, r7c6d728097, rc62fdf4c9d, wecdfa5d2ef, r4c659dbfe2, m01b760b8fd, m73f6e50625, m248de83ea0, wb9985220b3, rfa50e08e93, rfeff29af21, me527494273, m5fa5b57dba, m0da3d46659, m66e59b5a8e, ref9bd22717, rba40df9d64, w8eae701acb, m1988f1bae8, w465d1b7032, w1c26dd7db3, m991981e9a9, re9c0bbf06b, w3dc632a89a, m96f9554d1f, wc8fdb9a64d, r1100e334e2, wfc871a8870, wc7766486d5, wdb4a886ec9, wa4bb16007c, w4dc89a18af, w824deb94cb, w355ba6940e, w5b78b7f45a, m4cef96807d, r01ebd02ba9

## 2026-10-25 re-audit (superseded)

### Failed (critical): 25 items

| id | section/topic/tag | reason | suggested fix |
|---|---|---|---|
| m3b2e1e8c88 | math/quadratics/easy | [m.x2-equals-4-equivalent-choices] 'x = 2' and 'x = 2 only' are equivalent wrong choices. | Skip the k/2 distractor when k = 4. |
| rff87686374 | reading/detail/easy | [r.shapeB-hopeful-two-defensible] Two defensible answers: the passage's hope language ('picture the outcome they wanted', 'reckless to hope') supports the distractor 'allowed themself to imagine it working out'. | Never draw that fact as a distractor when the passage has a hope line. |
| rfe5ed02d35 | reading/detail/easy | [r.shapeB-detail-verbatim-key] Giveaway: the key is the only choice copied from the passage. [r.shapeB-hopeful-two-defensible] Two defensible answers: the passage's hope language ('picture the outcome they wanted', 'reckless to hope') supports the distractor 'allowed themself to imagine it working out'. | Paraphrase the key, or copy distractor wording from the passage too. Never draw that fact as a distractor when the passage has a hope line. |
| w9116a8c808 | writing/grammar/easy | [conv.performed-well-vs-best] Two defensible answers: 'X performed best on the final exam' is grammatical. | Replace 'best' with a clearly wrong form ('goodly', 'more good') or add a comparison that rules it out. |
| wdd5d924810 | writing/grammar/easy | [conv.performed-well-vs-best] Two defensible answers: 'X performed best on the final exam' is grammatical. | Replace 'best' with a clearly wrong form ('goodly', 'more good') or add a comparison that rules it out. |
| wbb4c784e0c | writing/transitions/easy | [tr.draft-weekend-contrast-distractor] Two defensible answers: a one-weekend draft versus two weeks of revising supports 'However / Still / Nevertheless' as well as the sequence key. | Remove contrast words from the distractors of sequence frames. |
| w8e62e7e16d | writing/transitions/easy | [tr.draft-weekend-contrast-distractor] Two defensible answers: a one-weekend draft versus two weeks of revising supports 'However / Still / Nevertheless' as well as the sequence key. | Remove contrast words from the distractors of sequence frames. |
| w24096d6c69 | writing/word-choice/medium | [wc.pragmatic-vs-idealistic] Two defensible answers: an 'idealistic' attitude can also be praised; the frame has no clue that rules it out. [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Drop 'idealistic' from the pragmatic distractor set, or add a clue ('praised ... for a ___ attitude: she always asked what a plan would cost'). Mix sentiment and precision distractors. |
| w3779b0b2d1 | writing/word-choice/medium | [wc.innovative-vs-conventional] Two defensible answers: 'conventional' methods can also impress or earn respect. [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Drop 'conventional' from the innovative set outside the 'set a new standard' frame, or add a clue that requires novelty. Mix sentiment and precision distractors. |
| w5b42244065 | writing/word-choice/medium | [wc.innovative-vs-conventional] Two defensible answers: 'conventional' methods can also impress or earn respect. [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Drop 'conventional' from the innovative set outside the 'set a new standard' frame, or add a clue that requires novelty. Mix sentiment and precision distractors. |
| w347666217e | writing/word-choice/medium | [wc.innovative-vs-conventional] Two defensible answers: 'conventional' methods can also impress or earn respect. [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Drop 'conventional' from the innovative set outside the 'set a new standard' frame, or add a clue that requires novelty. Mix sentiment and precision distractors. |
| w1cda526ff7 | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| wfb3bcd47a4 | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| w34e56bbc85 | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| wd754e9c821 | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| we8f7037c9b | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| w095b69641e | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| wb072d296a8 | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| we912099795 | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| w5e618511a7 | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| w4a8f5afc2c | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| w9670e3de20 | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| weea1674a1e | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| wd7783d83d8 | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |
| wc7e000c0fc | writing/transitions/medium | [tr.bridge-cause-distractor] Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works. | Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors. |

### Flagged (major): 317 items

| id | section/topic/tag | reason | suggested fix |
|---|---|---|---|
| ma1974e9276 | math/geo-figures/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| mc829034d61 | math/geo-figures/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| r376e73742b | reading/detail/easy | [r.shapeB-detail-verbatim-key] Giveaway: the key is the only choice copied from the passage. | Paraphrase the key, or copy distractor wording from the passage too. |
| r86282f225a | reading/detail/easy | [r.shapeB-detail-verbatim-key] Giveaway: the key is the only choice copied from the passage. | Paraphrase the key, or copy distractor wording from the passage too. |
| re200863f9d | reading/detail/easy | [r.shapeB-detail-verbatim-key] Giveaway: the key is the only choice copied from the passage. | Paraphrase the key, or copy distractor wording from the passage too. |
| r05c0b0d29b | reading/detail/easy | [r.shapeB-detail-verbatim-key] Giveaway: the key is the only choice copied from the passage. | Paraphrase the key, or copy distractor wording from the passage too. |
| r143df436f9 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| r0c270fa8a8 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| ra574795c1b | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| rabfafcbd5e | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| r1cf25704a5 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| r2e92a203f4 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| r8578619b4c | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| rd3cc0bbca7 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| r125a28f63d | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| rd34ff42d40 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| rbd65cd3847 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| rea7693733d | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| r7ae89995f6 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| r07b80dd3d4 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| r5d3f0c6ae6 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| red9a8e4e45 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| r8686d86a54 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| rd3874842d2 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| red7a2138d0 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| r59bcc13a83 | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| rd334ef14f2 | reading/inference/hard | [r.false-or-unverifiable-real-world-claim] Passage states a false or unverifiable fact about real history or a real institution. False fact: Mesopotamian recipe tablets (c. 1750 BCE) are terse lists; they do not give quantities and methods 'in a way that would be at home in a contemporary cookbook'. The key rests on this claim. | Rewrite to match the record or make the subject fictional. Rewrite to match the record (ingredients listed, few quantities, steps assumed) and re-key. |
| rc4a49bde52 | reading/inference/hard | [r.false-or-unverifiable-real-world-claim] Passage states a false or unverifiable fact about real history or a real institution. False history: map interiors went from speculative features (16th-17th c.) to honest blanks (18th c., d'Anville), not 'for centuries blank, later filled with guesses'. | Rewrite to match the record or make the subject fictional. Reverse the chronology or make the mapmakers fictional. |
| ree4aba5dbc | reading/inference/medium | [r.shapeB-lightness-relief-ambiguous] Ambiguous: 'a lightness in the room that hadn't been there before' reads as relief, so the relief choice is arguable. | Move that line to the relief emotion or drop it from hopeful. |
| r3c80e4ef7e | reading/main-idea/hard | [r.false-or-unverifiable-real-world-claim] Passage states a false or unverifiable fact about real history or a real institution. Unverifiable quotation attributed to an unnamed Museum of Modern Art curator 'in the archives' about Dorothea Lange. | Rewrite to match the record or make the subject fictional. Drop the attribution or use a verifiable, cited source. |
| r7c1a638f7c | reading/purpose/easy | [r.study-surname-collision] The conservator and the painter share a surname, so 'Varga concludes' is ambiguous. | Exclude the subject's surname from the researcher name draw. |
| r60b49ea451 | reading/vocabulary/hard | [r.false-or-unverifiable-real-world-claim] Passage states a false or unverifiable fact about real history or a real institution. Same Lange passage: unverifiable MoMA attribution. | Rewrite to match the record or make the subject fictional. As above. |
| r9957e969cb | reading/vocabulary/medium | 'Grey's name was attached to it': 'assigned' is arguable next to the key 'linked'. | Replace 'assigned' with a clearly wrong sense ('fastened' is already there; use 'devoted' only). |
| w3343a4bb5f | writing/grammar/easy | [conv.except-vs-excepting] 'excepting' is a standard preposition meaning 'except'; borderline second answer. | Replace 'excepting' with 'excepted'. |
| wf0dec55183 | writing/grammar/easy | [conv.except-vs-excepting] 'excepting' is a standard preposition meaning 'except'; borderline second answer. | Replace 'excepting' with 'excepted'. |
| w9ca70f1340 | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wdb7c897a62 | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wfa0c4860af | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w86e0fe7686 | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wcbb68b59ed | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wc51a333803 | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w955e0687c1 | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w1b656bc8b6 | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w01889e76e0 | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| we361c57a40 | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w423e30667f | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wc314aacc57 | writing/punctuation/medium | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). | Use 'they' or draw the pronoun from the name list. |
| w513555434b | writing/punctuation/medium | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). | Use 'they' or draw the pronoun from the name list. |
| wd13af1ac4d | writing/structure/easy | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Use 'they' or draw the pronoun from the name list. Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| w8e49da1475 | writing/structure/easy | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Use 'they' or draw the pronoun from the name list. Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| w11fdda6143 | writing/structure/easy | [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| wdc0df2edcf | writing/structure/easy | [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| wb93c2593be | writing/structure/easy | [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| wf8b3e9d3a7 | writing/structure/easy | [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| wd6d8c310de | writing/structure/easy | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Use 'they' or draw the pronoun from the name list. Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| wd2a847771b | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wc7302db834 | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w2173f77dea | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wf09b1bc9ef | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wac2affbbe2 | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w18ef1b5bae | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wfdba1fe7c6 | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w284d626d9e | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w6a760d7f3b | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w1099011705 | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w101eaed797 | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wd033c76bfa | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wc358ce20bd | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w47638c1462 | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w723f6a3d9a | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w69fe65abf5 | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w3f4e21d7f7 | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w39183e3f2b | writing/structure/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| waaff737f24 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w56e913ed1a | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wdc9d1ac1ad | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w8708676da4 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w7f09bd846c | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w543b426e65 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w12fa3ae9a2 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wbc174c03b2 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w6b3429d02e | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wd173f6b8ff | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wcb09927c67 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w8beb4a44cc | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w48bee83275 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wef0e726bd5 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w39549f9517 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w2c32f877a9 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w7d838a4367 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w54d97e6815 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| wf0c7221848 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w09ccbd3c69 | writing/synthesis/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w15648dc9cc | writing/transitions/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w3185a3e471 | writing/transitions/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or IRT once live data exist). |
| w955a2cc37b | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w24cd581f87 | writing/word-choice/easy | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wacdda597bc | writing/word-choice/easy | [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Mix sentiment and precision distractors. |
| waa6c1b04c8 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wbfd9b9a967 | writing/word-choice/medium | [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Mix sentiment and precision distractors. |
| w47e95a6504 | writing/word-choice/medium | [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Mix sentiment and precision distractors. |
| wda2e6ec0dd | writing/word-choice/medium | [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Mix sentiment and precision distractors. |
| w2c652b43dc | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w500c51b8e1 | writing/word-choice/medium | [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Mix sentiment and precision distractors. |
| w34afb8ee08 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| we573821c9c | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wba470d3c61 | writing/word-choice/medium | [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Mix sentiment and precision distractors. |
| wf038810626 | writing/word-choice/medium | [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Mix sentiment and precision distractors. |
| w9ac76319e9 | writing/word-choice/medium | [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Mix sentiment and precision distractors. |
| we071f1b70b | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w5710b08ec9 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wad21195094 | writing/word-choice/medium | [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Mix sentiment and precision distractors. |
| w94d7b334cd | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w002c05d703 | writing/word-choice/medium | [wc.odd-one-out.positive-frames] Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word. | Mix sentiment and precision distractors. |
| wa3fe0394c7 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wd32d1d853b | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w5c69caf1ef | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w57959c52aa | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w3a283c5aff | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| we67e555458 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w13460a3250 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w92156a386f | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w45deafee4f | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w497a1310d5 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w30be325bbd | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w082aa82640 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wa919e799e6 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w458cd21fed | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w8f338c4220 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w7719edbd2a | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w3637c0ef6d | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wc16f5b415b | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wd5fdbcb1fd | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w4096f03f89 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wb464174999 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w898ddc5271 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w29ffdba70c | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w8bb7573e29 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wc98c9cc54b | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wb1e96aa469 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w2edcfe45f0 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w34ea9aeaf9 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w9a3a1fe8b4 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w1d4a9f1713 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w150ae1e97b | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wfd602c70ee | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w2e6918dafb | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wb04876401e | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wa3f94b57b9 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w2a5d9d60ae | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w362eb8a763 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w67fa487d7e | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w09b9a26cbb | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w9074666a35 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w246ffba6e8 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w423316d513 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w0886e87e79 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w34c7e625e0 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w24127f8f6b | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w65508099d3 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w5580de349c | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wb17d9d36c0 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w81f9f01ef9 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w4ebc2e0dc1 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w458231d850 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w6e70b40a3d | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w990edfb8cb | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w76f5466d0c | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w8ba2a39cb1 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wbd849db620 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w6606f9a713 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w7a75bfd56a | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wea80410f9a | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w6af333acf1 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w0170285b7e | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w220dcf95bf | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w9db6ad1679 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| we81266a2ac | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w0e52a2ed46 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wdb1bad5f1f | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w9ff98fc2bd | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w458a4b2da7 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w13a23595ed | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wed17f7cbd6 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w641bce818a | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w57a404e4c8 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wed3c7c22e3 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wfc1c63448c | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w8813997efb | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wfe5e6f3a81 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w86356d34b4 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| we16bb2ba9b | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w8f41465260 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w3ce1898bb6 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w62e3e4e7b4 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w7d3df2db2f | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w7aca992a6a | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w599fbfa991 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wd8d3c0a05b | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| we99464e923 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wac3ad0f862 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w00c1fbe5cf | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w73f4e01717 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w82a8c49eb9 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w8d3e5a31bb | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w3b4957f77b | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wd5a07b63c0 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w7e41de1eb9 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wa5628a9c9c | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w9426874626 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w96ab689780 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wb35b4b1441 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w8ce17b0ff3 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wb7296de9e8 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wfadd230294 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w1fbc44276d | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w4485398687 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w1234cc27d9 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w5a56df77ef | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w9a06766686 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w2f82396344 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w6c1d529583 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w0521e0aae2 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w6e0960ab63 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| we155939bb6 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wab3f0b9ffc | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wb53563643f | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w5d8e77de9c | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w8b9972c4e2 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w729a3fe705 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w1fc9313123 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w08a5f8d19d | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w57bdf0dfa3 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w492366ac78 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w24aca10e34 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w75a6bb52d1 | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w5936293c9e | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| wfd0483b2da | writing/word-choice/medium | [wc.odd-one-out.negative-frames] Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment. | Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet'). |
| w87a61ed5d7 | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| wc4709c175d | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| w0d39a89d78 | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| w708f8c2ea1 | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| wb12f06d5ee | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| wf0f6fa030a | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| w6a88839a6b | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| w5d9681278d | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| w1793c0d156 | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| wb7017e75ff | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| w5522d233a8 | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| w0e8a455e7f | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| w4e16ab1879 | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| w968890089f | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| wb775ae76f3 | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| w872af7a959 | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| wf1817820f7 | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| w8fbe82d809 | writing/transitions/medium | [tr.team-lost-cause-distractor] Borderline causal reading: players come early because they keep losing. | Drop causal distractors from this frame. |
| we50fa1df85 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w6c94b7cd0d | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wc5539a4287 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wc4162bdb1f | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w4527add008 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w9177aea5ba | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wa9e1d92be8 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w15c546ff2b | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wd9466e403e | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wdbe7c593b6 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w16a166fcf2 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w62ac78ef05 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w90d4adb20c | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wd29c767cd2 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w23c26727a3 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w88691a4c1a | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| we7918d6a59 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wf67a264ed6 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w3777347c58 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wc84bf1d611 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w9132d286e9 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w415826d27c | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wef947ffc47 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w468733aec5 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w46c577dc6d | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w9da9fb3797 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wef450d8ffb | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wc0b5612081 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w2ba38420a9 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w8797ea6526 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w5a54f25905 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w7bb2a3be32 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wc7b0fb1195 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w3722991ce8 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wea631d45a9 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w1877d325d5 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w9a4960794a | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wdd38b3ca01 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w7ffd2f5edd | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wab28e21e31 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wddda879c89 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w51d4e665d6 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w5b9ee86064 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wdcbaf032fc | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w383fb49b05 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wa580d37e06 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| wf27e05f5c4 | writing/transitions/medium | [tr.berries-for-carnivore] Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley. | Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores. |
| w9086ecc05a | writing/structure/easy | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Use 'they' or draw the pronoun from the name list. Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| wc1604829dc | writing/structure/easy | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Use 'they' or draw the pronoun from the name list. Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| w275a8627b5 | writing/structure/easy | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Use 'they' or draw the pronoun from the name list. Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| w4cf7f50d79 | writing/structure/easy | [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| w1f2a2c3211 | writing/structure/easy | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Use 'they' or draw the pronoun from the name list. Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| w349f6688b0 | writing/structure/easy | [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| wf6d7e541e3 | writing/structure/easy | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Use 'they' or draw the pronoun from the name list. Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| we7553d0b5e | writing/structure/easy | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Use 'they' or draw the pronoun from the name list. Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| wead42f0482 | writing/structure/easy | [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| w73a4c1dee7 | writing/structure/easy | [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| w03c5d6512c | writing/structure/easy | [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| w97410ce174 | writing/structure/easy | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Use 'they' or draw the pronoun from the name list. Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| wfbf366d5e5 | writing/structure/easy | [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |
| w902028df96 | writing/structure/easy | [w.name-pronoun-mismatch] Name and pronoun disagree (a male-coded name with 'she/her', or the reverse). [w.concession-she-template] Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame. | Use 'they' or draw the pronoun from the name list. Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions. |

### Human spot check of passed items (2%)

63 of 3142 passed items, drawn with seed 20261025 (mulberry32 shuffle of the sorted passed ids). A human should review each one in full; any fault found counts as a reviewer miss.

- r882c95d820 (reading/evidence-text/easy)
- re0913a8912 (reading/main-idea/easy)
- w2447c3e3f9 (writing/style/hard)
- w7da6f98fad (writing/punctuation/easy)
- m3c2317a836 (math/linear-equations/medium)
- w0805719289 (writing/transitions/medium)
- w54569de46b (writing/transitions/medium)
- mf97be0b46a (math/probability/medium)
- wbaa489a2b3 (writing/structure/easy)
- r5ae5aaed7f (reading/purpose/medium)
- r658db026fd (reading/cross-text/medium)
- m33bd2e4fa4 (math/data-displays/medium)
- r01ee385f8d (reading/tone/hard)
- r9f8c321de3 (reading/evidence-text/easy)
- r8ee602d593 (reading/tone/hard)
- ma7d2c9c1a0 (math/percentages/medium)
- m224e9ecd72 (math/percentages/hard)
- ma6eff4fc72 (math/numbers/easy)
- r82f86697a4 (reading/cross-text/easy)
- m4d98d3b0ca (math/linear-equations/easy)
- r5322888f1c (reading/evidence-text/medium)
- r5aac454105 (reading/tone/hard)
- m1a8e35f297 (math/parabola-graphs/easy)
- m25cbe06ac0 (math/two-way-tables/medium)
- rf39f9e6337 (reading/purpose/hard)
- m4e3780959f (math/parabola-graphs/easy)
- mb2b32097b4 (math/data-displays/medium)
- wa552b9158e (writing/grammar/medium)
- r0e0310f843 (reading/main-idea/easy)
- r3f74fd116d (reading/cross-text/hard)
- r4239ba4147 (reading/evidence-data/easy)
- r8bf967f981 (reading/evidence-text/medium)
- wfc29d15d56 (writing/style/medium)
- m0c79c533eb (math/systems/medium)
- md6a6884226 (math/algebra/medium)
- mefa29fc08e (math/functions/easy)
- m845cf49733 (math/statistics/hard)
- r46eb646f6c (reading/tone/hard)
- r54ea57ea25 (reading/purpose/hard)
- w73ac4983a6 (writing/grammar/hard)
- r6195fadf74 (reading/tone/medium)
- w90d03389a1 (writing/transitions/medium)
- me220c3cec2 (math/linear-equations/hard)
- r91ad30374d (reading/evidence-text/medium)
- mf486318f11 (math/numbers/hard)
- m17e1e01288 (math/geometry/easy)
- r884e8e4108 (reading/evidence-data/medium)
- r7dda4cf613 (reading/inference/hard)
- r61123f361a (reading/tone/hard)
- ra6151929f6 (reading/main-idea/easy)
- wd64e71a55f (writing/transitions/medium)
- mec9a4e8c9d (math/probability/medium)
- mc0e70949af (math/functions/medium)
- mf6d3517c15 (math/line-graphs/easy)
- r7278aeba84 (reading/inference/hard)
- w229b8b67c5 (writing/grammar/hard)
- m4ee255a3b9 (math/scatterplots/hard)
- mc81e399ca6 (math/arithmetic/hard)
- r2fdf5c03b9 (reading/evidence-text/medium)
- r58214a01b0 (reading/tone/hard)
- w38c99ded08 (writing/structure/easy)
- r3004dd88fe (reading/tone/easy)
- r799755a022 (reading/evidence-data/hard)

## Earlier queue: 2026-10-07 full audit (superseded)

The 2026-10-07 queue (15 failed, 187 flagged) is kept below for the record. 131 of its 202 item ids are no longer in the bank (retired by the regeneration); 71 remain. The 9 spot-check items it asked a human to review have no recorded result yet; 7 of them are still in the bank.


Source: full content audit of 2026-10-07 (report: reports/content/2026-10-07-full-audit.md). Sample seed 20261007. Every flagged or failed sampled item is listed with its reason. Template faults affect many more items than the sample; their whole-bank id lists are in reports/content/2026-10-07-template-counts.json and reports/content/2026-10-07-bank-checks.json (see the report for counts).

Severity: critical = wrong key, two or more defensible answers, or no correct answer; major = a fault a student or parent would notice, or a wrong difficulty tag by two or more steps; minor = polish.

### Failed (critical): 15 items

| id | section/topic/tag | reason | suggested fix |
|---|---|---|---|
| m7aaa16cd1c | math/linear-equations/(none) | Both (0, −1) and (1, 2) lie on y = 3x − 1: two correct answers. | Replace (1, 2) with a point off the line, e.g. (1, 3). |
| r2b18ef87e8 | reading/main-idea/easy | [SHAPE-C-MODERN-DISTRACTOR] Distractor 'X is a completely modern invention' is arguably true when the passage dates X to the 19th or early 20th century, and the keyed main idea generalizes from one custom to 'many long-running customs'. | Retire or rewrite Shape C; at least restrict eras to pre-modern and key a claim about the custom itself. |
| r34b2239056 | reading/vocabulary/hard | [SHAPE-A-NEAR-SYN] A distractor definition is a near-paraphrase of the keyed definition (diffusion pattern / adoption curve, ripple / spillover, slow burn / quiet revolution). | Never draw these pairs together as key and distractor. |
| r56635706cf | reading/main-idea/easy | [SHAPE-C-MODERN-DISTRACTOR] Distractor 'X is a completely modern invention' is arguably true when the passage dates X to the 19th or early 20th century, and the keyed main idea generalizes from one custom to 'many long-running customs'. | Retire or rewrite Shape C; at least restrict eras to pre-modern and key a claim about the custom itself. |
| r61232ee417 | reading/main-idea/easy | [SHAPE-C-MODERN-DISTRACTOR] Distractor 'X is a completely modern invention' is arguably true when the passage dates X to the 19th or early 20th century, and the keyed main idea generalizes from one custom to 'many long-running customs'. | Retire or rewrite Shape C; at least restrict eras to pre-modern and key a claim about the custom itself. |
| rab70cd7213 | reading/vocabulary/medium | [SHAPE-A-NEAR-SYN] A distractor definition is a near-paraphrase of the keyed definition (diffusion pattern / adoption curve, ripple / spillover, slow burn / quiet revolution). | Never draw these pairs together as key and distractor. |
| w236e735284 | writing/style/medium | [CONCISE-KEY-UNGRAMMATICAL] Nominalization template keys an ungrammatical sentence ('Carla analyzed the map needed revisions'), so no choice is correct. | Drop 'analyzed' and 'recommended' or give them a grammatical frame ('recommended revising the map'). |
| w3174cbfcee | writing/word-choice/medium | [WC-NEG-FRAME] Negative word-choice template pairs a frame with an unrelated word set; the keyed word does not fit the sentence (e.g. a lecture so 'belligerent' that students grew drowsy) and sometimes a distractor fits better. | Bind each negative word list to the frames it fits; regenerate. |
| w37ebbbe0d8 | writing/word-choice/(none) | Key 'methodologically fragile' makes the sentence redundant ('The study's methodology was methodologically fragile'); 'somewhat flimsy' is a defensible formal choice. | Key a word without the root repetition, e.g. 'unsound'. |
| w5bb3a34ae7 | writing/grammar/(none) | 'Everyone should bring ___ own lunch': 'his or her' (key) and 'their' are both accepted Standard English today; the explanation admits it. Hint is a subject-verb hint. | Rewrite with a clearly singular antecedent (e.g. 'Each boy ... his') or drop the item. |
| w5bc584d178 | writing/word-choice/medium | [WC-NEG-FRAME] Negative word-choice template pairs a frame with an unrelated word set; the keyed word does not fit the sentence (e.g. a lecture so 'belligerent' that students grew drowsy) and sometimes a distractor fits better. | Bind each negative word list to the frames it fits; regenerate. |
| w9bbe6a5534 | writing/word-choice/medium | [WC-NEG-FRAME] Negative word-choice template pairs a frame with an unrelated word set; the keyed word does not fit the sentence (e.g. a lecture so 'belligerent' that students grew drowsy) and sometimes a distractor fits better. | Bind each negative word list to the frames it fits; regenerate. |
| wabdd22777c | writing/grammar/(none) | Keyed 'are' is wrong; the explanation itself says 'Are' is the incorrect fit. 'is', 'has' and 'was' are all grammatical, so three choices are correct. | Key a single correct form and make the others plural/ungrammatical (e.g. 'has' vs 'have', 'are', 'were'). |
| wd5d5ce92fd | writing/word-choice/medium | [WC-NEG-FRAME] Negative word-choice template pairs a frame with an unrelated word set; the keyed word does not fit the sentence (e.g. a lecture so 'belligerent' that students grew drowsy) and sometimes a distractor fits better. | Bind each negative word list to the frames it fits; regenerate. |
| wf95e6acfd0 | writing/style/medium | [CONCISE-KEY-UNGRAMMATICAL] Nominalization template keys an ungrammatical sentence ('Carla analyzed the map needed revisions'), so no choice is correct. | Drop 'analyzed' and 'recommended' or give them a grammatical frame ('recommended revising the map'). |

### Flagged (major): 187 items

| id | section/topic/tag | reason | suggested fix |
|---|---|---|---|
| m085275d563 | math/numbers/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m0cec790062 | math/percentages/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m1076bcdfc2 | math/exponents/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m1c3ba77bee | math/statistics/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m21de187a5b | math/geometry/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m358a5ad0a6 | math/statistics/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m37feaf2b5b | math/ratios/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m3b4badb25e | math/exponents/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m3b4bff0794 | math/algebra/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m3b703dce67 | math/functions/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m4096a83ddc | math/geometry/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m41cf0bc1e5 | math/functions/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m4490c3cfef | math/systems/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m4783473a20 | math/arithmetic/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m4b09f583bb | math/algebra/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m4c341555ea | math/geometry/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m4e18eca8d5 | math/algebra/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m5625536590 | math/arithmetic/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m73282b81b8 | math/geometry/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| m78dc1942fe | math/percentages/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m7d557b61b1 | math/ratios/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m8873220701 | math/linear-equations/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m8f6d05ffd5 | math/systems/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m921d1674b2 | math/systems/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| m9bca808cf4 | math/exponents/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| ma31b3e81f0 | math/quadratics/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| madaf20d555 | math/exponents/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| madf5ea4a56 | math/probability/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| mb187d606c7 | math/probability/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| mb2d18802a7 | math/ratios/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| mb9b408a6f6 | math/quadratics/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| mbd47ef121c | math/quadratics/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| mc3371d19a7 | math/quadratics/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| mcd2a69aba9 | math/functions/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| mcd6b3acdf7 | math/percentages/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| md544aaf522 | math/probability/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| md5d84527e4 | math/algebra/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| me6b8c33c9f | math/statistics/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| me8ea238ba2 | math/linear-equations/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| mea22e19d0f | math/statistics/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| meaafe602a2 | math/geometry/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| med12b8db9c | math/linear-equations/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| mefa29fc08e | math/functions/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| mf4be753bdb | math/numbers/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| mfab9fe20de | math/exponents/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| mff464af28a | math/percentages/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| r009c82fec8 | reading/vocabulary/medium | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. [SHAPE-A-TERM-CONTRADICTS] The term the passage names ('market correction', 'long tail') does not describe the growth story it tells, so the passage is incoherent. | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Choose the term from the events, not at random. |
| r026a649064 | reading/purpose/medium | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. | Vary the targeted sentence and the function choices, or retire the item type. |
| r05ae9b75de | reading/vocabulary/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. | Use fictional customs and words, or retire Shape C. |
| r08fd5140ca | reading/purpose/hard | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Vary the targeted sentence and the function choices, or retire the item type. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| r0ee2d131de | reading/detail/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| r0fdd8a6362 | reading/detail/hard | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. Tagged hard but reviewer toughness is 1 of 5. | Use fictional customs and words, or retire Shape C. Re-tag from toughness (or from IRT once live data exist). |
| r1344261599 | reading/vocabulary/hard | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. Tagged hard but reviewer toughness is 1 of 5. | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Re-tag from toughness (or from IRT once live data exist). |
| r153aa2d32f | reading/purpose/hard | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. Tagged hard but reviewer toughness is 1 of 5. | Vary the targeted sentence and the function choices, or retire the item type. Re-tag from toughness (or from IRT once live data exist). |
| r17b660ef59 | reading/inference/hard | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Write inferences tied to the specific details of each passage. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| r1909a6723a | reading/inference/hard | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Write inferences tied to the specific details of each passage. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| r1a9fcc84ad | reading/purpose/hard | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. Tagged hard but reviewer toughness is 1 of 5. | Vary the targeted sentence and the function choices, or retire the item type. Re-tag from toughness (or from IRT once live data exist). |
| r221a10adeb | reading/vocabulary/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. | Use fictional customs and words, or retire Shape C. |
| r23bcb39d05 | reading/evidence-text/easy | [ET-RESTATE] Support/weaken key restates the hypothesis word for word (or its exact reverse); toughness 1 at any tag. | Make findings test the hypothesis indirectly, with distractors that share one variable. |
| r24e4e7a610 | reading/main-idea/hard | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| r2683656153 | reading/vocabulary/hard | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. Tagged hard but reviewer toughness is 1 of 5. | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Re-tag from toughness (or from IRT once live data exist). |
| r2927e79c0b | reading/evidence-text/hard | [ET-RESTATE] Support/weaken key restates the hypothesis word for word (or its exact reverse); toughness 1 at any tag. Tagged hard but reviewer toughness is 1 of 5. | Make findings test the hypothesis indirectly, with distractors that share one variable. Re-tag from toughness (or from IRT once live data exist). |
| r351e0ef6eb | reading/main-idea/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. [SHAPE-C-MAIN-IDEA] Keyed main idea generalizes from one custom to 'many long-running customs'; the passage only discusses one. | Use fictional customs and words, or retire Shape C. Key a statement about the custom in the passage. |
| r35bee17db7 | reading/main-idea/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. [SHAPE-C-MAIN-IDEA] Keyed main idea generalizes from one custom to 'many long-running customs'; the passage only discusses one. | Use fictional customs and words, or retire Shape C. Key a statement about the custom in the passage. |
| r361f0e225d | reading/main-idea/medium | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. [SHAPE-A-TERM-CONTRADICTS] The term the passage names ('market correction', 'long tail') does not describe the growth story it tells, so the passage is incoherent. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. Choose the term from the events, not at random. |
| r369dd556ad | reading/evidence-text/hard | [ET-RESTATE] Support/weaken key restates the hypothesis word for word (or its exact reverse); toughness 1 at any tag. Tagged hard but reviewer toughness is 1 of 5. | Make findings test the hypothesis indirectly, with distractors that share one variable. Re-tag from toughness (or from IRT once live data exist). |
| r3771ab250d | reading/evidence-text/easy | [ET-RESTATE] Support/weaken key restates the hypothesis word for word (or its exact reverse); toughness 1 at any tag. | Make findings test the hypothesis indirectly, with distractors that share one variable. |
| r39eedb3189 | reading/vocabulary/medium | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. [SHAPE-A-TERM-CONTRADICTS] The term the passage names ('market correction', 'long tail') does not describe the growth story it tells, so the passage is incoherent. | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Choose the term from the events, not at random. |
| r3a7605f901 | reading/purpose/easy | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. | Vary the targeted sentence and the function choices, or retire the item type. |
| r3a76086be7 | reading/vocabulary/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. | Use fictional customs and words, or retire Shape C. |
| r3ddff5f2c8 | reading/vocabulary/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. | Use fictional customs and words, or retire Shape C. |
| r4315a1a790 | reading/detail/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. | Use fictional customs and words, or retire Shape C. |
| r457d499186 | reading/purpose/medium | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. | Vary the targeted sentence and the function choices, or retire the item type. |
| r49416dc3f2 | reading/inference/medium | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. | Write inferences tied to the specific details of each passage. |
| r4f5d6bcd6a | reading/purpose/easy | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. | Vary the targeted sentence and the function choices, or retire the item type. |
| r515ef52cf4 | reading/main-idea/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. [SHAPE-C-MAIN-IDEA] Keyed main idea generalizes from one custom to 'many long-running customs'; the passage only discusses one. | Use fictional customs and words, or retire Shape C. Key a statement about the custom in the passage. |
| r51d155a747 | reading/vocabulary/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. | Use fictional customs and words, or retire Shape C. |
| r562054f845 | reading/detail/hard | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. Tagged hard but reviewer toughness is 1 of 5. | Use fictional customs and words, or retire Shape C. Re-tag from toughness (or from IRT once live data exist). |
| r56f99caa50 | reading/vocabulary/medium | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| r57ca547f31 | reading/main-idea/medium | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. |
| r5a8be1c0a1 | reading/vocabulary/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. | Use fictional customs and words, or retire Shape C. |
| r5d2f70aed0 | reading/vocabulary/medium | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. | Do not define the term in the passage, or ask about a word whose meaning must be inferred. |
| r6016844c7f | reading/vocabulary/hard | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. Tagged hard but reviewer toughness is 1 of 5. | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Re-tag from toughness (or from IRT once live data exist). |
| r638788fe5b | reading/purpose/hard | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. [SHAPE-A-TERM-CONTRADICTS] The term the passage names ('market correction', 'long tail') does not describe the growth story it tells, so the passage is incoherent. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Vary the targeted sentence and the function choices, or retire the item type. Choose the term from the events, not at random. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| r69c2f985d5 | reading/inference/medium | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. | Write inferences tied to the specific details of each passage. |
| r6a8fcfd83f | reading/evidence-text/hard | [ET-RESTATE] Support/weaken key restates the hypothesis word for word (or its exact reverse); toughness 1 at any tag. Tagged hard but reviewer toughness is 1 of 5. | Make findings test the hypothesis indirectly, with distractors that share one variable. Re-tag from toughness (or from IRT once live data exist). |
| r6d44a18bf3 | reading/vocabulary/medium | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. | Do not define the term in the passage, or ask about a word whose meaning must be inferred. |
| r6d896bd67c | reading/cross-text/hard | [XT-ELSEWHERE] Cross-text 'qualify' passage limits a cause to a time ('during the first half of each year', 'on weekdays') and then says 'elsewhere' / 'anywhere else'. 'large dark spots ... explains the dimming during the first half of each year, but elsewhere ...': agreement error and a time scope with 'elsewhere'. | Use 'at other times' for time scopes. See XT-ELSEWHERE / XT-AGREEMENT. |
| r70b6ff4d42 | reading/main-idea/medium | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| r710d37b5ec | reading/main-idea/medium | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. [SHAPE-A-TERM-CONTRADICTS] The term the passage names ('market correction', 'long tail') does not describe the growth story it tells, so the passage is incoherent. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. Choose the term from the events, not at random. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| r74f5a9588d | reading/vocabulary/hard | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. Tagged hard but reviewer toughness is 1 of 5. | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Re-tag from toughness (or from IRT once live data exist). |
| r754e1cad84 | reading/vocabulary/hard | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. Tagged hard but reviewer toughness is 1 of 5. | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Re-tag from toughness (or from IRT once live data exist). |
| r76335bfd09 | reading/purpose/medium | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). [SHAPE-A-SIGN-LANGUAGE] Calls sign language 'a minor hobby' whose 'costs fell as scale increased': inappropriate for Deaf and hard-of-hearing students. | Vary the targeted sentence and the function choices, or retire the item type. Use fictional subjects, or restrict each subject to states and events that are true of it. Remove sign language from the Shape A subject list. |
| r79341bea85 | reading/cross-text/medium | [XT-ELSEWHERE] Cross-text 'qualify' passage limits a cause to a time ('during the first half of each year', 'on weekdays') and then says 'elsewhere' / 'anywhere else'. | Use 'at other times' for time scopes. |
| r79f7e576dc | reading/inference/medium | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Write inferences tied to the specific details of each passage. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| r7ad3d83c89 | reading/main-idea/hard | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| r7f9220a63c | reading/vocabulary/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. [SHAPE-C-SELF-CONTRADICT] The vocabulary slot makes the passage contradict itself ('the reasoning behind it slowly became apparent', 'the original purpose had turned enduring', then 'few could explain why'). | Use fictional customs and words, or retire Shape C. Only slot words meaning faded or unclear (obscure, elusive, nebulous, tenuous). |
| r825af9585b | reading/main-idea/medium | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. |
| r8288a0ae17 | reading/main-idea/hard | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. [SHAPE-A-TERM-CONTRADICTS] The term the passage names ('market correction', 'long tail') does not describe the growth story it tells, so the passage is incoherent. Tagged hard but reviewer toughness is 1 of 5. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. Choose the term from the events, not at random. Re-tag from toughness (or from IRT once live data exist). |
| r8ac553da37 | reading/purpose/medium | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Vary the targeted sentence and the function choices, or retire the item type. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| r8d31b37439 | reading/purpose/easy | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Vary the targeted sentence and the function choices, or retire the item type. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| r8e20555053 | reading/main-idea/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. [SHAPE-C-SELF-CONTRADICT] The vocabulary slot makes the passage contradict itself ('the reasoning behind it slowly became apparent', 'the original purpose had turned enduring', then 'few could explain why'). [SHAPE-C-MAIN-IDEA] Keyed main idea generalizes from one custom to 'many long-running customs'; the passage only discusses one. | Use fictional customs and words, or retire Shape C. Only slot words meaning faded or unclear (obscure, elusive, nebulous, tenuous). Key a statement about the custom in the passage. |
| r90fe449683 | reading/evidence-text/medium | [ET-RESTATE] Support/weaken key restates the hypothesis word for word (or its exact reverse); toughness 1 at any tag. | Make findings test the hypothesis indirectly, with distractors that share one variable. |
| r92e4e7f069 | reading/vocabulary/medium | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| r94788b7527 | reading/detail/hard | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. Tagged hard but reviewer toughness is 1 of 5. | Use fictional customs and words, or retire Shape C. Re-tag from toughness (or from IRT once live data exist). |
| r94bcaa1048 | reading/main-idea/medium | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. |
| r9573844863 | reading/main-idea/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. [SHAPE-C-MAIN-IDEA] Keyed main idea generalizes from one custom to 'many long-running customs'; the passage only discusses one. | Use fictional customs and words, or retire Shape C. Key a statement about the custom in the passage. |
| r961c0b2b6f | reading/evidence-text/hard | [ET-RESTATE] Support/weaken key restates the hypothesis word for word (or its exact reverse); toughness 1 at any tag. Tagged hard but reviewer toughness is 1 of 5. | Make findings test the hypothesis indirectly, with distractors that share one variable. Re-tag from toughness (or from IRT once live data exist). |
| r9ac71820e9 | reading/evidence-text/easy | [ET-RESTATE] Support/weaken key restates the hypothesis word for word (or its exact reverse); toughness 1 at any tag. | Make findings test the hypothesis indirectly, with distractors that share one variable. |
| ra0fd624cd9 | reading/inference/hard | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Write inferences tied to the specific details of each passage. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| ra3a5eba817 | reading/cross-text/easy | [XT-ELSEWHERE] Cross-text 'qualify' passage limits a cause to a time ('during the first half of each year', 'on weekdays') and then says 'elsewhere' / 'anywhere else'. | Use 'at other times' for time scopes. |
| ra50ae9ede1 | reading/purpose/hard | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. Tagged hard but reviewer toughness is 1 of 5. | Vary the targeted sentence and the function choices, or retire the item type. Re-tag from toughness (or from IRT once live data exist). |
| ra53d7b1757 | reading/evidence-data/hard | [QE-CATCHING-UP] 'Catching up' claim where the catching-up side got worse; the gap closed only because the leader declined. | Generate catching-up data where the trailing entity improves. |
| ra5aab21200 | reading/purpose/hard | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. Tagged hard but reviewer toughness is 1 of 5. | Vary the targeted sentence and the function choices, or retire the item type. Re-tag from toughness (or from IRT once live data exist). |
| ra609ecac22 | reading/inference/medium | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Write inferences tied to the specific details of each passage. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| raa528f9c57 | reading/inference/hard | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. Tagged hard but reviewer toughness is 1 of 5. | Write inferences tied to the specific details of each passage. Re-tag from toughness (or from IRT once live data exist). |
| rab08a34c11 | reading/vocabulary/hard | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| rab3c8f5e4c | reading/main-idea/hard | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. Tagged hard but reviewer toughness is 1 of 5. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. Re-tag from toughness (or from IRT once live data exist). |
| rb016836022 | reading/evidence-text/medium | [ET-RESTATE] Support/weaken key restates the hypothesis word for word (or its exact reverse); toughness 1 at any tag. | Make findings test the hypothesis indirectly, with distractors that share one variable. |
| rb78b064b83 | reading/main-idea/hard | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. Tagged hard but reviewer toughness is 1 of 5. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. Re-tag from toughness (or from IRT once live data exist). |
| rb7cb311126 | reading/detail/medium | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. | Use fictional customs and words, or retire Shape C. |
| rb907df9d74 | reading/main-idea/medium | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. |
| rbc02fd0fb8 | reading/inference/hard | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. Tagged hard but reviewer toughness is 1 of 5. | Write inferences tied to the specific details of each passage. Re-tag from toughness (or from IRT once live data exist). |
| rc2501c5338 | reading/purpose/medium | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. | Vary the targeted sentence and the function choices, or retire the item type. |
| rc280e9e19f | reading/detail/hard | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. [SHAPE-C-SELF-CONTRADICT] The vocabulary slot makes the passage contradict itself ('the reasoning behind it slowly became apparent', 'the original purpose had turned enduring', then 'few could explain why'). Tagged hard but reviewer toughness is 1 of 5. | Use fictional customs and words, or retire Shape C. Only slot words meaning faded or unclear (obscure, elusive, nebulous, tenuous). Re-tag from toughness (or from IRT once live data exist). |
| rc90ea6785d | reading/vocabulary/easy | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. | Use fictional customs and words, or retire Shape C. |
| rcaf676b46c | reading/purpose/medium | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. | Vary the targeted sentence and the function choices, or retire the item type. |
| rcb7c5cbd8c | reading/main-idea/hard | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. Tagged hard but reviewer toughness is 1 of 5. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. Re-tag from toughness (or from IRT once live data exist). |
| rcba9eb42d5 | reading/evidence-text/easy | [ET-RESTATE] Support/weaken key restates the hypothesis word for word (or its exact reverse); toughness 1 at any tag. | Make findings test the hypothesis indirectly, with distractors that share one variable. |
| rcbb09f1ad9 | reading/cross-text/medium | [XT-AGREE-CASE] In 'would most likely agree that' items the key is the only choice that starts in lowercase (it continues the stem); the distractors are capitalized full sentences: a giveaway. Key is the only lowercase choice. | Format all four choices the same way. See XT-AGREE-CASE. |
| rcbeaf5600d | reading/purpose/medium | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. | Vary the targeted sentence and the function choices, or retire the item type. |
| rcce66d9b55 | reading/purpose/easy | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. | Vary the targeted sentence and the function choices, or retire the item type. |
| rcf8b10dd1e | reading/inference/hard | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Write inferences tied to the specific details of each passage. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| rd035f731de | reading/main-idea/hard | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. Tagged hard but reviewer toughness is 1 of 5. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. Re-tag from toughness (or from IRT once live data exist). |
| rd049bf51db | reading/purpose/hard | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. Tagged hard but reviewer toughness is 1 of 5. | Vary the targeted sentence and the function choices, or retire the item type. Re-tag from toughness (or from IRT once live data exist). |
| rd1d326ab4f | reading/purpose/easy | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. [SHAPE-A-TERM-CONTRADICTS] The term the passage names ('market correction', 'long tail') does not describe the growth story it tells, so the passage is incoherent. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Vary the targeted sentence and the function choices, or retire the item type. Choose the term from the events, not at random. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| rde41e5890a | reading/inference/easy | [SHAPE-B-LAUGH] Key says the character 'is able to laugh at the situation' but the passage has no laughing or joking. | Pick the inference from the sentences actually drawn, or only use closings that support it. |
| re32a31f16a | reading/detail/hard | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. Tagged hard but reviewer toughness is 1 of 5. | Use fictional customs and words, or retire Shape C. Re-tag from toughness (or from IRT once live data exist). |
| re3c8b3ac49 | reading/purpose/easy | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. | Vary the targeted sentence and the function choices, or retire the item type. |
| re656f3e75c | reading/main-idea/medium | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. |
| reb6f8d8965 | reading/inference/medium | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Write inferences tied to the specific details of each passage. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| rf0bcdb0ee4 | reading/vocabulary/hard | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| rf34552fef9 | reading/inference/hard | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Write inferences tied to the specific details of each passage. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| rf36fbf411e | reading/inference/medium | [SHAPE-A-INFERENCE] Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Write inferences tied to the specific details of each passage. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| rf7ab119414 | reading/main-idea/hard | [SHAPE-A-MAIN-IDEA] Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). Tagged hard but reviewer toughness is 1 of 5. | Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors. Use fictional subjects, or restrict each subject to states and events that are true of it. Re-tag from toughness (or from IRT once live data exist). |
| rfa8170ee47 | reading/detail/hard | [SHAPE-C-FALSE-HISTORY] Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts. Tagged hard but reviewer toughness is 1 of 5. | Use fictional customs and words, or retire Shape C. Re-tag from toughness (or from IRT once live data exist). |
| rfa98ac5da5 | reading/purpose/easy | [SHAPE-A-PURPOSE] Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition. [SHAPE-A-TERM-CONTRADICTS] The term the passage names ('market correction', 'long tail') does not describe the growth story it tells, so the passage is incoherent. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Vary the targeted sentence and the function choices, or retire the item type. Choose the term from the events, not at random. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| rfe87d28f79 | reading/vocabulary/medium | [SHAPE-A-VOCAB-VERBATIM] The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag. [SHAPE-A-TERM-CONTRADICTS] The term the passage names ('market correction', 'long tail') does not describe the growth story it tells, so the passage is incoherent. [SHAPE-A-SUBJECT] Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it'). | Do not define the term in the passage, or ask about a word whose meaning must be inferred. Choose the term from the events, not at random. Use fictional subjects, or restrict each subject to states and events that are true of it. |
| w0a238bb827 | writing/grammar/medium | [W-SHELF] Subject-verb template puts people on a shelf ('The memo, along with the coaches, is on the shelf'). | Use a predicate that fits both nouns, or inanimate 'other' nouns. |
| w0a878f2d01 | writing/structure/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| w0be55b8ad1 | writing/structure/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| w11637e5c53 | writing/structure/hard | [W-PARALLEL-HINT] The hint for parallel-structure items is the geometry hint about a line crossing parallel lines (hint-code collision 'parallel'). | Give writing parallelism its own hint code. |
| w1181d7cae7 | writing/grammar/medium | [W-SHELF] Subject-verb template puts people on a shelf ('The memo, along with the coaches, is on the shelf'). | Use a predicate that fits both nouns, or inanimate 'other' nouns. |
| w15dd44cdc9 | writing/grammar/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| w1ecd22d647 | writing/style/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| w24cd581f87 | writing/word-choice/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| w2a2d112991 | writing/word-choice/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| w2d48cc7622 | writing/grammar/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| w31373b1947 | writing/structure/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| w33163a8dcb | writing/transitions/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| w38322bba2d | writing/punctuation/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| w39f4abd2eb | writing/structure/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| w3fbbe4321a | writing/style/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| w469b1930d2 | writing/style/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. Choices are sentence fragments that drop 'the outdoor event until next weekend', and the key changes 'unfavorable' to 'bad', so it does change the meaning the stem says to keep. | Tag it. Give complete-sentence choices that keep all content. |
| w51fb7323de | writing/style/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| w5327d9f6d5 | writing/punctuation/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| w632b073179 | writing/word-choice/hard | [W-UNANIMOUS] 'based on unanimous criteria' is not meaningful (criteria cannot be unanimous). Tagged hard but reviewer toughness is 1 of 5. | Pair 'unanimous' with 'decision' or 'vote'. Re-tag from toughness (or from IRT once live data exist). |
| w6b63b6d8f6 | writing/structure/medium | [W-CONTRAST-CONCESSION] Keys 'In contrast' / 'On the other hand' for a concession ('studied for hours. ___, she still felt unprepared'); the logical word ('Nevertheless') is not offered. 'In contrast' keyed for a concession; no 'Nevertheless'. | Use concession words for concession frames; reserve 'In contrast' for two-subject comparisons. See W-CONTRAST-CONCESSION. |
| w758ee2e820 | writing/style/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| w7c5fb8841e | writing/structure/hard | [W-PARALLEL-HINT] The hint for parallel-structure items is the geometry hint about a line crossing parallel lines (hint-code collision 'parallel'). | Give writing parallelism its own hint code. |
| w98a3f01792 | writing/word-choice/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| w9ad9c32dd4 | writing/grammar/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| w9cf47284a3 | writing/word-choice/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| wa02544d3d6 | writing/transitions/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| wad65d6ccec | writing/style/medium | [W-WROTE] Passive-to-active template has people 'write' a costume, sketch, prototype or photograph. 'Kai wrote the costume'. | Pair each noun with its own verb (designed, drew, built, took). See W-WROTE. |
| wcc6e51f0e3 | writing/grammar/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| wd0ff26351c | writing/punctuation/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| wdd94d3b35f | writing/word-choice/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| wea00da8483 | writing/grammar/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| weae0c523bb | writing/style/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| webd146ea08 | writing/punctuation/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| wec386ad05f | writing/style/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| wedce9ba55d | writing/grammar/medium | [W-SHELF] Subject-verb template puts people on a shelf ('The memo, along with the coaches, is on the shelf'). | Use a predicate that fits both nouns, or inanimate 'other' nouns. |
| wf02bc74617 | writing/style/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |
| wf5c3129a47 | writing/word-choice/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| wf5cfc441a0 | writing/punctuation/hard | Tagged hard but reviewer toughness is 1 of 5. | Re-tag from toughness (or from IRT once live data exist). |
| wfeba3a95da | writing/grammar/(none) | [NO-DIFFICULTY] No difficulty tag, so the adaptive level logic cannot place the item. | Tag it. |

### Human spot check of passed items (2%)

9 of 418 passed items, drawn with seed 20261007 (mulberry32 shuffle of the passed ids in sample order). A human should review each one in full; any fault found counts as a reviewer miss.

- md512c401ea (math/geo-figures/easy)
- me675c7d1a1 (math/arithmetic/easy)
- m4c89515788 (math/geometry/easy)
- mc7cb583953 (math/ratios/medium)
- w75e3cf97db (writing/punctuation/easy)
- me76800777d (math/scatterplots/medium)
- mefcfccb05a (math/scatterplots/easy)
- mad5c6f2da2 (math/arithmetic/easy)
- w8cde8747d7 (writing/punctuation/hard)

## GRE batch 1 (gre-v, gre-q), audit 2026-11-13

Source: reports/content/2026-11-13-gre-batch1-audit.md

| Item | Bank/topic/level | Reason | Fix |
|---|---|---|---|
| gre-q:ccuo8xu3t8 | gre-q/algebra.word-problems/medium | [MAJOR, blocking] Hint still says "write the adult tickets as $50$ minus it" (rev-1 numbers); stem now sells 48. Following it gives c = 38, a shipped distractor. | Hint: "$48$ minus it"; rev 3, explanation-only fix. |
| gre-v:f42gxnnvud | gre-v/rc.application/hard | [minor] Explanation names choices by letter ("A:", "B:", "C is wrong"). | Refer to statements by content. |
| gre-v:0p35h5vop2, gre-v:mdqeksmktl | gre-v/rc | [minor] Hint quotes the answer's location. | Hint names the skill, not the line. |
| gre-q:drj8mii06c, tzu939v8ci, ynlhvk2b5z, kudc81pgof | gre-q/arithmetic.percent | [minor] DI set should be primary gre-q.data-analysis.data-displays. | Retag; move set to data-analysis.jsonl. |

### Human spot check of passed items (2%)

3 of 124 passed keyed items, seed 20261113 (mulberry32 shuffle of passed ids in file order): gre-q:nug5rtm1ww, gre-q:0g2kdzknlx, gre-q:h6tq35xw10.

## 2026-11-13 platform banks bio + csat, batch 1 (after fix round 1)

Source: reports/content/2026-11-13-bio-csat-batch1-audit.md (census of 125 items; scorecards in reports/content/2026-11-13-bio-csat-batch1-audit.scorecards.jsonl). bio FAIL, csat PASS.

### Failed (critical): 0 items

### Flagged (major): 13 bio items

| Item | Reason |
| --- | --- |
| bio:xzrp3xan7n, bio:5wzucjhptx, bio:ysmh3gc3p5, bio:187yzlwd1c, bio:ewjr9la0de, bio:63jt2u1174, bio:vq6crbxnwz, bio:x2q16oxk1h, bio:ixrkvgeh6z | T1: match-list key is one swap from every distractor, so the option agreeing most with the others is the key (answerable with no knowledge). |
| bio:p7mosptuex | T2: statements in 3+ options are exactly the key's statements. |
| bio:2gihoqsoan | T2 as above, and the hint names the two false statements. |
| bio:5js714xwbw | Hint "Two statements reverse what NCERT says" gives the count, i.e. the key. |
| bio:alz80emcun | Two distractors contradict the stem's own premise; effectively a two-option item. |

### Human spot check (2% of passed, seed 20261113): 3 items

bio:tnib4qb6hj, csat:kp9tmaq0gl, bio:dfpxx39cel

## 2026-11-13 platform bank chem, batch 1 (after fix round 1)

Source: reports/content/2026-11-13-chem-batch1-audit.md (census of 63 items; scorecards in reports/content/2026-11-13-chem-batch1-audit.scorecards.jsonl). chem FAIL (0 critical, 9 major).

### Failed (critical): 0 items

### Flagged (major): 9 items

| Item | Reason | Fix |
| --- | --- | --- |
| chem:72hku9aa2f, chem:pjginrea2a, chem:nubvj07w5d | M1: the match-list key is the per-position majority option (every distractor is 1-2 changes from the key), so it can be answered without chemistry. | Rewrite the distractors so they share wrong pairs with each other; say whether List II entries can repeat; set resetProgress. |
| chem:u2nvf7dfwb, chem:zrsc2677mb, chem:x3qf9htw04, chem:y3skn2xyga, chem:9q98cc1xx3 | M2: the generator fixes the key's rank among the ascending options. Over 1000 seeds, atoms-in-mass and molarity never put the key in the bottom two, and mixing puts it in the bottom two in 951 of 955 valid seeds. | Make the mole-concept.js pools straddle the key and choose the target rank uniformly; regenerate the items. |
| chem:vkn0637y2g | M3: tagged jee-adv medium-hard t4, but O2 consumed = 0.66 + 0.27 - 0.45 in one step. | Retag to jee-main t2-3, or rework it so the formula is needed. |

### Minor

chem:enp83ep64k and chem:jl80dfybvf: limiting-reagent key is never the largest option. chem:k89ahd0bc5: "central atom" in a stem with a diatomic NO option. One step too high on level: utl3p63srx, swps1plrna, tgcx0r9km0, pglwdo8mjk, 7yex82hib2.

### Human spot check of passed items (2%)

2 of 54 passed items, seed 20261113 (mulberry32 shuffle of the sorted passed ids): chem:vm3b735s53, chem:hqmshwo9rx.

## 2026-11-13 platform bank phy, batch 1 (after fix rounds 1 and 2)

Source: reports/content/2026-11-13-phy-batch1-audit.md (census of 72 records, 71 keyed items plus the truck set stimulus; scorecards in reports/content/2026-11-13-phy-batch1-audit.scorecards.jsonl). phy FAIL (0 critical, 5 major, all from generator key-rank template faults).

### Failed (critical): 0 items

### Flagged (major): 5 items

| Item | Reason | Fix |
| --- | --- | --- |
| phy:3wd2tlueij | kin-relvel/river-drift: the key is the 2nd-smallest option in 300 of 300 seeds; "0 m" is always the smallest. | Rebuild the pool so the key's rank is uniform (add distractors above and below, or pick the target rank first); regenerate. |
| phy:e3bh1wqqlb | lom-dynamics/atwood (acceleration variant): the key is the 2nd-smallest option in 133 of 133 draws; only the halved value sits below it. | Add below-key slips (e.g. m2-only, g/2-type) and choose the rank uniformly; regenerate. |
| phy:prvs26ywan | kin-projectile/flight (height variant): the key is the smallest in 72 of 99 draws and never 3rd or 4th. | Add below-key slips (e.g. H/2, u^2 sin^2/4g) and balance the rank per variant; regenerate. |
| phy:2hcxgymj7z | kin-projectile/flight (range variant): the key is never in the bottom two (C 72, D 32 of 104). | Add above-key slips (e.g. 2u^2 sin/g, 4u^2 sc/g) and balance the rank per variant; regenerate. |
| phy:vx7sboby3a | kin-relvel/rain (speed variant): the key is never in the bottom two (C 109, D 37 of 146). | Add above-key slips (e.g. VR+VP+..., sqrt(2)x) and balance; regenerate. |

### Minor

Key-rank skew, not blocking: phy:byx8gblnyc (flight time never smallest), phy:y6bq6vf836 (atwood tension never smallest), phy:ji1190x67m (lift key only 2nd or 4th), phy:xd9f1w3re3 (rain angle key always "east"). Level one step off: phy:e799zsbk7v (jee-main medium-hard -> medium), phy:fc19m0xndn (label medium -> easy at t2), phy:1r6n1303r0 (jee-main hard -> medium-hard). Wording: phy:49odbdm9m4 (why text for the "both true" option). Display: phy:c3vwk73dv8 degree options ship unsorted.

### Human spot check of passed items (2%)

2 of 67 passed records, seed 20261113 (mulberry32 shuffle of the sorted passed ids): phy:l9j4dw0eva, phy:q9978iqf5n.

## 2026-11-13 platform bank math-in, batch 1 (after fix round 1)

Source: reports/content/2026-11-13-math-in-batch1-audit.md (census of all 76 keyed live items; scorecards in reports/content/2026-11-13-math-in-batch1-audit.scorecards.jsonl). Verdict FAIL: 0 critical, 14 major, 5 minor. All keys correct.

### Flagged (major): 14 items

- Generator answer cues (template faults; key found without maths, seeds 1-300 sweep):
  - lim-factor (key = option whose double is also an option; never the largest): xb9rputx80, s66156gjd5, 18fp56702a
  - lim-sqrt-diff (same rule; never the largest): agnuwcyy6o, lgz9okmzb0, y2q6sjqebj
  - quad-sum-squares (key only rank A or C; 300/300 no-math rule): bvvy08kk6g, 03pq6mmmeu, gr3fwkel6p
  - quad-shift-roots (two options share the x-coefficient; key has the larger constant; 300/300): rdsqc1qjne, 2s2qakgopd, hbuo0kvzbd
- c26h0tn1be: options A and C are not one-to-one (two rows -> 2), leaving B vs D, which differ in row D only; row C never tested.
- 1sc7jowbrf: level two steps high (jee-main hard t4 -> medium t2); hint gives the rule away.

### Flagged (minor, level relabel): 5 items

sau94ba2sh (jee-main medium -> easy t1), tgali01ssa (jee-main hard -> medium-hard t3), aw8wy98fy3 (jee-adv hard -> medium-hard t3), 86fgn791la (jee-adv hard t5 -> medium-hard t4), su7t3mjkyh (jee-adv medium-hard -> medium t3).

### Human spot check (2% of 57 passed, seed 20261115): 2 items

math-in:n6o194zc12, math-in:lfq53zamhi

## 2026-11-15 platform bank gs, batch 1 final audit (after fix rounds 1 and 2)

Source: reports/content/2026-11-15-gs-batch1-final-audit.md (census of all 54 items; scorecards in reports/content/2026-11-15-gs-batch1-final-audit.scorecards.jsonl). Verdict FAIL: 0 critical, 21 major, 12 minor-only. All 54 keys were confirmed by two blind solves.

### Flagged (major): 21 items, all for M1 (the hint gives the key away)

Each hint states or implies the truth value of the deciding statement, row or option, and with the shipped option set only the key is left. Fix: rewrite the hint as a neutral source or method pointer. This is hint-only: bump rev and add a revision, no resetProgress.

- history: gs:038lzlqhd0 (S3 false), gs:3vauciwafb (S1), gs:h5hc4m0pye (S3), gs:fxqgkff8eo (S2), gs:zigb4ggs4c (S2), gs:5azhfbo95e (S3), gs:jkiqi2ixk6 (S2), gs:6swt0uorkj (key named), gs:mhriaek11d (B-I only in key)
- polity: gs:zz6fpk894x (S1 and S3), gs:h4mubes4e2 (S1), gs:9b10smolxd (S1), gs:7364ve7nx1 (S2), gs:ysaajc3aqf (S1), gs:9qvv7dq7y9 (S3), gs:0z9odvdo39 (S2), gs:b0sf3n64l9 (S2), gs:ftar9ssxzw (S1), gs:h6ohj28jfn (key named), gs:4h31kuju5a (key named), gs:j01ye7689j (3 rows given)

### Minor (not blocking; these items may be promoted)

- Point-only hints: gs:prnmyfdqlf, gs:mr8mt13v1c, gs:r398zhewcq, gs:m2fin6ncfc, gs:270ilo8gl3, gs:ktzno2jyjo.
- gs:82ryefcpu1: the explanation contradicts itself on certiorari, and the hint ("two descriptions ... same writ") is misleading.
- Count options ship shuffled in "how many pairs" match-lists (toolchain): gs:iiim9effg4, gs:82ryefcpu1, gs:6x8eskjy1p.
- gs:wi87crnb4s: add asOf/validUntil, because the key depends on an NCERT chart.
- Level:
  - gs:3vauciwafb: upsc hard / mpsc medium-hard should be medium / medium, t2.
  - gs:6x8eskjy1p: upsc hard should be medium-hard; mpsc medium.
- Wording:
  - gs:33sf29fpbm: "His book" appears before Phule is named.
  - gs:rxy57pyg0j: the why texts for "Only two" and "All three" each name one false statement only.

### Human spot check of passed items (2%)

1 of 33 passed items, seed 20261115 (mulberry32 shuffle of the sorted passed ids): gs:m2fin6ncfc.

## 2026-11-15 platform bank bio, batch 1 final audit (after fix rounds 1-3)

Source: reports/content/2026-11-15-bio-batch1-final-audit.md (census of all 60 items at f2facbd; scorecards in reports/content/2026-11-15-bio-batch1-final-audit.scorecards.jsonl). Verdict FAIL: 0 critical, 2 major, all 60 keys confirmed by two blind solves. The other 58 items may move to reviewed.

### Failed (critical): 0 items

### Flagged (major): 2 items

| Item | Reason | Fix |
| --- | --- | --- |
| bio:2gihoqsoan | M1 (residual T2): statements 1 and 4 are in 3 of 4 options and both true; frequency vote ties the key (8) with "1, 3 and 4 only" (8) vs 7, 7, removing two options with no biology. | Flat option design (one universal true statement, the other four each in exactly two options); new whys; rev + 1 with resetProgress; fresh solve. |
| bio:p7mosptuex | M1 (residual T2): statements 3 and 4 are in 3 of 4 options and both true; vote ties the key (8) with "3, 4 and 5 only" (8) vs 7, 7. | As above, e.g. "1, 3 and 4 only" / "2, 3 and 5 only" / "1, 3 and 5 only" / "2, 3 and 4 only". |

Generator (no batch item affected): respiratory-volumes expiratory-capacity puts three stem values as distractors in 134 of 500 seeds (key = only sum). Fix before drawing more EC items.

### Minor (not blocking)

kb2qd2pcsq (vital-capacity generator hint is a strong nudge), fqb9eizcee / uvrrivn4d0 / ybp329p5fz (hints point only at the false statements), spxeouorl4 (absolute distractors, key longest), k20uxn1orh (mild tone cue), g7yj978hel (key is the only bare name), h28bucw404 (two stem-value distractors). All 60: asOf/validUntil null (suggest validUntil 2027-06-30 for the NCERT re-check).

### Human spot check (2% of 58 passed, seed 20261115): 2 items

bio:ui0mg4ipue, bio:rfkw0dc9z2

## 2026-11-15 platform bank gs, fix round 3 change audit (a2058ff against 30b7872)

Source: reports/content/2026-11-15-gs-fix3-change-audit.md (34 changed items; scorecards in reports/content/2026-11-15-gs-fix3-change-audit.scorecards.jsonl). Verdict PASS: 0 critical, 0 major. All keys and option lists are unchanged. All 30 new hints pass the "hint plus options" test, including the borderline gs:6swt0uorkj and gs:270ilo8gl3. The gs:82ryefcpu1 explanation is now consistent, and the relabels of gs:3vauciwafb and gs:6x8eskjy1p match the audit ratings. Validator (--strict --sweep): 0 errors, 0 warnings.

### Ready to promote to reviewed (21 draft items)

gs:038lzlqhd0, gs:mhriaek11d, gs:3vauciwafb, gs:6swt0uorkj, gs:jkiqi2ixk6, gs:h5hc4m0pye, gs:fxqgkff8eo, gs:zigb4ggs4c, gs:5azhfbo95e, gs:h6ohj28jfn, gs:zz6fpk894x, gs:h4mubes4e2, gs:9b10smolxd, gs:7364ve7nx1, gs:ysaajc3aqf, gs:9qvv7dq7y9, gs:j01ye7689j, gs:4h31kuju5a, gs:0z9odvdo39, gs:b0sf3n64l9, gs:ftar9ssxzw

The 13 reviewed items with edits stay reviewed.

### Still open (minor, toolchain)

Count options in "how many pairs" match-lists still ship shuffled: gs:iiim9effg4, gs:6x8eskjy1p, gs:82ryefcpu1.

### Human spot check (2% of 34 changed, seed 20261115)

gs:ktzno2jyjo

## 2026-11-15 platform bank chem, batch 1 final audit (after fix rounds 2-5, 8acd9e1)

Source: reports/content/2026-11-15-chem-batch1-final-audit.md (census of all 63 items; scorecards in reports/content/2026-11-15-chem-batch1-final-audit.scorecards.jsonl). Verdict FAIL: 0 critical, 14 major. All 63 keys were confirmed by two solves, and the 9 round-5 items were solved blind.

### Failed (critical): 0 items

### Flagged (major): 14 items

| Item | Reason | Fix |
| --- | --- | --- |
| chem:x3qf9htw04, chem:y3skn2xyga | C1 doubles/chains (template molarity:mcq): the ions (2x) and atoms (3x) slips make the key the base of a chain (2.00 / 4.00 / 6.00 M). In NaOH/KOH draws the hub rule applies to 55% and picks the key in 92%. | Drop the moles-of-atoms slip or never pair it with the ions slip; add a `cue-chain` sweep rule; regenerate (rev + 1, resetProgress). |
| chem:72hku9aa2f, chem:pjginrea2a, chem:ys4haoupqw, chem:bhzjid6vxy, chem:0hy7gtnero | C2 near-twin (new rule): one distractor is one part from the key and the closest pair is unique, so a no-knowledge guess is 50%. | Add a second distance-1 pair among the distractors (match-lists keep the round-5 hard-row property; example design in the report); rev + 1, resetProgress, fresh blind solve. |
| chem:t1ivvz3kq6 | C3 consensus: each distractor changes one of three conditions, so the per-condition majority is the key. | Balanced 2-2 design (e.g. LNH, HNL, LPL, HPH); rev + 1, resetProgress. |
| chem:nubvj07w5d | C4: the easy IF5 row (D-II) decides alone, and so does every pair of rows. | Only the ICl4- row decides, built C2-safe; rev + 1, resetProgress. |
| chem:6zljzc68uu, chem:tu9ynec9jv, chem:urhfipeey3, chem:tgcx0r9km0, chem:3kvljmdvpm, chem:0hy7gtnero | H1: the hint gives the answer (hint plus options leaves only the key). | Neutral method hint; rev + 1, no reset. |

### Minor (not blocking; these items may be promoted)

- jl80dfybvf: "CH4; 12.0 g" echoes the stem mass. A non-key reactant-mass echo occurs in 201 of 500 draws and is never the key.
- Generator: the NaCl "leaving out the chlorine" slip (22 of 27 NaCl draws; no batch item); the limiting-reagent core misconception is absent in 24% of draws.
- Hints: m4kklhc8rp, k89ahd0bc5, 2pdx9gcy6u, 7d1jyu5cm5, ak5pfwe4t2, vm3b735s53.
- u2nvf7dfwb: the why should say "C or O atoms".
- j20v27h9n6: 7.23e24 g is absurd.
- 7c2gynbvel: label medium-hard against pack level medium.
- Multi-answer keys are never at A (0 of 8).

### Ready to promote to reviewed (49 draft items)

chem:0001gy8h1k, chem:11ckajs5pz, chem:2pdx9gcy6u, chem:5c33c8pa37, chem:5z1qma0lpt, chem:6bvqs56e0f, chem:76zn60r1bv, chem:7c2gynbvel, chem:7d1jyu5cm5, chem:7yex82hib2, chem:9bpn410noj, chem:9f4wfya9i2, chem:9q98cc1xx3, chem:ak5pfwe4t2, chem:bocr1jjc83, chem:cc3il0izj3, chem:ciwm2m5ivp, chem:ckj7ef0b4a, chem:ct37xp1yds, chem:d4wqwh0fo0, chem:enp83ep64k, chem:flehjfvptc, chem:fn932o0qhf, chem:g2dhab1ja9, chem:h6einfvt1q, chem:hqmshwo9rx, chem:j20v27h9n6, chem:jaebppkzjr, chem:jl80dfybvf, chem:k89ahd0bc5, chem:kav5r2m6e5, chem:m4kklhc8rp, chem:opuy8azm6v, chem:ou8xj6t8ar, chem:p6ira4q4zg, chem:pglwdo8mjk, chem:q1s0e1gbb3, chem:qmgz84zlps, chem:swps1plrna, chem:u2nvf7dfwb, chem:utl3p63srx, chem:uxr8hm3ssh, chem:vkn0637y2g, chem:vm3b735s53, chem:vyj64j4uno, chem:w8b3eb45x5, chem:y36smf6w5i, chem:y95bclgup0, chem:zrsc2677mb

### Human spot check (2% of 49 passed, seed 20261115): 1 item

chem:hqmshwo9rx

## 2026-11-15 platform bank chem, fix round 6 change audit (9789b04 against 8e66a16)

Source: reports/content/2026-11-15-chem-fix6-change-audit.md (14 changed items; scorecards in reports/content/2026-11-15-chem-fix6-change-audit.scorecards.jsonl). Verdict FAIL: 0 critical, 3 major. All 9 option changes were solved blind and agree with their keys. No reviewed item changed.

### Flagged (major): 3 items

| Item | Reason | Fix |
| --- | --- | --- |
| chem:x3qf9htw04 | C1 residual (doubles): the ions slip makes 2.00 / 4.00 M a lone x2 pair. Template-wide, "take the smaller of the lone x2 pair" is right in 135 of 144 molarity draws (94%). | Reject option sets where the key is the same end of a lone x2/x3/x10 pair (or add a key/2 slip); regenerate; rev + 1, resetProgress; fresh blind solve. |
| chem:6zljzc68uu | H1 residual: the hint "...made exact" echoes the key's "exactly". | Hint with no key wording; rev + 1, no reset. |
| chem:t1ivvz3kq6 | H1 (missed in the final audit): the hint "cost little energy or release a lot" maps onto the key's three conditions. | Neutral hint; rev + 1, no reset. |

### Ready to promote to reviewed (11)

chem:0hy7gtnero, chem:3kvljmdvpm, chem:72hku9aa2f, chem:bhzjid6vxy, chem:nubvj07w5d, chem:pjginrea2a, chem:tgcx0r9km0, chem:tu9ynec9jv, chem:urhfipeey3, chem:y3skn2xyga, chem:ys4haoupqw

### Minor (batch 2)

- The "metal alone" NaOH/KOH slips.
- The x10 "take the larger" rule for glucose and urea (31 of 31 when it applies; no batch item affected).
- The two "=" options in 0hy7gtnero.
- The median-after-total rule in bhzjid6vxy.
- The IF5 row that is the same in every option of nubvj07w5d.

### Human spot check (2% of 11 passed, seed 20261115): 1 item

chem:pjginrea2a

## 2026-11-15 platform bank chem, fix round 7 change audit (7fb446d against a3548f5)

Source: reports/content/2026-11-15-chem-fix7-change-audit.md (4 changed items; scorecards in reports/content/2026-11-15-chem-fix7-change-audit.scorecards.jsonl). Verdict FAIL: 0 critical, 2 major. Both regenerated items were solved blind and agree with their keys. No other reviewed item changed.

### Flagged (major): 2 items

| Item | Reason | Fix |
| --- | --- | --- |
| chem:x3qf9htw04, chem:y3skn2xyga | P1 precision cue (round-7 regression): the key is always a "round" molarity and the new "metal/hydroxide/chlorine alone" slips are 3-digit values. "Take the largest round option" is right in 86-88% of draws, in and out of sample (it was 40-56% before round 7). Both items: round options {0.0480, 1.20} and {0.0160, 0.400}. | Three-digit keys, or round distractors on both sides of the key; add a `cue-precision` sweep rule; add factors 4 and 5 to `CHAIN_FACTORS`; regenerate with different solutes or volumes (the two are near-siblings); rev + 1, resetProgress; blind solve. |

### Ready to promote to reviewed (2)

chem:6zljzc68uu, chem:t1ivvz3kq6

### Notes

- The smallest-key rank of 13-19% is acceptable on its own, but "the upper end of the largest gap" is right 43-45% of the time for NaOH and KOH; fix it with P1.
- y3skn2xyga's revision note says "Owner-approved via the coordinator", but its log says the coordinator approved it, not the owner; correct the note.

### Human spot check (2% of 2 passed, seed 20261115): 1 item

chem:t1ivvz3kq6

## 2026-11-15 platform bank chem, round 8 check (3721bd7 against 4af3f0f)

Source: reports/content/2026-11-15-chem-fix8-check.md. Both items PASS: x3qf9htw04 and y3skn2xyga are now jee-main numeric molarity items (keys 21 g and 24 g). Both were solved blind and agree with their keys. Neither duplicates qmgz84zlps or q1s0e1gbb3. No other record changed.

### Ready to promote to reviewed (2)

chem:x3qf9htw04, chem:y3skn2xyga

## 2026-11-20 distractor fixes (F3, commit 3aec34e on distractor-fixes)

Source: reports/content/2026-11-20-distractor-fixes.md. A change audit of the 1,191 SAT Writing items whose choices were rewritten. Sample seed 20261120, 151 items. Scorecards are in reports/content/2026-11-20-distractor-fixes.scorecards.jsonl.

### Failed (critical): 0 items

None. A rule solver found the key in all 1,191 items. Every key is still in the same position, and the keyed sentence reads the same (apart from the 85 good/well items and the bridge item, which were rewritten on purpose).

### Flagged (major): 1 item

- w2c09f45f38 (Harlow Library, its): tagged hard, but its / it's / their / they're is an easy item, two steps off. This predates the change. Retag it easy.

### Flagged (minor): 30 sampled items; template counts cover the whole bank

- could have, 84 items (20 in the sample: w4ab7d6bf1b, w8a7135ddaf, w76797e3c11, we5971f492b, w6b659c870b, w9d1d7e3d11, waecea69660, w88bf720179, wa307bb7ad4, w9912c80c1a, w689f976bd0, we180cdb0eb, wc98f0385b4, weef80f9505, w2a6a49aa4e, w807f035480, wd5d9df578f, wa572dff63a, w52cf2df448, wc9d1a09426). Students don't write "could has" or "could finished", and "could of" (the classic error) was removed. The explanation's "always have" is also false in general ("could be").
- its with animals, 4 items (wbe5bb9c799, w2b2e9807d2, wc5856cc517, w10a3cf3017). "theirs" and "they're" are both plural, so number alone rules out two choices. Use "their" in place of "theirs".
- bridge item w0c4e741822: it has no wrong-answer rationale codes, and it is tagged punctuation while its sister items are tagged grammar.
- whose, 10 items with odd contexts (5 in the sample: w6f08944c08, wbfbddb4641, w0bd3381b4a, w5c1ab5dc09, w36561f3288). These read "an author whose spreadsheet / memo / resume / itinerary / syllabus ... won the award". This predates the change.

### Human spot check (2% of passes)

w17101c81b3, w3f02cfb6ad, w29e3a51096
