# Previous year papers (PYQ)

Real past exam papers, stored as items of origin `pyq` in a pack's banks, and practised through the generic "Previous year papers" mode (`core/pyq.js`). Any pack switches the mode on with config only: items in the shape below plus a `pyq` block in its `pack.json`. UPSC CS(P) 2016–2026 is the first (`content/gs/pyq-upsc-<year>.jsonl`, `content/csat/pyq-upsc-<year>.jsonl`).

## Items

- **Files:** `content/<bank>/pyq-<exam>-<year>.jsonl` (any name matching `pyq-*.jsonl`). One file may hold several papers of a year. An item ships in the chunk of its topic's chapter (`<bank>.<chapter>.<topic>`), not of its file, so practice by chapter sees it (`tools/validate-content.js` readBank).
- **`origin: "pyq"`**, `fixedOrder: true` (options in the printed order), wording exactly as printed. The answer-cue checks (`cue-*`), statement-label and repeated-List-II checks don't apply to them; everything else does (schema, KaTeX, keys, ids, duplicates).
- **`provenance.pyq`** (validated in `tools/content-schema.js`, `PYQ_KEYS`):

  | Field | Required | Meaning |
  | --- | --- | --- |
  | `exam` | yes | exam label, matched by the pack config's `pyq.exams[].exam` (e.g. `"UPSC CSE Prelims"`) |
  | `year` | yes | exam year |
  | `paper` | yes (pyq origin) | paper id, matched by `pyq.papers[].id` (`gs1`, `csat`; `p1`, `p2`) |
  | `question_number` | yes | number in the printed paper (set items: the first question of the passage) |
  | `source_url` | yes | https url of the official question paper |
  | `key_source` | yes | `official`, `official-provisional`, or `solved` (no official key found; list for a second check) |
  | `shift` | no | sitting within a year (JEE Main: `"2024-01-27-s1"`); each shift is its own paper |
  | `section` | no | section id within the paper, matched by `pyq.papers[].sections[].id` (per-section marking) |
  | `series` | no | booklet series the text and key were taken from |
  | `key_url`, `key_note` | no | the answer key's url; anything the key page says ("A or B", a footnote) |
  | `dropped` | no | `true` when the examiner dropped the question: the item is then `retired` (never served) and may have `key: null` |
  | `factCheck`, `dispute` | no | notes for the fact-checker / second check (never shipped) |

- **`provenance.asOf`** (a date): set when the answer may have changed since the exam (amendments, schemes, data, current affairs). The page then shows "As of <year>: the answer may have changed since", and the question appears only in its year's full paper, never in practice.
- **Levels:** real questions are rated `medium`, `medium-hard` or `hard` (never `easy`).
- **Review:** items start as `draft` and go through the usual pipeline (`content/PIPELINE.md`); only approved items ship, so the mode appears in production when the first paper is approved. Preview with `node tools/build-content.js --include-drafts`.

## Shipped

`tools/build-content.js` adds to each question row `py: { e: exam, y: year, p: paper, n: number, s?: shift, x?: section, k?: key source when not official, a?: 1 when asOf }`, and to each pack manifest `pyq: { papers: [{ exam, year, paper, shift?, n }], chapters: { <chapter>: n } }`. `core/loader.js` decodes `py` as `q._pyq = { exam, year, paper, n, shift, section, keySource, asOf }`. Image figures (`fig: { kind: "img", src: "img/x.png", alt }`) are copied to `content-dist/<bank>/img/` and shown under the stem.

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
  "exams": [{ "exam": "UPSC CSE Prelims", "short": "UPSC Prelims" }],   // which items this pack's mode lists
  "papers": [
    { "id": "gs1", "name": { "en": "GS Paper I" }, "fullName": { "en": "General Studies Paper I" },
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
- Daily practice, sets and mocks may draw past questions, except reserved years and `asOf` ones (`PYQ.inPractice`).
- Chapter weights may be counted from the papers: give the chapter `method` `"<exam>-<paper>-pyq-count-<from>-<to>"` (shown as "our count of the past papers", never "official").

### MPSC (or any other pack)

Add the items with `provenance.pyq.exam` set to the exam label (e.g. `"MPSC State Services Prelims"`), and in `packs/mpsc-pre/pack.json`:

- `"practice": { ..., "pyq": { "reserveRecentYears": 3 } }`
- `"pyq": { "exams": [{ "exam": "MPSC State Services Prelims", "short": "MPSC Prelims" }], "papers": [ { "id": "gs1", ..., "count": 100, "minutes": 120, "marking": "mpsc-gs1", "subject": "gs1" }, { "id": "csat", ..., "count": 80, "minutes": 120, "marking": "mpsc-csat", "subject": "csat" } ], "label": "{exam} {year}, {paper}, Q{n}" }`

UPSC questions also name `mpsc-pre` in `packs` (the two packs share the gs and csat banks), so they appear in MPSC practice; MPSC's paper list shows only the exams in its own `pyq.exams` (add the UPSC entry there too to list UPSC papers as well).
