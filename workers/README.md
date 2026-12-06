# ExamStdy content agents (Render cron jobs)

Four cron jobs build question content every night with the repo's own agents
(`.claude/agents/xp-*.md`) through the Claude Agent SDK, and publish it only
after you approve it in the admin dashboard.

| Job | When (India time) | What it does | AI |
| --- | --- | --- | --- |
| `prioritise` | 01:00 | Ranks chapters (traffic per exam, open problem reports, learners' accuracy, chapter weights, coverage gaps) and new exams from the request queue; writes `content_priorities`; checks up to 3 new exam requests on the web (real public exam with an official syllabus?) and moves them to building or rejected | one short call, plus one per request |
| `build` | 01:30 (after prioritise) | For the top priorities, while the daily cap allows: author, blind solver, fact-checker (factual banks), quality reviewer, copyright reviewer, at most 2 fix rounds, the validator and build checks. Stores the batch as a git patch with its SHA-256 in Supabase, waiting for approval. New exams start with the exam-pattern analyst. **Never pushes** | yes (most of the spend) |
| `digest` | 07:00 | One email to admin@examstdy.com: batches waiting, 2 sample questions each, AI spend against the cap, top priorities, exam requests checked, failed publishes, and a link to the Approvals tab. No approve links. Nothing new: no email (set `DIGEST_SEND_EMPTY=1` for a short note) | none |
| `publish` | every 15 minutes | For batches you approved: checks the stored patch against its pinned SHA-256, applies **only that patch** onto `production` and, separately, onto `phase-4c` (production never receives anything else from phase-4c), marks the items approved by owner, rebuilds `content-dist/`, runs the checks, bumps versions, and pushes both in one atomic push (never forced), after confirming it still holds the publish lease. Closes the batch's reports; a new exam's request goes live once the site serves its path. Any failure: the batch shows as failed with the reason and nothing is pushed | none |

**You approve only in the dashboard:** https://examstdy.com/admin.html#approvals
(admin sign-in, with your two-step code once two-step sign-in is set up).
Approve publishes within 15 minutes. Reject needs a note; the next build gives
it to the author. A new exam's batch asks for the name to show for the exam.
The agents can't approve anything: the database accepts approval only from
your admin session. What you review is frozen: the patch, its hash, the
items and the samples can't change after the batch is made, and publish
ships exactly that patch.

## How the agents are kept away from secrets

- Each job is two phases. The **agents** (Claude Code via the Agent SDK) run
  as their own Linux users (`agent`; the blind solver as `solver`) in a
  scratch copy of the repo with no `.git`, no `workers/`, and everything
  read-only except the folders the step writes. They have **no shell** (no
  Bash; only Read, Write, Edit, Grep, Glob and, where their definition has
  them, WebSearch and WebFetch) and **no secret in their environment**: not
  even the Anthropic key, which a proxy inside the job adds to their API calls.
- The **harness** (root, holding the secrets) takes only item files
  (`content/<bank>/*.jsonl`), reports, and a new exam's `pack.json` and
  `facts.md` from the scratch copy, after checking every path (no symlinks,
  no `..`, no `.git`/`tools/`/`.claude`, size limits, no deletions). It puts
  them into its own fresh clone and runs that clone's own tools. Nothing an
  agent wrote is ever run.
- The blind solver works in a folder holding only the keyless items, as a
  user that can't read the author's copy.
- The scratch copy holds only the batch's bank, the packs it serves, the
  question schema and the agents' definitions: no ops/, docs/, reports/,
  marketing/ or tools/. WebFetch may reach only an allowlist of hosts
  (official and reference sources, and the prep sites the copyright reviewer
  checks; `WEBFETCH_DOMAINS` to change it); this machine, private ranges and
  any other host are refused.
- A new exam's `pack.json` must pass a strict schema (only key paths the
  existing packs use, ids and names from a fixed character set, no `<`, `>`,
  backticks or code-like sequences, numbers in range) or the batch is
  refused; publish checks it again. Generated `pack.js` files never contain
  pack data outside JSON, and the tools don't execute generated packs.
- The repo's validators and build tools run as a third user, `runner`, with
  an environment built from nothing. The Anthropic proxy only answers
  requests carrying a random per-job header; each user has its own TMPDIR;
  git gets its token through the environment, never the command line.
- The Approvals tab shows every file in a batch and, for a new exam, its
  whole `pack.json`.

## Setup (once)

1. **Database:** run `supabase/migrations/20261120000001_content_agents.sql`
   in the examstdy-prod SQL editor (after the migrations before it).
2. **Anthropic:** create an API key at console.anthropic.com for the workspace
   you want billed, and set a monthly spend limit there too (a second guard
   besides `DAILY_BUDGET_USD`).
