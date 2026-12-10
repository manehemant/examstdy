# msse-intel touch-ups batch 1: author

- **Author:** xp-content-author, 2026-12-10.
- **Where:** `.claude/worktrees/touchups`, branch `msse-fix-touchups-1` (from `origin/deploy-scholar-r24`).
- **Scope:** the non-blocking reviewer notes left open by alt-text batches 10 to 12:
  - batch 10 feedback line 4: `msse-intel:9dx202nfwk`;
  - batch 11 feedback line 12: `msse-intel:m6m0cazra0`;
  - batch 12 feedback line 3: `msse-intel:habjtw237l`;
  - batch 12 feedback line 4: the five 2022 PUP like-terms items with "गट तयार हातो" (`bx7q7zmoki`, `t3ch84850f`, `toh5wmlvx6`, `xft1bewk1z`, `ann2hodhb4`).
- **Flag:** the seven approved items were flagged with `node tools/review.js flag ... --by examstdy-operator` (run by me on the operator's brief, under the owner's standing approval; the log note says so). `bx7q7zmoki` was already `flagged` by the import (key hold) and was not re-flagged.
- **Fields changed:**
  - **All eight items:** the text named below, `rev` +1, `content.mr.tr.rev` to match where a Marathi `tr` exists, and one appended `revisions` entry.
  - **The seven flagged items:** `review.status` flagged → draft, with one appended `review.log` entry (the flag entry from `review.js` comes before it).
  - **`bx7q7zmoki`:** `review.status` stays `flagged`, with no log entry. Its import key hold is not released by this batch.
- **Not changed:**
  - stems, options, keys, `fixedOrder`, images and hints;
  - levels and toughness: no figure required a change;
  - `provenance`, including m6m0cazra0's `key_disputed` / `key_dispute` and MSCE's key (4);
  - `content/_pyq-keys/*`;
  - `tr.status`.
- **Method:** edits made by a guarded script (`%TEMP%\touchups1\apply.js`: dry run first, then `--write`). Each anchor had to occur exactly once and each line had to round-trip byte for byte before it was rewritten. `bx7q7zmoki`'s line is in Python `json.dumps` layout, and that layout was kept. The field diff (`diff.js`) was taken against the clean `r25` checkout of the same base. Line counts are unchanged.

## Per item

### 1. PSE 2026 Q74 `msse-intel:habjtw237l` (water image, key (1)), rev 2 → 3, mh t3 kept

**Evidence:** `img/pse-2026-p2-both-q74.png`, figure (2), with an ×6 crop and dark-pixel column scans at x 629–637.
- Knob outline ends at y 150; the ring runs y 153–164; the hatched part starts at y 169.
- So the ring is **2 px** from the knob and **4 px** from the hatched point. This is the reviewer's 2/4, so "almost touching both" is exact.

| Field | Old | New |
|---|---|---|
| `fig.alt`, (2) | "small ring: between the knob and the hatched part, almost touching the hatched part;" | "small ring: between the knob and the hatched part, almost touching both;" |
| EN explanation | "…and the ring almost touching the hatched part;" | "…and the ring squeezed almost against both the knob and the hatched part;" |
| MR explanation, sentence 2 (optional comma) | "लहान वर्तुळ रेषांनी भरलेला भाग आणि उंचवटा यांच्यामध्ये, उंचवट्याजवळ राहते" | "लहान वर्तुळ, रेषांनी भरलेला भाग आणि उंचवटा यांच्यामध्ये, उंचवट्याजवळ राहते" |
| MR explanation, (2) clause | "आणि लहान वर्तुळ रेषांनी भरलेल्या भागाला जवळजवळ टेकलेले आहे;" | "आणि लहान वर्तुळ, उंचवटा आणि रेषांनी भरलेला भाग या दोघांनाही जवळजवळ टेकलेले आहे;" |

