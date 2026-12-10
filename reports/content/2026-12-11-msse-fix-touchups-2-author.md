# msse-fix-touchups-2 (round 2): author report

- **Author:** xp-content-author, 2026-12-11.
- **Branch:** from `origin/scholar-r33` (4900b1e8), pushed to `msse-fix-touchups-2`. The earlier msse-fix-touchups-2 work (bx7q7zmoki, 2026-12-10) is already in r33, so this is a fast-forward of that branch.
- **Scope:** four small notes left open by earlier rounds:
  - `msse-intel:dlz59ja4ee`: crop batch 2 review, feedback row 38;
  - `msse-intel:nqgohhjsku`: crop batch 3 review, row 20;
  - `msse-en:3dsv8t5yf2`: scholar-r28 tester info;
  - `msse-intel:1jyqc0zoft`: crop batch 4 review, row 41.
- **Flag:** all four were approved. They were flagged with `node tools/review.js flag ... --by examstdy-operator`, dry run first and then the real run (4 moved, 0 refused). I ran it on the operator's brief under the owner's standing approval, and the log note says so.
- **Fields changed on each item:**
  - the text named below;
  - `rev` +1, and `content.mr.tr.rev` = rev on the three bilingual items;
  - one appended `revisions` entry;
  - `review.status` flagged → draft, with one appended `review.log` entry after the flag entry.
- **Not changed:**
  - keys, options, `optionMarks`, `fixedOrder`;
  - provenance, including nqgohhjsku's `key_disputed` / `key_dispute`;
  - levels, toughness and hints, except the one Marathi hint;
  - `tr.status`, `content/_pyq-keys/*` and content-dist.
  - No `resetProgress`, because no key, option list or order changed.
- **Method:** a guarded script (`%TEMP%\touchups2r2\apply.js`, dry run, then `--write`).
  - Every line had to round-trip through `JSON.stringify` byte for byte.
  - Every anchor had to occur exactly once.
  - It failed if the key, options, packs, difficulty, syllabus or provenance changed.
  - `git diff --stat`: 4 lines in 4 files.

## 1. PSS 2026 P2 Q50 `msse-intel:dlz59ja4ee` (paper folding, key (1)), rev 2 → 3

**Evidence:** I checked `img/pss-2026-p2-both-q50.png` at ×3 (first question circle and answer (1)) and ×2 (the half and quarter stages).
- The first circle's ink runs x 15–233, y 53–271. The dot's centre is at about (66, 95), so it is about 58 px left of and 67 px above the centre, against the rim. That is top left.
- Only the cut (quarter stage) and the two half-ovals (half stage) are on the fold. The dot was cut before folding and stays single.

| Field | Old | New |
|---|---|---|
| EN explanation | "…and opening the half fold then mirrors everything across the level line." | "…and opening the half fold then mirrors the cut and the ovals across the level line." |
| MR explanation | "…मग अर्धी घडी उघडल्यावर सर्व काही आडव्या रेषेच्या पलीकडे आरशाप्रमाणे येते." | "…मग अर्धी घडी उघडल्यावर कापलेला भाग आणि अर्ध-अंडाकृती आडव्या रेषेच्या पलीकडे आरशाप्रमाणे येतात." |
| `fig.alt` | "a circle with a black dot near the top;" | "a circle with a black dot near the top left;" |

- **Alt-leak check:** all four answer circles have the dot at the top left, so the alt change decides nothing.
- There is no Marathi alt.

## 2. PUP 2023 P2 Q58 `msse-intel:nqgohhjsku` (odd one out, MSCE key (4), key disputed), rev 3 → 4

A sentence was added after the sides rule and before the fraction-reading sentence. The two-defensible-answers close stays.

| Field | Added |
|---|---|
| EN explanation | "The mirror rule, ‘less than half shaded’, points to figure 2 just as readily: only figure 2 has less than half shaded." |
| MR explanation | "याउलट ‘अर्ध्यापेक्षा कमी भाग रेखांकित’ हा नियम तितक्याच सहजपणे आकृती 2 कडे नेतो: फक्त आकृती 2 मध्ये अर्ध्यापेक्षा कमी भाग रेखांकित आहे." |

