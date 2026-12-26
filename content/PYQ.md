# Previous year papers (PYQ)

Real past exam papers, stored as items of origin `pyq` in a pack's banks, and practised through the generic "Previous year papers" mode (`core/pyq.js`). Any pack switches the mode on with config only: items in the shape below plus a `pyq` block in its `pack.json`. In use: UPSC CS(P) 2016–2026 (`content/gs|csat/pyq-upsc-<year>.jsonl`, packs upsc-pre and mpsc-pre) and MPSC State Services Prelims 2017–2026 (`content/gs|csat|mh-gs|ca/mpsc-pyq-<year>.jsonl`, pack mpsc-pre only).

## Items

- **Files:** `content/<bank>/pyq-<exam>-<year>.jsonl` or `<exam>-pyq-<year>.jsonl` (`pyq-*.jsonl`, `<word>-pyq-*.jsonl`). One file may hold several papers of a year. An item ships in the chunk of its topic's chapter (`<bank>.<chapter>.<topic>`), not of its file, so practice by chapter sees it (`tools/validate-content.js` readBank).
- **`origin: "pyq"`**, `fixedOrder: true` (options in the printed order), wording exactly as printed. The answer-cue checks (`cue-*`), statement-label and repeated-List-II checks don't apply to them; everything else does (schema, KaTeX, keys, ids, duplicates).
- **`provenance.pyq`** (validated in `tools/content-schema.js`, `PYQ_KEYS`):

  | Field | Required | Meaning |
  | --- | --- | --- |
  | `exam` | yes | exam label, matched by the pack config's `pyq.exams[].exam` (e.g. `"UPSC CSE Prelims"`) |
  | `year` | yes | exam year |
  | `paper` | yes (pyq origin) | paper id, matched by `pyq.papers[].id` (`gs1`, `csat`; `p1`, `p2`) |
  | `question_number` | yes (not on sets) | number in the printed paper |
  | `source_url` | yes | https url of the official question paper |
  | `key_source` | yes (not on sets) | `official`, `official-provisional`, or `solved` (no official key found; list for a second check) |
  | `shift` | no | sitting within a year (JEE Main: `"2024-01-27-s1"`); each shift is its own paper. MSCE scholarship papers use `"marathi-medium"` / `"english-medium"` only on questions that differ between the two media booklets; questions printed identically in both have no shift (a medium's full sitting is its shift items plus the shift-less ones; the paper builder does not assemble that yet). Official keys for a shift live in a `_pyq-keys` file with the same `shift` |
  | `section` | no | section id within the paper, matched by `pyq.papers[].sections[].id` (per-section marking) |
  | `series` | no | booklet series the text and key were taken from |
  | `key_url`, `key_note` | no | the answer key's url; anything the key page says ("A or B", a footnote) |
  | `dropped` | no | `true` when the examiner dropped the question: the item is then `retired` (never served) and may have `key: null` |
  | `factCheck`, `dispute` | no | notes for the fact-checker / second check (never shipped) |
  | `optionMarks` | no | one number per option, printed order: the exam grades every option (MPSC decision-making, e.g. `[1.5, 1, 2.5, 0]`, no negatives), or accepts two keys (UPSC 2021 CSAT Q39 "C or D": `[-0.8333, -0.8333, 2.5, 2.5]`). Every top-marks option counts as right. (Several accepted answer *sets* on a multi-answer item are `key.acceptSets`, not optionMarks) |
  | `key_disputed` | no | `true`: we contest the official key itself, so the question has no single defensible answer. Any of: we believe the key is wrong; no option is correct; the key accepts one answer but another option is as defensible (a second defensible answer the key leaves out: `msse-intel:m6m0cazra0`, `x8lgc40upv`, `ycjdluiws8`), even when the key's own answer is also right; it has more valid answers than the question asks for (a choose-two question where three options fit, even when the official key rightly accepts them all); or it is defective as printed (a misprint, one medium's wording that changes the answer, no clear instruction). Full papers still score it by the official key (with `key.acceptSets` when the key accepts several sets); topic and daily practice and mocks leave it out (`PYQ.inPractice`). **Two accepted answers are not a dispute by themselves:** when the official key accepts two answers ("2 OR 4") and both are sound, record them with `optionMarks` alone and leave `key_disputed` off, so the item stays in practice and either answer scores full marks (`msse-intel` PUP 2025 Paper 2 Q70 `xexupk0sg8` and Q61 `u6nidhf33z`; `msse-en:3dsv8t5yf2`). Add `key_disputed` only when the key itself is contested |
  | `key_dispute` | with key_disputed | shown to students in the review: "UPSC's key: option (c). Many solvers argue for (d), because …". English only: a Marathi page shows just the fixed words ("उत्तरसूचीवर शंका." and which key marked it, `core/pyq.js disputeHtml`) |
  | `noNegative` | no | `true`: a wrong answer costs nothing (MPSC Paper II decision-making) |