3. **Two GitHub tokens** (github.com > Settings > Developer settings >
   Personal access tokens > Fine-grained tokens > Generate new token), both
   with Resource owner = the account that owns `adi-roxx11/satprep`,
   Repository access = **Only select repositories** > `adi-roxx11/satprep`,
   and an expiry of up to a year (put renewal reminders in your calendar):
   - `GITHUB_TOKEN` for **publish only**: Repository permissions >
     **Contents: Read and write** (Metadata: Read-only is added). Nothing else.
     If `production` or `phase-4c` have branch protection that blocks pushes,
     allow this token.
   - `GITHUB_READ_TOKEN` for prioritise and build: **Contents: Read-only**.
     The repository is private, so they need it to clone; they can't push.
     The services that run AI never hold a token that can write to GitHub.
4. **Resend:** an API key with sending access for the examstdy.com domain
   (the one the Edge Functions use is fine, or a new one named "content agents").
5. **Render:** Dashboard > **New > Blueprint** > connect `adi-roxx11/satprep` >
   **Blueprint path: `workers/render.yaml`** > Apply. It creates four cron jobs
   (`examstdy-agents-prioritise`, `-build`, `-digest`, `-publish`) and asks for
   the secrets each needs. Paste:
   - `ANTHROPIC_API_KEY` (prioritise, build)
   - `GITHUB_READ_TOKEN` (prioritise, build: read only)
   - `GITHUB_TOKEN` (publish only: read and write)
   - `SUPABASE_URL` = `https://oegcdncigoicbfofmocl.supabase.co` (all four)
   - `SUPABASE_SERVICE_ROLE_KEY` (all four; Supabase > Project settings > API)
   - `RESEND_API_KEY` (digest)

   Plain settings already in the file: `CONTENT_MODEL=claude-opus-5-5`,
   `DAILY_BUDGET_USD=10`, `DIGEST_TO=admin@examstdy.com`, `REPO=adi-roxx11/satprep`.
   The root `render.yaml` (the static site `examstdy`) is not changed.
6. **First run by hand:** in Render open `examstdy-agents-prioritise` >
   Trigger Run, then `examstdy-agents-build`. Watch the logs; a batch appears
   in the Approvals tab when the build finishes.

**Focus (owner, 2026-12-06):** the night builder works on the Maharashtra
scholarship exams only (msse-4 and msse-7: the msse-math, msse-intel, msse-mr
and msse-en banks), and nothing else (before: UPSC and MPSC first, GRE second,
NEET and JEE Main a small share, 2026-11-21).
`FOCUS_WEIGHTS` (prioritise; JSON, default `{"msse-4":1,"msse-7":1}`; a value
set on Render overrides the default, so remove an old one there)
multiplies each chapter's score by the largest weight of the packs it serves;
0, or a pack not in the map, drops it. `NEW_EXAMS` (prioritise and build;
default `off`): exam requests are still checked, but a real exam stays
`queued` with the reason "on hold: current focus is the Maharashtra scholarship exams"
(the requester still sees "queued"), isn't checked again, and no new-exam
batch is built. Set `NEW_EXAMS=on` to build new exams again. Run
`supabase/migrations/20261121000001_exam_hold.sql` first (it lets a queued
request keep that reason). The digest shows the focus line.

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

The image runs the harness as root and drops each agent to its own user with
`setpriv` (util-linux), which Render's Docker runtime allows; the build job
refuses to run agents if it can't (`AGENT_ISOLATION=uid`).

If the build job's logs show it running out of memory (the agent process
can need about 1 GB), change its `plan` to `standard` (2 GB, $0.00058 a
minute: about $1.60 a month for the build job).

## How the daily cap works

- Before every agent step the job **reserves** that step's maximum in the
  database (`agent_reserve`). The database refuses the reservation when
  today's spend plus every open reservation plus this one would pass
  `DAILY_BUDGET_USD`, atomically across jobs. After the step the reservation
  is settled to its actual cost (the Agent SDK's `total_cost_usd`). A step
  that crashes or times out leaves its reservation counted at the maximum.
  A dry run with real Claude reserves too: it costs money.
- The step runs with the SDK's `maxBudgetUsd` set to that maximum (what is
  left minus `BUDGET_HEADROOM_USD`, $0.75, at most `STEP_MAX_USD`), because
  the SDK stops only after the response that crosses the cap. A step that
  hits its budget abandons that batch.
- A batch needs at least `BUILD_MIN_ITEM_USD` left to start. Prioritise and
  build never overlap (build waits for prioritise's lease).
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
writes nothing outside it: no Supabase writes (logged as "would ..."; with
real Claude, the spend reservations are still made), no email (written to a
file), no push to GitHub. With `REPO_URL` set to a local
path (a test fixture) it pushes to that fixture only. `MOCK_CLAUDE=1` makes no
Anthropic calls. SQL tests: `node tests/content-agents-sql-test.js`; the tab:
`node tests/admin-dashboard-test.js`.
