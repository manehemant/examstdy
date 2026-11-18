# ExamStdy content agents (Render cron jobs)

Four cron jobs build question content every night with the repo's own agents
(`.claude/agents/xp-*.md`) through the Claude Agent SDK, and publish it only
after you approve it in the admin dashboard.

| Job | When (India time) | What it does | AI |
| --- | --- | --- | --- |
| `prioritise` | 01:00 | Ranks chapters (traffic per exam, open problem reports, learners' accuracy, chapter weights, coverage gaps) and new exams from the request queue; writes `content_priorities`; checks up to 3 new exam requests on the web (real public exam with an official syllabus?) and moves them to building or rejected | one short call, plus one per request |
| `build` | 01:30 | For the top priorities, while the daily cap allows: author, blind solver, fact-checker (factual banks), quality reviewer, copyright reviewer, at most 2 fix rounds, the validator and build checks; commits the batch on `content/<date>-<bank>-<chapter>` and records it as waiting for approval. New exams start with the exam-pattern analyst | yes (most of the spend) |
| `digest` | 07:00 | One email to admin@examstdy.com: batches waiting, 2 sample questions each, AI spend against the cap, top priorities, exam requests checked, failed publishes, and a link to the Approvals tab. No approve links. Nothing new: no email (set `DIGEST_SEND_EMPTY=1` for a short note) | none |
| `publish` | every 15 minutes | For batches you approved: merges the branch into `phase-4c`, marks the items approved by owner, rebuilds `content-dist/`, runs the checks, bumps versions, merges `phase-4c` into `production` and pushes both in one atomic push (never forced). Closes the batch's reports; a new exam's request goes live once the site serves its path. Any failure: the batch shows as failed with the reason and nothing is pushed | none |

**You approve only in the dashboard:** https://examstdy.com/admin.html#approvals
(admin sign-in, with your two-step code once two-step sign-in is set up).
Approve publishes within 15 minutes. Reject needs a note; the next build gives
it to the author. A new exam's batch asks for the name to show for the exam.
The agents can't approve anything: the database accepts approval only from
your admin session.

## Setup (once)

1. **Database:** run `supabase/migrations/20261120000001_content_agents.sql`
   in the examstdy-prod SQL editor (after the migrations before it).
2. **Anthropic:** create an API key at console.anthropic.com for the workspace
   you want billed, and set a monthly spend limit there too (a second guard
   besides `DAILY_BUDGET_USD`).
3. **GitHub token:** github.com > Settings > Developer settings > Personal
   access tokens > Fine-grained tokens > Generate new token:
   - Resource owner: the account that owns `adi-roxx11/satprep`;
   - Repository access: **Only select repositories** > `adi-roxx11/satprep`;
   - Repository permissions: **Contents: Read and write** (Metadata: Read-only
     is added automatically). Nothing else.
   - Expiration: up to a year; put a reminder in your calendar to renew it.
   If `production` or `phase-4c` have branch protection that blocks pushes,
   allow this token (or the publish job will report "push rejected").
4. **Resend:** an API key with sending access for the examstdy.com domain
   (the one the Edge Functions use is fine, or a new one named "content agents").
5. **Render:** Dashboard > **New > Blueprint** > connect `adi-roxx11/satprep` >
   **Blueprint path: `workers/render.yaml`** > Apply. It creates four cron jobs
   (`examstdy-agents-prioritise`, `-build`, `-digest`, `-publish`) and asks for
   the secrets each needs. Paste:
   - `ANTHROPIC_API_KEY` (prioritise, build)
   - `GITHUB_TOKEN` (prioritise, build, publish)
   - `SUPABASE_URL` = `https://oegcdncigoicbfofmocl.supabase.co` (all four)
   - `SUPABASE_SERVICE_ROLE_KEY` (all four; Supabase > Project settings > API)
   - `RESEND_API_KEY` (digest)

   Plain settings already in the file: `CONTENT_MODEL=claude-opus-5-5`,
   `DAILY_BUDGET_USD=10`, `DIGEST_TO=admin@examstdy.com`, `REPO=adi-roxx11/satprep`.
   The root `render.yaml` (the static site `examstdy`) is not changed.
6. **First run by hand:** in Render open `examstdy-agents-prioritise` >
   Trigger Run, then `examstdy-agents-build`. Watch the logs; a batch appears
   in the Approvals tab when the build finishes.

Optional settings (Render > the job > Environment): `DIGEST_SEND_EMPTY=1`,
`BATCH_SIZE` (items per batch, default 10), `MAX_BATCHES_PER_NIGHT` (2),
`TRIAGE_MAX` (3), `USD_INR` (88, for the Money tab's rupee figure),
`STEP_MAX_USD` (3, one agent step's cap), `BUILD_MIN_ITEM_USD` (4, the least
left under the cap to start a batch), `DIGEST_FROM`.

## Expected Render cost

Render bills cron jobs per running minute; the pricing page lists the
**starter** instance (0.5 CPU, 512 MB) at **$0.00016 a minute**. Rough month:
build about 90 min a night (2,700 min, about $0.45), publish 2,880 short runs
(about 1,500 min, $0.25), prioritise and digest a few minutes a day (under
$0.05). That is about **$1 a month of compute**; if your Render plan has a
minimum per cron job (older pricing had $1 a job a month), about **$4 a month**.
The AI spend is separate: at most $10 a day (`DAILY_BUDGET_USD`), so at most
about $300 a month, shown in the dashboard's Money tab under AI.

If the build job's logs show it running out of memory (the agent process
can need about 1 GB), change its `plan` to `standard` (2 GB, $0.00058 a
minute: about $1.60 a month for the build job).

## How the daily cap works

- Spend is the Agent SDK's estimate per agent step (`total_cost_usd`), saved
  on the job's `agent_runs` row after every step. Today's spend is the sum of
  today's runs (India day) across all four jobs.
- No job starts AI work once today's spend reaches `DAILY_BUDGET_USD`; a batch
  needs at least `BUILD_MIN_ITEM_USD` left to start.
- Every agent step runs with the SDK's `maxBudgetUsd` set to what is left
  minus a headroom (`BUDGET_HEADROOM_USD`, $0.75), because the SDK stops only
  after the response that crosses the cap. A step that hits its budget
  abandons that batch: nothing half-done is pushed.
- The day's spend is copied into the cost ledger (`cost_entries`, category AI,
  source "Anthropic (content agents)", one row a day, in rupees at `USD_INR`).
  These are estimates; Anthropic's console has the real bill.

## Development

```
cd workers
npm ci
npm test                 # unit tests: scoring, cap, digest, publish state machine
npm run e2e              # all four jobs, MOCK_CLAUDE=1 --dry-run, on a local fixture repo and database
MOCK_CLAUDE=1 FIXTURE=/tmp/db.json REPO_URL=/path/to/bare.git node dist/src/cli.js prioritise --dry-run
```

`--dry-run` reads (Supabase, or `FIXTURE`), works in a local clone, and
writes nothing outside it: no Supabase writes (logged as "would ..."), no
email (written to a file), no push to GitHub. With `REPO_URL` set to a local
path (a test fixture) it pushes to that fixture only. `MOCK_CLAUDE=1` makes no
Anthropic calls. SQL tests: `node tests/content-agents-sql-test.js`; the tab:
`node tests/admin-dashboard-test.js`.
