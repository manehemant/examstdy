# Reconciliation: architecture docs vs the current implementation (2026-11-16)

The docs in this folder describe `master` at 361e6b5, written before the exam packs, the platform runner, mocks, family accounts and problem reports existed. They are careful designs, and none of them is built yet.

The current code took a different shape:
- Question content stays in static JSON (`content-dist/`, `data/v4`).
- Progress is localStorage keys mirrored to `public.progress` (one JSONB row per key, `save_progress`, merge rules in `core/storage-keys.js` and `sync.js`).
- Exam facts live in `packs/<id>/pack.json`.

There are now **7 migrations**, not the 4 these docs assume: `20261116000001_family.sql`, `_000002_content_reports.sql` and `_000003_family_compliance.sql` were added.

## Status of each doc

| Doc | What it proposes | Status now |
|---|---|---|
| Application_Data_Flow | Where each piece of data lives | Partly matches, but out of date. It lacks the `xp.<pack>.*` keys (now synced), `xp.<pack>.mocks` and `xp.pf.reports` (device only), `satprep:guest`, `child_profiles`, `content_reports` |
| Application_Database_Migration_Plan | Steps M0–M9, including retiring the keys (M7) | Not built. M7 conflicts with offline-first sync |
| Application_Screen_Inventory | Screens and a feature checklist | Out of date. Exam selection, non-SAT practice, mocks, the parent dashboard, child sign-in, Report a problem and guest mode are now built |
| Data_Normalization_Analysis | Duplicates R1–R11, missing constraints C1–C20 | The diagnosis still holds and the fixes aren't done. R6 is worse: three "active exam" sources (`profiles.active_pack`, `enrolments.active`, `xp.pf.enrol.activeExam`), plus `child_profiles.exams` |
| Database_Architecture_Gap_Analysis | No attempt data, opaque progress rows, an N+1 daily report | Mostly still true. Q10/Q11 (parent access) are now answered by family.sql. The daily report is still N+1 |
| Database_ERD | Universal ERD | Not built |
| Exam_Catalogue_and_Syllabus_Architecture | About 35 catalogue and content tables | Differs. There are only `packs` and `banks`; the facts are in pack.json |
| Existing_vs_Proposed_Database_Mapping | Mapping from pack.json and keys to tables | Not built. Useful as an index if we go relational later |
| Existing_vs_Target_Schema_Comparison | SAT-Suite launch tables | Not built. Additive, but written against 4 migrations |
| SATPrep_Initial_Database_Migration_Plan | Apply 4 files, then `20261117000001..4` | Out of date: there are 7 files now, and the content must be redone |
| SAT_Suite_Implementation_Roadmap | Decisions D-1 to D-7, phases 0–7 | Not built. Product work went multi-exam first |
| SAT_Suite_Screen_Database_Integration | SAT screen data sources | Partly matches, for SAT only |
| Screen_Database_Mapping | 36 actions mapped to tables and RPCs | Partly matches. It lacks family, reports, guest mode and non-SAT practice. `setEnrolment` exists in backend.js but nothing calls it |
| Supabase_Migration_Audit | Audit of migrations 1–4, checks Q0–Q15 | Partly matches. family.sql redefines `can_sync`, `handle_new_user` and `strip_auth_profile`, so the expected counts are now wrong |
| Universal_Exam_Domain_Model | The pack split three ways, taxonomy vs syllabus, variants as exams | Partly in spirit: R-6, R-9, D7 and D8 match; D1–D5 aren't done |
| Universal_Practice_Engine_Architecture | One session engine, `question_attempts`, session RPCs | Differs. There are three runners (SAT, `core/runner.js`, `core/mock.js`), scoring runs on the client, and nothing is kept per attempt |

## Key conflicts

1. **Relational attempts vs static content plus synced keys.**
   - The database has no `questions` table, so foreign keys to questions would need a registry loaded at each content build.
   - Moving to server-authoritative rows means redesigning offline-first sync, not just relocating it.
2. **"Exam" means two things.**
   - In the code, exam = pack id (`activeExam`, `child_profiles.exams`, `exam_requests`, routes such as `/jee-main/`).
   - In the docs, exam ≠ pack (`psat-8-9`, `exam_versions`).
   - A `public.exams` table with other ids would collide with every place that uses "exam" for a pack id.
   - Status values differ too: `soon` in pack.json, `hidden` in SQL and the docs.
3. **Clashes with the existing migrations.**
   - New RPCs must use family.sql's `can_sync`, which refuses parents.
   - New per-student tables need parent read policies.
   - Don't point sessions at `enrolments` with cascade: `enrolments_delete_own` would let a student wipe their history.
   - `profiles.active_exam_id` would add a fourth active-exam source.
   - `progress_key_ok` is shared across three files and checked by parity tests.
4. **Risks to saved progress.**
   - Retiring keys (M7) would drop offline clients' unsynced writes.
   - Turning variants into exams must map on the server only (`legacy_variant`), never on the device.
   - Mocks are device-only today; `practice_sessions` would fix that.
   - A backfill must apply the SAT ID renames first.

## Good ideas to adopt

- **`practice_sessions`:** one row per finished set or mock, with a client UUID as the idempotency key, counts only. This also makes mocks sync across devices.
- **Split "variant" and "stage"** (R9, R10) in naming before enrolments are written.
- **Snapshots on stored results:** rev, marking scheme and IRT parameters (R-8).
- **The daily report:** a set-based SQL query with paging and fan-out of the sends.
- **Explicit `service_role` grants and a paired revert script** for each new migration (audit F-2).
- **Run the read-only inspection (Q0–Q15)** on the dev project before pushing anything.
- **Track the compliance questions:** attempt-level data about minors (Q1/U4) and bookmarks (Q12).

## Recommended path

1. **Docs (Hemant):**
   - add a status banner to each doc;
   - update the Audit and Initial Migration Plan for 7 migrations, the new `can_sync` and the family RLS;
   - update the Screen Inventory.
2. **Decide what "exam" means (owner + Hemant).** Recommendation: the pack id stays the exam key, and SAT variants stay a field mapped on the server.
3. **One active-exam source.** `xp.pf.enrol.activeExam` becomes canonical; `set_enrolment` mirrors it to `profiles.active_pack`, and the picker calls `setEnrolment`. First add enrolments to `exportMyData` and update the privacy notice.
4. **Fix the daily report** with the set-based query (independent of everything else).
5. **Add `practice_sessions` (counts only)** as one new migration: the `can_sync` consent gate, a parent read policy, no delete grant, and an FK to `auth.users` with cascade (not to enrolments). Keep the local keys (dual-write). Needs owner and compliance sign-off.
6. **Hold `question_attempts`** until compliance and the owner decide about per-question answers for minors.
7. **Defer** the universal catalogue, the read switch (M6) and key retirement (M7) until payments or teacher dashboards.

## Decisions needed

- **Owner:**
  - step 2;
  - payments per exam or per bundle (U5);
  - attempt-level data (Q1, Q2);
  - whether one runner (D6) is worth refactoring three working runners.
- **Hemant:** rebase steps 1 and 5 on the 7 current migrations and the family RLS.