- **Alt clause lengths** (trailing separator dropped): 180/184/180/176, against 180/196/180/176 before. The key (1) ties (3), so it is neither strictly longest nor strictly shortest.
- **Marathi:** there is no Marathi alt. `tr.status` stays "reviewed" (MSCE's printed stem and options are unchanged). The two changed Marathi phrases need the reviewer's proofread. The new (2) clause is the reviewer's own suggested wording from batch 12 review section 7.

### 2. PUP 2023 Q57 `msse-intel:9dx202nfwk` (odd one out, key (2)), rev 2 → 3, mh t3 kept

**Evidence:** I checked `img/pup-2023-p2-both-q57.png` at ×1 and mapped each feature:
- (4) is (1) turned a quarter turn clockwise, and (3) is (1) turned a quarter turn anticlockwise.
- (2) is (1) **mirrored**, not turned:
  - dots: left/bottom → top/right;
  - pointed leaf: upper right → lower left;
  - star: from between the slanting and upright lines to between the slanting and level lines;
  - square: stays lower right.
- The outline is the same and unturned in all four figures.

So "turns" is untrue of (2), and "changes" is true of all four. I used "changes".

| Field | Old | New |
|---|---|---|
| EN explanation | "All four figures have the same outline; only the pattern inside it turns." | "…only the pattern inside it changes." |
| MR explanation | "चारही आकृत्यांची बाह्यरेषा सारखीच आहे; फक्त आतली मांडणी फिरते." | "…फक्त आतली मांडणी बदलते." |

- **Mirror line (for the record):** by my mapping it is the top-left to bottom-right diagonal: the square stays put, and the slanting line maps onto itself. Batch 10 line 4 names the other diagonal. The explanation names neither, so no text depends on it.
- `tr.status` stays draft.

### 3. UPS 2026 Q48 `msse-intel:m6m0cazra0` (analogy, key (4), key disputed), rev 2 → 3, hard t4 kept

**Evidence:** `img/ups-2026-p2-both-q48.png` and the alt: the second figure's top-left and bottom-right cells are empty.

| Field | Old | New |
|---|---|---|
| EN explanation | "(each cell of the second figure has its black shape on top)" | "(each filled cell of the second figure has its black shape on top)" |
| MR explanation | "(दुसऱ्या आकृतीतील प्रत्येक कप्प्यात काळा आकार वर आहे)" | "(दुसऱ्या आकृतीतील प्रत्येक भरलेल्या कप्प्यात काळा आकार वर आहे)" |

- **Unchanged:** `key.correct` [3] (figure (4), MSCE's final key in both media), `provenance.pyq.key_disputed: true`, the `key_dispute` text (which already says "each filled cell") and `key_note`.
- `tr.status` stays "reviewed"; the changed phrase needs the proofread.

### 4. PUP 2022 like terms, Q56–Q60: "गट तयार हातो" is MSCE's misprint

**Source checked:** MSCE's Marathi-medium booklet, Paper II, set A. This is the items' `source_url`: `https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PUP_5th/Marathi/Paper_2/102_V_Marathi-II_A.pdf`.
- Downloaded on 2026-12-10 to `%TEMP%\touchups1\dl\`: 1,422,079 bytes, SHA-256 `6ad91f58b61af30d4f18a687ca9c85640631a63da2b6906b239cc0f9d37a7aa8`.

**Where:** PDF page 21 of 32 (the page prints "0102-Marathi Set-A … 21 of 32"). The heading is "प्रश्न क्र. 56 ते 60 साठी सूचना", printed once for the five questions.

**Evidence:**
- **Text layer.** The instruction's second line is a single literal string in font `/TT2` = `SHREE-DEV7-0708E`: `(V\266ma hmVmo. \266m JQ>mV ~gUmao nX …)`. No glyph sits between `h` and `mVmo`.
  - `V¶ma` = तयार.
  - `hmVmo` = ह + ा + त + ो = **हातो**.
  - होतो would be `hmoVmo`, which occurs nowhere in the booklet.
- **Same booklet, same font.** It prints हो as `hmo` (page 17 `nmohmoMo…`, पोहोचे…) and ो as `mo` elsewhere (page 19 `åhUVmo`, म्हणतो).
- **Drawn glyphs.** I extracted the embedded TrueType font and drew the two strings with it (`%TEMP%\touchups1\out\line.png`). They show **"तयार हातो."** and, for comparison, "पोहोचेपर्यंत". The page therefore prints हातो.

**Handling** (PYQ.md: wording exactly as printed): all five stems are kept as printed. A misprint note is added in the `g0jjklhk9b` form.

| Field | Old | New |
|---|---|---|
| Marathi explanation (`content.mr.explanation`; on bx7q7zmoki `content.en.explanation`, which holds the Marathi text) | ends with the item's last sentence | the same text plus " छपाईतील चूक: पुस्तिकेतील सूचनेत ‘होतो’ ऐवजी ‘हातो’ असे छापले आहे; प्रश्न छापल्याप्रमाणेच ठेवला आहे." |
| `notes` | as before | plus " ‘हातो’ is printed so in the booklet's instruction for questions 56 to 60 (for होतो): Marathi booklet set A, page 21 of 32, text layer `V¶ma hmVmo.` (h-m-V-mo), drawn by the embedded SHREE-DEV7-0708E font as ‘तयार हातो.’, while the same booklet prints हो as `hmo` (page 17 `nmohmoMo`); checked 2026-12-10 (msse-fix-touchups-1). Kept as printed." |

| Item | Q | rev | Status |
|---|---|---|---|
| bx7q7zmoki | 56 (Marathi only) | 1 → 2 | flagged (kept; import key hold) |
| t3ch84850f | 57 | 2 → 3 | approved → flagged → draft |
| toh5wmlvx6 | 58 | 2 → 3 | approved → flagged → draft |
| xft1bewk1z | 59 | 2 → 3 | approved → flagged → draft |
| ann2hodhb4 | 60 | 3 → 4 | approved → flagged → draft |

- **English text is unchanged.** The English-medium stems have no misprint, so no English note is added (g0jjklhk9b has one only because its misprint is in both media).
- `tr.status` stays draft on the four bilingual items.

## Self-check

- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`, and again with `--base HEAD --sweep`): **0 errors, 1 warning**. The warning is the existing `pyq-accept` on msse-intel:pruaz9g6bl, which is outside this batch. Counts: 1224 items, 1166 approved, 7 draft, 31 flagged, 20 retired.
- **`review.js` flag:** dry run first, then the real run: 7 moved, 0 refused. `review.js` has no `validate` subcommand; the validator above is the check the earlier batches used.
- **Field diff:** 8 lines changed in 4 files. Only the fields listed above changed, logs and revisions are append-only, and every other line is byte-identical.
- **Banned words in the changed text:** none of "correct", "बरोबर", "option n", "पर्याय n", "exact copy" or "mirror image of".
- **Keys:** the stored keys are unchanged. habjtw237l (1), 9dx202nfwk (2) and m6m0cazra0 (4) were re-solved from the print and agree. The Q56–60 keys are untouched (the note only).

## For the reviewer

1. **habjtw237l:** please proofread the two changed Marathi phrases (`tr.status` reviewed).
2. **m6m0cazra0:** please proofread "प्रत्येक भरलेल्या कप्प्यात" (`tr.status` reviewed).
3. **Q56–60 misprint sentence:** please check the Marathi wording: "छपाईतील चूक: पुस्तिकेतील सूचनेत ‘होतो’ ऐवजी ‘हातो’ असे छापले आहे; प्रश्न छापल्याप्रमाणेच ठेवला आहे."
4. **bx7q7zmoki:** stays flagged. This batch only adds the note and does not touch its key hold.
5. **Blind solve:** no key, option or stem changed. A blind solve may be skipped or kept light, at the operator's call. The alt change on habjtw237l does not affect the answer, because the band decides.