- **`provenance.asOf`** is the exam date. **`provenance.validUntil`** set (to the exam date) marks an answer that may have changed since the exam (amendments, schemes, data, current affairs; every `ca` item, since that bank requires `validUntil`). The page then shows "As of <year>: the answer may have changed since", and the question appears only in its year's full paper, never in practice.
- **Levels:** real questions are rated `medium`, `medium-hard` or `hard` (never `easy`).
- **Review:** items start as `draft` and go through the usual pipeline (`content/PIPELINE.md`); only approved items ship, so the mode appears in production when the first paper is approved. Preview with `node tools/build-content.js --include-drafts`.

## Shipped

`tools/build-content.js` adds to each question row `py: { e: exam, y: year, p: paper, n: number, s?: shift, x?: section, k?: key source when not official, a?: 1 when validUntil, om?: optionMarks, nn?: 1 when noNegative, kd?: 1 when key_disputed, dn?: key_dispute }`, and to each pack manifest `pyq: { papers: [{ exam, year, paper, shift?, n }], chapters: { <chapter>: n } }`. `core/loader.js` decodes `py` as `q._pyq = { exam, year, paper, n, shift, section, keySource, asOf, optionMarks, noNegative, keyDisputed, disputeNote }`. Scoring: `PYQ.schemeFor(q, sectionScheme)` (used by practice and papers) returns `{ ..., optionMarks }` or `{ ..., wrong: 0 }`, and `SCORING.marks` gives each option its own marks. Image figures (`fig: { kind: "img", src: "img/x.png", alt }`) are copied to `content-dist/<bank>/img/` and shown under the stem.

## Pack config (`packs/<id>/pack.json`)

```jsonc
"practice": {
  ...,
  "pyq": { "reserveRecentYears": 3 }   // the newest 3 years (counted back from that exam's newest paper in
                                       // the manifest, so it rolls forward) appear only as full timed papers
},
"pyq": {
  "title": { "en": "Previous year papers" },
  "intro": { "en": "..." },
  "label": "{exam} {year}, {paper}, Q{n}",          // also {shift}, {section}
  "exams": [{ "exam": "UPSC CSE Prelims", "short": "UPSC Prelims",
               "optionLabels": "letters",        // or "numeric": options shown 1-4 (MPSC's booklets)
               "listPapers": true,              // false: label this exam's questions but don't list its papers
               "examiner": "UPSC" }],            // the review's "UPSC's key: option X" (default: the first word of short)
  "papers": [
    { "id": "gs1", "exam": "UPSC CSE Prelims",   // exam: optional, scopes a paper id to one exam
      "name": { "en": "GS Paper I" }, "fullName": { "en": "General Studies Paper I" },
      "labelName": { "en": "GS Paper I" },         // optional: the paper's name in the source line
      "subject": "gs1",                             // the pack's syllabus subject (qualifying rules, results by subject)
      "count": 100, "minutes": 120,                 // the printed count (dropped questions are left out) and the time
      "marking": "upsc-gs1",                        // a scheme in the pack's "marking" block
      "sections": [ { "id": "phy-s1", "name": { "en": "Physics, Section 1" }, "subject": "phy", "count": 4, "marking": "jee-adv-multi" } ],  // optional
      "shifts": { "2024-01-27-s1": { "en": "27 Jan, shift 1" } }                                                                         // optional
    }
  ],
  "overrides": [                                    // per year, year range, exam, paper or shift; later entries win
    { "paper": "csat", "years": [2011, 2014], "minutes": 120, "marking": "upsc-csat-old" }
  ],
  "yearNotes": { "2016": { "en": "Keys are our own solutions." } },
  "notes": [{ "en": "..." }],
  "topicPractice": true
}
```