- **Check against the alt and figure:** the shaded counts are 4, 3, 4 and 5 of 8, so only figure 2 is below half. The sentence is true.
- `key_disputed: true` and the `key_dispute` text are unchanged, as the reviewer ruled.
- The item's `notes` still say "the rule used is 'shaded part not more than half'", which describes the key's reading. It was left as is.

## 3. PUP 2026 P1 Q17 `msse-en:3dsv8t5yf2` (Over tree, key Overtook; Overbook also accepted), rev 3 → 4

**Booklet check:** I used the original booklet render of the question, which is the full-question crop `img/pup-2026-p1-en-q17.png` at def67d89 (1580×414), from before msse-fix-crops-pup-2026.
- It prints the stem as one line: "Complete the following tree diagram by adding the correct word from the options."
- "Over", the arrows, "Overlook", "Overcook", "Overall" and the boxed "?" are labels **inside the tree** drawn under that line. They are not stem text. The import took them from the text layer.

So the stem was **not** printed with the words inline, and the duplicates were removed (PYQ.md: wording as printed).

| Field | Old | New |
|---|---|---|
| EN stem | "Complete the following tree diagram by adding the correct word from the options. Over\nOverlook Overcook Overall ?" | "Complete the following tree diagram by adding the correct word from the options." |
| `notes` | as before | the same text plus a sentence recording the as-printed check (def67d89 render; labels are inside the tree, given by the figure and its alt) |

- **Still readable without the stem words:** `fig.alt` names Over, Overlook, Overcook, Overall and the question-mark box. The hint ("Use each word in the tree…") still reads.
- This is an English-medium item only, with no Marathi.
- **I did not re-render MSCE's PDF.** The pre-crop PNG is the repo's native-pixel render of that booklet page, made at import.

## 4. PUP 2026 P2 Q36 `msse-intel:1jyqc0zoft` (Venn, key (4)), rev 2 → 3

| Field | Old | New |
|---|---|---|
| MR hint | "…त्यांचे काहीच सदस्य समान आहेत का…" | "…त्यांचे फक्त काही सदस्य समान आहेत का…" |

- This is the reviewer's wording, and it matches the English "share only some members".
- There is no English change.
- `tr.status` stays draft.

## Checks

- **`node tools/validate-content.js --all`:** 0 errors, 1 warning. The warning is the known `pruaz9g6bl` `pyq-accept`.
- **`--strict --base origin/scholar-r33` on msse-intel and msse-en:** 0 errors, the same 1 warning. The validator accepts the rev, review log and revisions changes.
- **Keys re-solved against the figures:**
  - dlz59ja4ee (1);
  - nqgohhjsku (4), MSCE's key, disputed;
  - 3dsv8t5yf2 (1), with (2) also accepted;
  - 1jyqc0zoft (4).
  - All agree with `key.correct`.
- **Banned words in the changed text:** none of "correct", "बरोबर", "option n" or "पर्याय n". The only "correct" in these items is in MSCE's printed stems (items 3 and 4), which this round did not reword.
- **Feedback:** `reports/content/feedback/msse-fix-touchups-2.jsonl`:
  - lines 1–5 are `fixed`, one for the batch and one per item;
  - line 6 is `open`: the Marathi proofread queue, to the operator.
  - The source rows in the crop-batch feedback files were not edited (append-only), so these lines close them by reference.

## For the reviewer

1. **Marathi proofread** (tr.status draft):
   - dlz59ja4ee: "कापलेला भाग आणि अर्ध-अंडाकृती … आरशाप्रमाणे येतात";
   - nqgohhjsku: the new "याउलट …" sentence;
   - 1jyqc0zoft: "फक्त काही सदस्य समान".
2. **3dsv8t5yf2:** please confirm that a stem without the labels reads well next to the figure on a phone. The crop is 748×178, drawn at 306×74 at 390 px width, per the r28 deploy report.
3. **Blind solve:** no key or option changed. 3dsv8t5yf2's stem lost only words that the figure shows, so a light check is enough.
