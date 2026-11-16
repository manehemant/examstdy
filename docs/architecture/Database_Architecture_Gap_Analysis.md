# Database Architecture Gap Analysis

Part 8 of 8. This document summarises the gaps between what the application does, what the database stores, and what the platform plan needs, then lists the assumptions and the questions that need an owner decision before implementation.

## 1. Summary

| Area | Current state | Gap | Severity |
|---|---|---|---|
| Attempt-level data | Not stored anywhere (`handleSubmit()` only updates aggregates) | No per-question history for analytics, IRT calibration, parent reports, teacher views or audits | **High** |
| Practice sessions | In memory only | No record of what was practised; results are lost when the screen closes | **High** |
| Server visibility of learning data | One opaque JSONB document per localStorage key (`progress`) | The server can't query progress; reports depend on a client-built `_digest` | **High** |
| History retention | Caps: 20 tests, 400 days, 3000 seen per section, 60 plan days, 20-answer topic window | Silent loss of history by design | Medium |
| Write efficiency | Whole-document rewrite per change; 2-6 RPCs per answer batch; 60 s polling per tab | Write amplification; TOAST churn; cost grows with active tabs | Medium |
| Daily report job | N+1 queries, timezone filtered in JavaScript, sequential sends, one invocation | Times out at scale; students past the timeout get no report | **High** (at scale) |
| Enrolments | Table and RPCs exist; app uses `sat-prep-profile.test` instead | Two models for the same fact | Medium |
| Entitlements and payments | Table exists, unused; question content public | Paid packs can't be enforced (content downloadable without auth) | **High** before E2.6 |
| Catalogue in the database | `packs`, `banks` only | No topics or questions to reference; no FK integrity for IDs in progress data | Medium |
| Grade | Two copies, server copy stale | Inconsistent data | Low |
| Consent, contacts, links, retention | Solid, tested | No gap | — |

## 2. Features with no database persistence

| Feature | Where it lives | Impact |
|---|---|---|
| Practice set (session) | memory (`currentQuestions`, `qStates`, `sessionStats`) | No session history; plan completion is only inferred |
| Per-question answers in practice | memory (`answerHistory`) | No attempt history |
| Time per question | not measured in practice | No pacing analytics |
| Hint use per question | memory; only a total in `stats.hints` | Can't tell which items needed hints |
| Flags and strike-outs in practice | memory | Minor (UI aids) |
| Session insights | recomputed, discarded | Minor |
| Desktop layout, calculator | device only (intended) | None |

## 3. Tables not used by the application

| Table / column | Status | Recommendation |
|---|---|---|
| `enrolments` | No caller (`backend.js` comment: "nothing in the app calls them yet") | Start using it (migration M4/M5) |
| `entitlements` | No writer or reader | Wire up in E2.6 with `plans` and `payments` |
| `packs`, `banks` | Used only by `progress_key_ok()` | Becomes the catalogue root |
| `profiles.locale`, `profiles.active_pack` | Always null | Decide `active_pack` vs `enrolments.active` (normalisation doc, R6) |
| `profiles.grade` | Written at sign-up, read once | Make it canonical |
| `consent_ages` | Server copy of `consent.js` | Keep (generated) |

## 4. Database tables with no UI workflow

These are by design. There's no user screen; Edge Functions and cron use them.
- `card_refunds` (Stripe refund retries and alerts)
- `link_requests` (rate limit)
- `consent_records` (legal proof)
- `report_log` (read only by export and the report job)

## 5. Scalability and performance notes for the proposed model

