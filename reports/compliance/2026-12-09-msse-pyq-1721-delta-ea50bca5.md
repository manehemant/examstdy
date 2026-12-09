# Compliance review: msse-pyq-1721 release 07cb8185..ea50bca5

**Date:** 2026-12-09
**Verdict:** CLEAR WITH NOTES
**Migration or function deploy needed:** No. Nothing under `supabase/` changed.

## Scope
`git diff 07cb8185..ea50bca5` on branch `msse-pyq-1721-release`, head ea50bca5. Production is 07cb8185.
- Content: `content/msse-{en,intel,math,mr}/{pup,pss}-pyq-2017..2021.jsonl` (1,960 items: 1,870 approved, 49 flagged, 41 retired), 266 figure PNGs under `content/msse-*/img/`, `content/_pyq-keys/msce-{pup,pss}-*.json`, `ids.lock` files.
- Build output: `content-dist/` chunks, images and 1,338 `content-dist/q/*.json` question-link files; `packs/msse-4|msse-7/{manifest.json,pack.js}`, and `packs/registry.js`, where only the two `?v=` cache-buster strings changed.
- `tests/msse-practice-test.js`, which now finds every old-format file instead of using a fixed year list, plus one new check that 2017–2026 are listed.
- `ops/approvals/2026-12-08-old-format-2017-2021.sh` and reports under `reports/content`, `reports/dev`, `reports/deploy` and `reports/ops`.

**No app, privacy, sign-up or tracking change, confirmed.** No `.html`, `sw.js`, `manifest.webmanifest`, `core/`, `styles.css`, `privacy.html` or `supabase/` file is in the diff. The only `.js` files changed are the two generated `pack.js` files, `packs/registry.js` (cache-busters only) and the test. I found no secrets in the new ops script or the new reports.

## Checks
| Area | Result |
|---|---|
| Past-paper labelling and provenance | Every item has `origin: "pyq"` and a complete `provenance.pyq`: exam, year, paper, question number, the MSCE booklet `source_url` (mscepuppss S3), and `key_source`/`key_url` pointing to MSCE's final answer key. The student-facing label comes from the unchanged pack config, "{exam} {year}, {paper}, Q{n}", for example "PUP Class 5 2019, Paper 2, Q26". That meets the owner rule (labelled with year and paper). Nothing presents these questions as ExamStdy's own or as official ExamStdy material. |
| "Official" wording | It appears only in factual references to MSCE's answer key in `key_dispute` notes ("Official key and optionMarks are kept for the full paper", 18 notes). In Marathi, अधिकृत appears twice, in explanations citing a third-party record (the Jnanpith record; the year 1963). Nothing claims ExamStdy is official or endorsed by MSCE. |
| Endorsement | None implied. Logos inside booklet images (the MSBSHSE seal, the NCERT header, the Niryas dairy advertisement) are reproduced as part of the printed question. |
| Copyright posture | Same as the 2022–2026 old-format release: text "reproduced from the official booklet as printed (owner policy 2026-11-21)", with explanations and hints marked as ExamStdy's own. That is consistent with `content/PYQ.md`. |
| Scores, ranks, selection, downplaying, 18+ | None found. I scanned stems, options, explanations, hints, alt text and dispute notes for guarantee, rank, selection, merit list, 18+, adult and "ExamStdy". The only hits were exam text: an "adults" travel-advert stimulus, "Merit" in a proverb, and the Marathi words नेहमी (always) and निवडा (choose). |
| Disputed-key notes | I read all 80. Each one is a factual, reasoned note on the item: what MSCE's key says, the alternative reading, and that the full paper keeps MSCE's key while practice leaves the item out. None makes a claim about MSCE beyond the key itself. |
| Images, children's personal data | I sampled 20 of 266, including every large image. Most are drawn figures, cartoons, maps, charts and adverts. There are no roll numbers, no school stamps and no photos or names of real candidates. The NCERT banner has a small stock photo of children from NCERT's own site, and it is not identifying. |
| External requests | None added. No URL ships in the `content-dist` chunks or the `q/` link files: `source_url` stays in the source jsonl. Images are served same-origin from `content-dist/<bank>/img/`. |

## Findings

### 1. Third-party adults' personal data in two inbox screenshots (note: an owner decision before DPDP obligations start)
- **Where:**
  - `content/msse-en/img/pss-2018-p1-en-set-en-mail.png`, with the stimulus text in `content/msse-en/pss-pyq-2018.jsonl` item `msse-en:5h876q60cu` (approved; Q22–23).
  - `content/msse-en/img/pss-2018-p2-mr-q17.png`, item `msse-en:xft82hf2nw` (approved).
  - The copies in `content-dist/msse-en/img/`.
- **What:** MSCE's 2018 PSS booklets print real-looking email inboxes. They show personal names ("Bharat Daga", "Mahesh 'Mac' Srinivasan", "Chetna Birla" and others), gmail and yahoo addresses (travelocity2013@gmail.com, pavanplastics@gmail.com), a Tata Docomo account number ("A/C NO: 975852862") and the account holder's name cut off ("VINAYAK ALIAS SH..."). The first item's stimulus also types all of this out as text. No child's data is involved.
- **Rule:** India DPDP Act 2023. Its exemption for publicly available data, s.3(c)(ii), covers data made public by the person themselves or under a legal obligation, and MSCE printing it in an exam booklet does not clearly fit either. https://www.meity.gov.in/data-protection-framework
- **Risk:** Low today. As I understand it, the DPDP Rules 2025 bring the main obligations into force about 18 months after they were notified in November 2025, so around May 2027 (please verify the date). After that, republishing these details without a lawful basis could be questioned. The data is already public on MSCE's own S3.
- **Suggested fix (cheap):** mask the account number and the two email addresses in that image and stimulus text, and the account holder's name in the second image. None of the four questions depends on them: Q22 counts attachments, Q23 asks who sent the payment reminder ("Tata Docomo"), and Q17 counts days. That means a small edit to the as-printed text, so it is the owner's call. Otherwise, accept the risk until the DPDP date.
- **Severity:** note. It does not block this release.

## External requests found
None new. The inventory in the earlier msse-platform reviews is unchanged.

## Open questions for the owner or a lawyer
1. Finding 1: mask the incidental personal data in the two MSCE inbox screenshots, or keep them as printed? Please confirm the date the DPDP Rules 2025 obligations come into force (MeitY notification, November 2025).