- A paper sitting is `(exam, year, paper, shift)`; the workspace lists every sitting the manifest has, newest year first, one column per paper id. "Take timed paper" runs it in the mock engine (`core/mock.js`): the printed order, the paper's minutes, and each question marked by its section's scheme (per-section marking: `sections[].marking`; per-year: `overrides`). Marking schemes are the pack's existing `marking` entries, so partial marks (`full`/`partial`), numeric answers and every qtype the mock already scores work unchanged.
- Results: marks with negative marking, marks lost to wrong answers, time per question, results by section, subject and topic, and the review with explanations. Full papers are kept in the mock history, off the progress chart.
- Practise by topic: a chapter, "Ours and past papers" or "Past papers only", and a range of the unreserved years.
- Daily practice, sets and mocks may draw past questions, except reserved years, outdated ones (`validUntil`) and disputed keys (`key_disputed`) (`PYQ.inPractice`).
- Chapter weights may be counted from the papers: give the chapter `method` `"<exam>-<paper>-pyq-count-<from>-<to>"` (shown as "our count of the past papers", never "official").

### MPSC

`packs/mpsc-pre/pack.json` uses this shape: `practice.pyq.reserveRecentYears: 3`; `pyq.exams` = MPSC State Services Prelims (`optionLabels: "numeric"`) and UPSC CSE Prelims (`listPapers: false`, so UPSC questions shared through the gs and csat banks are labelled "UPSC Prelims …" in MPSC practice but UPSC's papers aren't listed); papers `GS Paper I` (marking `mpsc-gs1`, +2 / −0.5) and `CSAT Paper II` (`mpsc-csat`, +2.5 / −0.625), with overrides for 2017–2020 (`mpsc-gs1-third`, `mpsc-csat-third`: one third deducted, as printed in those booklets). MPSC's cancelled questions are retired with `dropped: true`; decision-making questions carry `noNegative` and, where MPSC's key grades every option, `optionMarks`. Marathi question text is in `content.mr` (`tr.status: draft`): it ships once reviewed, for the language switch to come; until then the page shows English.

### MSCE old format (Class 5 PUP and Class 8 PSS, 2017–2026)

Practice for the Class 4 (`msse-4`) and Class 7 (`msse-7`) packs: exams `MSCE PUP Class 5` and `MSCE PSS Class 8`, files `content/msse-*/pup-pyq-<year>.jsonl` and `pss-pyq-<year>.jsonl`, key rows in `content/_pyq-keys/msce-pup|pss-<year>-p1|p2[-marathi-medium|-english-medium].json`. Questions printed identically in both media have no `shift`; language sections and anything that differs carry `marathi-medium` / `english-medium`. Old Class 8 questions with two correct options that both had to be marked (keys printed `3&4`) are `mcq-multi` items keyed with both options, checked against a `"3&4"` row (`tests/pyq-key-multi-test.js`); they score with the pack scheme `msse-pss-two-correct` (both marked = 2, anything else 0; whether one of the two earned anything is not stated by MSCE). Where MSCE's final key accepts several pairs (printed in a stack, recorded in the key file's `printed` map as `"1&3|1&4|3&4"`, its row the first pair), the item keeps that first pair as `key.correct` and lists the others in `key.acceptSets` (`content/SCHEMA.md`); any of them then scores full marks in practice and in full papers, and the review says "MSCE accepted any of these answers: ...". A multi-answer item without `acceptSets` whose printed key lists several sets gets a `pyq-accept` warning; the ones imported before `acceptSets` existed (2022 Paper 2 Q50 `72pcyavnwk`) carry `key_disputed` for that reason, which the content author reviews when adding the sets. Interim keys (all Feb 2020 Class 8 keys) use `key_source: "official-provisional"` and the items are flagged for review.