| Topic | Note |
|---|---|
| `question_attempts` growth | About 20-60 rows per active student per day. At 100k students that's roughly 1-5M rows/day. Use hash partitioning by `user_id`, or range by `answered_at` (monthly), from day one; BRIN on `answered_at`; keep row width small (no content copies) |
| Hot aggregates | `student_topic_performance` and `daily_activity` are updated in the same transaction as the attempts. Row-level contention is per student only |
| Batching | One RPC per finished set (not per answer) keeps request count close to today's, and far below "one per key per change" |
| Daily report | Replace the scan with a set-based query: due students = `profiles` where `extract(hour from now() at time zone timezone) = 7` (with an index on the consent status), joined to confirmed contacts, `v_report_day` and `auth.users`, paged; fan out sends through a queue (pgmq) or per-page invocations; Resend batch API |
| Static content | Unchanged (CDN and offline). For paid packs: signed URLs from an Edge Function that checks `entitlements` |
| RLS cost | Policies use `user_id = (select auth.uid())` (initplan-cached, as today); indexes lead with `user_id` |

## 6. Open questions for the owner and architects

| # | Question | Why it matters | Recommendation |
|---|---|---|---|
| Q1 | Is attempt-level history allowed under the current privacy notice and consent version? | New data kind about minors | Compliance review before M4; likely a notice update and a `CONSENT_NOTICE_VERSION` bump |
| Q2 | Should time per question be measured? | New data kind; useful for pacing | Yes, coarse (rounded seconds), if Q1 allows |
| Q3 | Retention for attempts? | Storage and minimisation | Life of the account (already deleted after 24 months inactive), or a fixed window (e.g. 3 years) |
| Q4 | Where do coaching rules run: server (SQL/plpgsql port of `coach.js`) or client (payload carries the computed badges, plan and level)? | Duplicated logic vs trusting client-computed values | **Client computes and the server stores** for M4 (no rule duplication; it's the student's own data, so trust is acceptable); revisit if teacher or parent dashboards need authoritative values |
| Q5 | Which `grade` wins when the device and server disagree? | One-time reconciliation | Device value |
| Q6 | Recurring subscriptions or one-off passes? | Determines whether `subscriptions` is needed | Owner decision (E2.6) |
| Q7 | Can minors buy plans, and with what parental involvement? | Payments for children; consent rules | Compliance decision before E2.6 |
| Q8 | Single active pack (`profiles.active_pack`) or several active enrolments? | Removes the R6 duplication | One pointer plus enrolment rows |
| Q9 | Should hidden packs' keys sync? (open in backlog E1.8) | Allowlist policy | Moot after M6; until then follow the compliance decision |
| Q10 | Will teacher or tutor dashboards with sign-in be built? | Changes RLS (access to other students' rows) | If yes, design a `relationships` table and delegated policies now; out of scope here |
| Q11 | Is a parent dashboard wanted, or only email plus the manage page? | Currently absent by design | Keep email; a dashboard would need parent accounts (a new auth model) |
| Q12 | Bookmarks: wanted? | Not implemented, not planned | If yes, a simple `bookmarks(user_id, question_id, created_at)` table |

## 7. Assumptions made in this study

1. The analysis covers `master` at `361e6b5`. Unmerged branches (notably `e18-tour`) may add screens.
2. "Exam selection" today means the SAT variant. Multi-exam selection is E1.8.
3. The demo deployment (`DEMO_MODE: true` in `config.js`) uses the mock backend. Production data volumes are therefore unknown, and the scalability figures are estimates.
4. SAT question content stays in `data/v4` format 3 (frozen during Phase 1, per the platform plan). New banks use format 4 from `tools/build-content.js`.
5. Question IRT parameters for SAT are derived from difficulty and type by configuration (`IRT.itemParams`), not stored per item. Format 4 items may carry `irt` values.
6. The consent, contact and link model is out of scope for change. It's documented here for traceability only.

## 8. Recommended next steps (after approval)

1. Answer Q1, Q4, Q6 and Q8 (they change the design); the others can follow.
2. Prototype M1 (catalogue from the build) and M2 (tables plus projection) on a local Supabase with `tests/phase4c-sql-test.js` patterns: RLS, idempotency and the consent gate.
3. Backfill dry run against an anonymised copy of `progress` (or the golden-master baselines in `tests/golden/baseline/*.json`, which hold realistic localStorage snapshots).
4. Fix the daily-report scan independently. It doesn't depend on the rest of this plan.
