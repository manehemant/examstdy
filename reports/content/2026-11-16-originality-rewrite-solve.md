# Blind solve: originality rewrites (2026-11-16)

Commit checked: e032ab7 (phase-4c). Solver: independent blind solve.
The keyless copy was made by script, with options shuffled. It dropped key, explanation, why, hint, answer, correct, solution, notes, note, review and revisions at every level, including content.en. The stored keys were only compared after the solve. Per-item lines are in `reports/content/solver/originality-rewrite-2026-11-16.jsonl`.

## Result

| Item | Blind answer | Key | Verdict |
|---|---|---|---|
| gre-q:p274th3asx | 31 | 31 | agree |
| gre-q:be7m9fetia | 26 | 26 | agree |
| csat:o7zq8of35x | 56% | 56% | agree |
| chem:3kvljmdvpm | A false, R true | A false, R true | agree |
| bio:7vcs30exzs | very active in protein synthesis | same | agree (citation fix) |
| bio:6ezxw3i17x | A true, R false | A true, R false | agree (caveats) |

Counts: 6 agree, 0 disagree, 0 ambiguous, 0 factual-error. Minor non-blocking notes on 4 items (below).

## Working

- **p274th3asx**: k - 6 = 5(n - 6) and (k+8)+(n+8) = 58 give k = 31, n = 11. Check: 25 = 5x5; 39 + 19 = 58.
- **be7m9fetia**: Multiples of 8 from 104 to 400: 38. Multiples of 24 from 120 to 384: 12. 38 - 12 = 26. Each distractor maps to a real error: 12 counts the removed numbers; 25 is off by one at 400; 35 removes only the multiples of 96 (192, 288, 384); 38 removes nothing.
- **o7zq8of35x**: 0.75 MP = 1.17 CP, so MP = 1.56 CP and the markup is 56%. Each distractor maps to a real error: 46.25% = 1.17 x 1.25 - 1; 52.5% = 42% x 1.25; 156% is MP as a percentage of CP.
- **3kvljmdvpm**: H-bonding is greatest in solids and least in gases, so going ice → water → steam it decreases: A is false. An H-bond is weaker than a covalent bond: R is true.
- **7vcs30exzs**: Larger and more numerous nucleoli mark active rRNA and ribosome production, so active protein synthesis. Distractors: the nucleolus has no membrane; steroids are made in SER; nucleoli do not count chromosomes.
- **6ezxw3i17x**: The diaphragm initiates inspiration (antero-posterior axis per NCERT); the external intercostals give the dorso-ventral increase. So R is false. A is true because the diaphragm alone can start a quiet breath.

## NCERT check (PDFs downloaded from ncert.nic.in, Reprint 2026-27)

- **kech104 (author's request)**: Both chem quotes match the PDF word for word. I rendered the page images because the text layer drops glyphs.
  - "This bond is known as hydrogen bond and is weaker than the covalent bond." is on p.131, sec 4.9.
  - "The magnitude of H-bonding depends on the physical state of the compound. It is maximum in the solid state and minimum in the gaseous state." is on p.132, the end of 4.9.1 just before 4.9.2.
  - The section labels in the provenance are correct.
- **kebo108**:
  - The nucleolus quote matches word for word (8.5.10 Nucleus, p.100).
  - The SER quote also matches word for word, but its location is mislabelled. The provenance says "sec. 8.5.1 The Endomembrane System, (i) The Endoplasmic Reticulum (ER)". In this reprint it is **8.5.3 Endomembrane System → 8.5.3.1 The Endoplasmic Reticulum (ER), p.95**; 8.5.1 is Cell Membrane. This is a metadata fix only.
- **kebo114**: The quote matches word for word (14.2, across the p.185/186 page break). The page reference is correct.

## Originality (exact-phrase web search on each new stem)

No published match for any stem.
- **p274th3asx**: Searched "Six years ago, Kofi was 5 times as old as his niece" and "Eight years from now, the sum of their ages will be 58". The closest is a Symbolab "popular word problem": "Mr Marquez is 5 times as old as his son now. In 8 years time, the sum of their ages will be 58 years." It uses the same 5 / 8 / 58 numbers, but it has no "six years ago" shift and its answer is 35, not 31. This is not a copy, but the shared numbers are a coincidence worth knowing about. Changing 58 to 64 would remove the overlap: k + n = 48, n = 12, k = 36. Optional.
- **be7m9fetia**: No match. GMAT Club has a different "1 to 400, not divisible by…" problem.
- **o7zq8of35x**: No match for the 25% / 17% pair. Toppr and Byjus have "10% discount, 17% profit" variants. The template is generic for a generated item.
- **3kvljmdvpm, 7vcs30exzs, 6ezxw3i17x**: No matches.

## Non-blocking notes

1. **Level (both gre-q items)**: Both are tagged medium-hard. Each is a routine two-step setup and reads as medium. Consider retagging.
2. **Answer-forcing in the 4-option assertion-reason format (both AR items)**: There is no "both false" option. In the chem item, spotting that A is false forces the key, so R is not really tested. In the bio item, spotting that R is false forces the key. This matches the current NEET format, so it is noted, not flagged.
3. **6ezxw3i17x**:
   - In human anatomy "dorso-ventral" and "antero-posterior" name the same axis. The item depends on NCERT's own (quadruped-style) usage, which is standard for NEET, but a well-read student could object.
   - The explanation says the diaphragm "by itself" increases the volume; NCERT does not say "by itself". A is an inference, which physiology supports for quiet breathing.
   - The hint ("pair each breathing muscle with the axis…") points straight at R's flaw. Consider softening it.
4. **7vcs30exzs**: The hint ("what the nucleolus makes, and what the cell uses that product for") is close to a walkthrough. That is acceptable for a hint. The "thicker membrane" distractor is easy to rule out for anyone who knows the nucleolus is not membrane bound, but it is still a useful misconception check.

## Recommendation

All six can move to **reviewed**. No key, fact or ambiguity problem blocks any of them.
- Before or with the move, fix the SER section label in bio:7vcs30exzs provenance (8.5.3.1, p.95).
- The level retag (gre-q) and the hint softening (6ezxw3i17x) are optional.

No content was edited and no git operations were run.
