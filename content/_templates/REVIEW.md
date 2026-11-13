# REVIEW.md template (per pack)

Copy to `packs/<id>/REVIEW.md` and fill in the bracketed parts. It sets how items for this pack move from draft to approved (platform plan, section 6). Only `approved` items ship (`tools/build-content.js`); everything else is visible only in a local preview (`--include-drafts`).

## Pipeline

| Stage | Who | Item status after | Checks |
| --- | --- | --- | --- |
| 1. Author | xp-content-author | `draft` | follows the bank's STYLE.md; self-solves; runs the validator |
| 2. Validator | `node tools/validate-content.js <bank>` | `auto-checked` | schema, IDs and ids.lock, topic in syllabus, key shape per qtype, KaTeX/mhchem parse, numeric answers parse, no duplicate stems or options, sources where the bank needs them |
| 3. Blind solver | xp-item-solver | `solved-agree`, or `flagged` | solves from a keyless, shuffled copy; numeric answers recomputed by script; factual claims checked against the cited source |
| 4. Pack reviewer | `[pack]` content reviewer | `reviewed`, or `flagged` / `rejected` | level band for this pack, syllabus fit, distractor quality, explanation correct and complete, notation, wording |
| 5. Approval | `[who: pack reviewer lead / content-reviewer sample audit]` | `approved` | sample audit of `[n]%` per batch plus every item a stage flagged; a human spot check of 2% plus all flags |

Sets (`qtype: "set"`) and written prompts have no key to solve: they go from `auto-checked` straight to `reviewed`.

## Recording a transition

Append to `review.log` (never edit or remove earlier entries) and set `review.status` to the new state:

```json
{ "from": "auto-checked", "to": "solved-agree", "by": "xp-item-solver", "at": "2026-11-20", "note": "reports/content/solver/phy-kinematics-2026-11-20.jsonl" }
```

The validator refuses a transition that isn't in the table in `content/SCHEMA.md`, a log that doesn't end at the status, and (with `--base <ref>`) a log rewritten since that commit.

## Flags and rejections

- `flagged`: a stage found a problem it can't fix itself. The note says what (verdict codes from the solver: `disagree`, `ambiguous`, `factual-error`, `notation-error`, `level-mismatch`, `style`). The author fixes it and moves the item back to `draft`; it then goes through every stage again.
- `rejected`: not worth fixing (duplicate concept, off-syllabus, unfixable ambiguity). It stays in the file; it can return to `draft` or be `retired`.
- Student reports ("Report a problem") on a live item: the reviewer moves it `approved -> flagged`; it stops shipping at the next build.

## Edits to approved items

- Any change to the stem, options, structured parts, set or key: bump `rev`, add a `revisions` entry, log `approved -> draft`, and send it through the stages again.
- A changed key or option list also sets `resetProgress: true` on that revision (clients drop the item's spaced-review and mistake state).
- Explanation, hint or why fixes: bump `rev` and add a revision; the pack reviewer may re-approve directly after checking (log `approved -> draft -> auto-checked -> solved-agree -> reviewed -> approved` with the same reviewer and a note "explanation-only fix").
- Translations: a new rev makes existing translations stale (not shipped) until the translator updates `tr.rev`.

## Retiring

Never delete an item or an ID. Set `review.status: "retired"` (logged) and `retired: { "at", "reason", "replacedBy"? }`. A merged duplicate is retired with `replacedBy`, or the surviving item lists it in `renamedFrom`.

## Pack-specific rules

- Level bands: `[easy/medium/hard definitions for this exam, with reference to toughness]`.
- Question types this pack uses and their share: `[mcq-single 80%, numeric 20%]`.
- Marking shown to students: `[+4 / -1]`; numeric answer rules: `[integer only]`.
- Trademark/affiliation wording in explanations: never imply affiliation with `[NTA/ETS/UPSC/MPSC]`.
- Sampling for approval: `[n]%` of each batch, at least `[m]` items, every flagged item.
