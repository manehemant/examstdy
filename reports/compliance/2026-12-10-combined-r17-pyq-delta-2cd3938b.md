# Compliance review: combined release delta ea50bca5..2cd3938b

**Date:** 2026-12-10
**Verdict:** CLEAR WITH NOTES
**Migration or function deploy needed:** No. Nothing under `supabase/` changed.

## Scope
`git diff ea50bca5..2cd3938b` on branch `msse-pyq-1721-release` (887 files). The earlier part, 07cb8185..ea50bca5, was cleared in `reports/compliance/2026-12-09-msse-pyq-1721-delta-ea50bca5.md`.
- **App code:** `core/landing.js`, `core/pyq.js`, `core/qtypes.js`, `core/mock.js`, `core/runner.js`, `core/strings.js`, `styles.css`, and `tools/build-content.js` / `tools/landing-five.js`. Cache-buster changes only in `index.html`, `sw.js` (SHELL_VERSION), `privacy.html`, `admin.html`, `checkout.html`, `confirm.html`, `auth/confirm/index.html`, `trademarks/index.html` and `packs/registry.js`.
- **Content:** `content/msse-math/{pse,pup}-pyq-2026.jsonl` (8hwmgjl69o key_disputed, re-ratings, a086zmmszv alt text), `packs/msse-4/pack.json` (the landing five swap and `linkOnly`), rebuilt `packs/msse-{4,7}`, content-dist chunks, and the removal of 835 `content-dist/q/*.json` link files (2 more were modified).
- **Tests and reports:** under `tests/` and `reports/`.
- **Also read:** campaign v2 `ads.json` (`origin/campaign-v2-content-review`), the starter ad specs and log under `marketing/examstdy/ads/`, and `marketing/examstdy/live-profiles.md`. I used these to check the links.

**No privacy, sign-up, payment or tracking change.** On the `privacy.html`, `checkout.html`, `confirm.html` and `auth/confirm` pages, only the `styles.css?v=` number changed. No file under `supabase/` and no account, consent or Razorpay code is in the diff. The changed code adds no new URL, `fetch`, beacon, script or `TRACK` call.

## Checks
| Area | Result |
|---|---|
| UTM read (`core/landing.js paidVisit`) | It reads only `location.search` → `utm_medium`, compares it to `paid` or `paid_social`, and keeps the boolean in memory (`st.paid`) to choose the pill text. Nothing is written to storage or sent anywhere, and the r17 test asserts this. This adds no data flow. The privacy notice already covers the separate, existing collection of source, campaign and ad name on sign-up ("Where you came from", 90 days; the legitimate-interest basis under "Legal bases"), and that collection is unchanged. The notice stays accurate and needs no edit. |
| Pill wording | "The question from the ad" / "जाहिरातीतला प्रश्न" now shows only on paid visits, and "The question from the link" / "लिंकमधला प्रश्न" shows otherwise. Both are now true in every case. Before, an organic `?q=` visit was told it came from an ad. |
| Other new wording | "Your saved answer ({list}) is kept until you pick two. To remove it, use Clear response." matches the behaviour (r17 tests). "…are counted as answers." is true. "There are no questions for that choice." is true and drops the self-downplaying "yet" (in Marathi अजून was removed too). None of the new lines contains "official", a promise of a score, rank or selection, an 18+ line or a disclaimer. |
| "left out by us: disputed key(s)" / "आम्ही वगळले: उत्तरसूचीवर शंका" | The build counts as "ours" every past-paper item that doesn't ship and isn't `provenance.pyq.dropped`. I scanned every bank: there are **70** such items. **62** carry `key_disputed: true` (all 62 MSSE items: msse-en 10, msse-intel 33, msse-math 4, msse-mr 15). **8** are MPSC items (csat 7, gs 1) that are flagged without the `key_disputed` field, but each one's flag note disputes MPSC's key: no option correct (4), misprinted data (1), more than one valid order (1), no option fits either rule (1), the Marathi version unanswerable (1). The line is factually true for all 70. See note N1. |
| Removed t1 question links | All 835 removed IDs were checked against every ad and post link in the repo. Every ad link still has its file: campaign v2 jqf27tslxs, k9nmw8a8se, pr66sh6nad, 2y89vyt63y, 6b8iw9y22q and li13sk36d5 (all t4); the starter ads goi6eh9d47, hs8k43xuyy, fnetfx8kfr, 1lxle8ppvl and yw4j5aqht4; the pack's showcase item 7f0q5zl0je. None of the removed IDs appears in `marketing/`. If an old shared link points to a removed item, it falls back to the normal signed-out page (`core/qlink.js` `accept` → `renderGuest`) with no error page. |
| Link-only landing item | `pr66sh6nad` opens only from its `?q=` link. The default five and spares are unchanged apart from the reviewed five swap. The ad says "this and 4 more" (५ प्रश्न), and the r17 test confirms the page shows exactly 5 (Q31, then 4 others), so the claim is true. Ad s4-mr-q31 is still HELD in `ads.json` until `verify-links.js` passes on live, which is the campaign team's step. |
| Content fixes | The 8hwmgjl69o `key_dispute` and its explanation are factual: the note shows how MSCE's key reads the question and the strict reading of the Marathi stem. "official key" there means MSCE's key, not a claim about ExamStdy. The alt text and re-ratings were reviewed PASS in `reports/content/2026-12-09-msse-fix-old5-review2.md`. |
| Trademarks (SAT/GRE) | Not touched. |

