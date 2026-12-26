# STYLE.md template (per bank)

Copy to `content/<bank>/STYLE.md` and fill in the bracketed parts. Authors (xp-content-author), the blind solver and reviewers all read it; the validator (`tools/validate-content.js`) enforces only what a script can check, so the rest is on this page. The schema is in `content/SCHEMA.md`.

## Bank

- Bank id: `[bank]`. Packs it serves and their level bands: `[jee-main: easy..hard, neet: ...]` (from each `packs/<id>/pack.json`).
- Syllabus: `content/[bank]/syllabus.json`. One file per chapter: `content/[bank]/<chapter>.jsonl`.
- Glossary: `content/[bank]/glossary.md` (preferred terms and, for translations, the agreed Hindi/Marathi terms; CSTT glossaries for Hindi).

## Originality

- Original wording and numbers only. Never reproduce or lightly reword past papers (NTA, IITs, UPSC, MPSC), coaching material, textbook exercises or any ETS material. Covering the same concept is fine.
- Past-paper influence goes in `provenance.pyq` as metadata only. (Real past-paper questions are imported as items of origin `pyq`, never authored: see `content/PYQ.md`.)

## Language

- Clear, plain English at the exam's level; Indian English spelling for JEE/NEET/UPSC/MPSC banks (`[colour, centre, metre]`), US spelling for GRE banks. Pick one per bank and keep it.
- Stems are complete questions ending in `?`, or an instruction ("Choose the correct option."). No negatives in stems unless the exam uses them; when it does, write NOT in capitals.
- No "all of the above" or "none of the above" unless the exam's real pattern uses them. No give-away length, grammar or wording cues; options are parallel in form.

## Notation

- Maths in KaTeX: inline `$...$`, display `$$...$$`. Chemistry with mhchem inside maths: `$\ce{2H2 + O2 -> 2H2O}$`, `$\ce{Fe^{3+}}$`. A literal dollar sign is `\$`.
- Units: SI, upright, with a thin space: `$20\ \text{m s}^{-1}$`, `$9.8\ \text{m s}^{-2}$` (or `[the bank's choice, e.g. m/s]`). Never italic units.
- Variables italic (KaTeX default), vectors `$\vec{v}$`, constants given in the stem with their values (`$g = 10\ \text{m s}^{-2}$`) unless the exam expects them known.
- Numbers: `[significant figures rule]`; decimals with a leading zero (`0.5`); large numbers `[1,00,000 (Indian) / 100,000]` consistently per bank.

## Options and keys

- 4 options for JEE/NEET/UPSC/MPSC-style items, 5 for GRE where the real test uses 5.
- Write options in any order: the build shuffles them per item (content/SCHEMA.md, "Option order"), so where you put the key doesn't matter and doesn't show. Options that are all numbers (same unit) are shown in ascending order automatically.
- Set `fixedOrder: true` only when the order means something: options following a table's row order, "Only I / Only II / Both / Neither", data-sufficiency's standard choices, an "all of the above" the exam really uses. Then vary which position is right across the bank yourself, as you must for quant comparison, assertion-reason and statement-count (the validator reports their balance).
- Numeric distractors straddle the key: some smaller, some larger. Distractors that are all larger (or all smaller) put the key first (or last) once the options are sorted; a generator template must vary the key's rank across seeds, so every rank is about equally likely (`cue-rank`; check with `validate-content --sweep`). A generator should export `sample(name, template, seed) -> { options, correct }` for the sweep (`tools/generator-sweep.js`).
- Balance option lengths: the key is not the longest, most qualified or most precise-sounding option. Trim it or lengthen the distractors (`cue-longest`).
- Vary the shape of keys across a bank: the number of correct options in select-all items (not always 3 of 5), the matching keyed in match-list items (shuffle List II per item), and the answer in fixed-order formats.
- Each distractor comes from a real misconception or a typical slip (sign error, wrong component, unit conversion, swapped formula), and gets a one-line rationale in `why`.
- Exactly one defensible key (or the exact set for `mcq-multi`). Numeric keys: the exact value plus the exam's rule (`integer: true` for JEE Main numerical answers; `decimals` or `tolerance` otherwise).
- Match-list options are written `A-IV, B-II, C-III, D-I` so the validator can check them against `key.match`. Don't make every distractor the key with one pair swapped: then the key is the consensus of the options and can be found with no knowledge (`cue-consensus`). Let distractors share wrong pairings with each other, and put some two swaps from the key.
- Statements are numbered 1, 2, 3 (content/SCHEMA.md, "Statement labels"); the page letters the options. Combination options name numbers ("1 and 3 only"), and true and false statements appear about equally often across the options: if the statements named by more than half the options are exactly the key's, counting finds the key (`cue-subset`).

## Explanations, hints, why

- Explanation: the shortest complete solution a strong student would write, with the key step in maths, ending at the answer. Never just restate the answer.
- Hint: one sentence pointing to the idea, without giving the answer.
- Why: for each wrong option, what mistake leads there. `""` for the key.
- Refer to options by their content, never by letter or number ("the claim that dyes fade evenly", not "(B)", "option 2", "A: ..." or "C is wrong"): students see the options in a different order from the file. The validator flags letter references (`cue-letter`). Name statements as "statement 2".

## Difficulty

- `difficulty.label` is the bank-wide level; `packs.<id>.level` is the level for that exam (the same item can be easy for JEE Main and medium for NEET).
- Toughness 1-5: 1 one-step recall, 2 one-step application, 3 two or three steps, 4 multi-concept, 5 JEE Advanced hardest. Stay inside each pack's band for the chapter (`packs/<id>/pack.json` syllabus bands, e.g. jee-adv [3, 5]); the validator warns (`toughness`).

## Sources

- `[bio/chem]`: every factual claim cites NCERT (class, chapter, section) in `provenance.sources`.
- `[gs/ca/mh-gs]`: a primary or government source per claim (PIB, PRS, RBI, Gazette, ministry pages); news only as a lead. Current affairs items set `asOf` and `validUntil`.
- `[phy/math]`: `{ "kind": "original" }` is enough for derived problems; cite a standard text for any constant or data you quote.

## Generated items

- Parametric topics use a seeded generator in `content/[bank]/generators/` that computes the key (and checks units); items record `generator: { name, seed, template }`.