## Findings

### N1. Eight MPSC items rest on their notes, not the `key_disputed` flag (note)
- **Where:** `content/csat/mpsc-pyq-{2017,2018,2019,2021,2025}.jsonl` (8k3u2o0970, 6dq0dum7ss, qjyrzgxq49, qxol3l0lvx, jlq9877f0w, 70ck26hurx, nzhbfrpcr6) and `content/gs/mpsc-pyq-2019.jsonl` (h4weqijqjw). Shown through `core/strings.js` `pyq.leftOut*` on MPSC paper cards.
- **Rule:** truth in advertising. A shown sentence must not be literally false (owner rule 2026-11-21).
- **Risk:** none today. Each item's flag note is a dispute of MPSC's key, and `mpsc-pre` is paused. But nothing in the data ties these items to the new wording. A future flag for some other reason (for example, a bad image) would be counted as "disputed key" without anyone noticing.
- **Suggested fix (cheap, optional):** set `provenance.pyq.key_disputed: true` with a `key_dispute` note on these 8. Or add a build check that every non-shipping, not-dropped past-paper item has `key_disputed`.
- **Severity:** note.

## External requests found
None new. `paidVisit` reads only the page's own address. No URL, script, font or CDN request was added. The inventory in the earlier msse-platform reviews is unchanged.

## Ruling on the backlog item: the practice "Rough practice estimate" line
Current text (`core/runner.js:1082`, `core/strings.js` `plan.rough` and `r.added`; a longer version in `core/mock.js:123`):
"Rough practice estimate: based on question settings that aren't calibrated yet. Read it as a trend, not a predicted score."

- **Required:** only that the figure is never presented as a predicted, expected or guaranteed score. The CCPA coaching-ad guidelines 2024 ban guaranteed score, rank or selection claims, and the owner's hard limits keep that rule. Labelling the number as an estimate and saying it is not a predicted score meets this.
- **Not required:** "Rough", "based on question settings that aren't calibrated yet" and "Read it as a trend". These are precautionary self-downplaying, and "yet" is the kind of wording the owner has banned. They are true, so nothing forces their removal; it is a style choice under the lean rule.
- **Suggested wording:** "Practice estimate, not a predicted score." Marathi: "सरावाचा अंदाज, अपेक्षित गुण नव्हे." (needs a Marathi proofread)
- **Mock results (`core/mock.js:123`):** "Practice estimate, not a predicted score. Our mocks leave out easy questions, so they may feel harder; the estimate allows for each question's difficulty." The second sentence is optional. It is true and explains why the result differs from the real paper, but no rule needs it.
- **Keep:** the GRE suffix "This isn't an ETS score." (`estimateCaveat`, GRE paused), under the ETS mark rules. For the paused SAT pack, any score figure must still say it is an estimate, not an official score, under the College Board rules.
- **Housekeeping for whoever changes it:** `tests/platform-practice-test.js:47` (ROUGH, "compliance F5") and `tests/mock-test.js:694` (`/^Rough practice estimate/`) pin the old text, so update them with it. `plan.estimate` "Practice estimate (rough)" can become "Practice estimate".

## Open questions for the owner or a lawyer
1. N1: set `key_disputed` on the 8 MPSC items (or add a build check) now, or leave it while `mpsc-pre` is paused?
2. The estimate line: adopt "Practice estimate, not a predicted score." (and the shorter mock line)? This is an owner wording choice, not a legal requirement beyond "not a predicted score".
