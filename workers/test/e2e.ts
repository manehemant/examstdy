/*
 * End to end, MOCK_CLAUDE=1 and --dry-run, against a local fixture: a bare
 * git repository made from this repo's origin/phase-4c and origin/production
 * (REPO_URL, a local path: the dry run pushes only there) and a JSON database
 * (FIXTURE). Runs the four jobs as Render would, one after another:
 *   prioritise -> priorities written, two exam requests triaged (one building,
 *                 one rejected), the rationale call made
 *   build      -> batches made through the whole pipeline on content/<date>-...
 *                 branches (author, blind solver with the clone locked, quality,
 *                 copyright, fact-check for factual banks, one fix round, an item
 *                 left out), pending approval; nothing approved by an agent
 *   (the owner approves one batch and rejects another, as admin_decide_batch would)
 *   digest     -> the email rendered (dry run: to a file), no approve links
 *   publish    -> the approved batch merged into phase-4c and production of the
 *                 fixture repo, items approved by owner, content-dist rebuilt,
 *                 reports closed; the rejected batch untouched
 *   build (cap) -> with DAILY_BUDGET_USD below today's spend: nothing starts
 *   node dist/test/e2e.js       (from workers/, after npm run build)
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { makeDeps, JOB_FNS } from "../src/cli.js";
import { FixtureDb, emptyFixture } from "../src/db.js";
import { MockClaude } from "../src/mock-claude.js";
import { istDay } from "../src/util.js";

let pass = 0, fail = 0;
const check = (ok: unknown, name: string, detail?: unknown) => {
  if (ok) { pass++; console.log("  PASS " + name); } else { fail++; console.log("  FAIL " + name + (detail !== undefined ? "  " + JSON.stringify(detail).slice(0, 600) : "")); }
};
const sh = (cwd: string, ...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 << 20 }).trim();

async function main() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const root = path.resolve(here, "../../..");           // workers/dist/test -> repo
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "examstdy-e2e-"));
  const origin = path.join(tmp, "origin.git");
  const p4c = sh(root, "rev-parse", "origin/phase-4c"), prod = sh(root, "rev-parse", "origin/production");
  execFileSync("git", ["init", "-q", "--bare", origin]);
  sh(root, "push", "-q", origin, `${p4c}:refs/heads/phase-4c`, `${prod}:refs/heads/production`, `${p4c}:refs/heads/master`);
  sh(origin, "symbolic-ref", "HEAD", "refs/heads/master");
  console.log("  info fixture repo " + origin + " (phase-4c " + p4c.slice(0, 8) + ", production " + prod.slice(0, 8) + ")");

  const fixture = path.join(tmp, "db.json");
  const data = emptyFixture();
  data.signals.exam_traffic = [{ exam: "neet", views: 800, sessions: 120 }, { exam: "upsc-pre", views: 300, sessions: 60 }, { exam: "jee-main", views: 200, sessions: 40 }];
  data.exam_build_requests = [
    { id: "11111111-1111-4111-8111-111111111111", name: "CUET UG", name_norm: "cuet ug", status: "queued", requests: 12, pack_id: null, created_at: new Date().toISOString() },
    { id: "22222222-2222-4222-8222-222222222222", name: "Fake Exam XYZ", name_norm: "fake exam xyz", status: "queued", requests: 1, pack_id: null, created_at: new Date().toISOString() },
  ];
  fs.writeFileSync(fixture, JSON.stringify(data));
  const env = { ...process.env, MOCK_CLAUDE: "1", FIXTURE: fixture, REPO_URL: origin, WORK_DIR: path.join(tmp, "work"), DAILY_BUDGET_USD: "10", BUILD_MIN_ITEM_USD: "2",
    MAX_BATCHES_PER_NIGHT: "2", MOCK_STEP_COST_USD: "0.30", GITHUB_TOKEN: "", SUPABASE_URL: "", SUPABASE_SERVICE_ROLE_KEY: "", RESEND_API_KEY: "", ANTHROPIC_API_KEY: "" };
  const db = () => new FixtureDb(fixture);
  const runJob = async (job: keyof typeof JOB_FNS, extra: Record<string, string> = {}) => {
    const deps = makeDeps(job, true, { ...env, ...extra }, true);
    const t0 = Date.now();
    const out = await JOB_FNS[job](deps);
    console.log(`  info ${job}: ${out.status} in ${Math.round((Date.now() - t0) / 1000)} s: ${out.summary.slice(0, 300)}`);
    return { out, deps, mock: deps.claude as MockClaude };
  };

  // ── prioritise ──
  const p = await runJob("prioritise");
  const d1 = db().data;
  const today = istDay();
  const pri = d1.content_priorities.filter(x => x.day === today);
  check(p.out.status === "ok" && pri.length === 10 && pri[0].rank === 1 && pri.every(x => x.rationale.length > 0), "prioritise: 10 ranked priorities with rationales", pri.map(x => x.chapter || x.kind));
  check(p.mock.calls.some(c => c.label === "rationale") && p.mock.calls.filter(c => c.label === "triage").length === 2, "prioritise: one rationale call, one triage call per queued request");
  const reqs = d1.exam_build_requests;
  check(reqs[0].status === "building" && reqs[0].pack_id === "cuet-ug" && reqs[1].status === "rejected", "triage: the real exam is building (pack cuet-ug), the fake one rejected with a reason", reqs);
  check(d1.agent_runs[0].job === "prioritise" && d1.agent_runs[0].dry_run === true && d1.agent_runs[0].status === "ok" && d1.agent_runs[0].cost_usd > 0, "prioritise: its agent_runs row (dry run, cost)", d1.agent_runs[0]);

  // The request triaged tonight is a candidate from the next ranking on (a re-run the same day replaces the open list).
  const p2 = await runJob("prioritise");
  const pri2 = db().data.content_priorities.filter(x => x.day === today && x.status === "open");
  check(p2.out.status === "ok" && pri2.length === 10 && pri2[0].kind === "new-exam" && db().data.content_priorities.filter(x => x.status === "skipped").length === 10,
    "prioritise again: the accepted request ranks first; the earlier open list is replaced", pri2.map(x => x.chapter || x.kind));

  // ── build ──
  const b = await runJob("build");
  const d2 = db().data;
  const batches = d2.content_batches;
  check(b.out.status === "ok" && batches.length >= 1, "build: batch(es) made", b.out.summary);
  const labels = b.mock.calls.map(c => c.label);
  check(["author", "solver", "quality", "copyright", "fix"].every(l => labels.includes(l)), "build: author, blind solver, quality, copyright and a fix round ran", labels);
  const solverCall = b.mock.calls.find(c => c.label === "solver")!;
  check(solverCall && !solverCall.inRepo && !solverCall.cwd.includes("build-") && solverCall.agent === "xp-item-solver", "build: the solver ran outside the clone (its own scratch folder, definition via `agents`)", solverCall && solverCall.cwd);
  const authorCall = b.mock.calls.find(c => c.label === "author")!;
  check(authorCall.inRepo && authorCall.agent === "xp-content-author" && authorCall.tools.includes("WebSearch") && authorCall.model === "claude-opus-5-5", "build: the author is the repo's xp-content-author (project settings), on CONTENT_MODEL", { tools: authorCall.tools, model: authorCall.model });
  for (const bt of batches) {
    const branchSha = sh(origin, "rev-parse", "refs/heads/" + bt.branch);
    const files = sh(origin, "diff", "--name-only", p4c, branchSha).split("\n");
    const outside = files.filter(f => !/^(content\/|reports\/content\/|packs\/)/.test(f));
    const items = files.filter(f => f.endsWith(".jsonl") && f.startsWith("content/")).flatMap(f => sh(origin, "show", `${branchSha}:${f}`).split("\n").filter(Boolean).map(l => JSON.parse(l)));
    const added = items.filter((it: { id: string }) => (bt.summary.item_ids || []).includes(it.id));
    check(bt.status === "pending_approval" && /^content\/\d{4}-\d{2}-\d{2}-/.test(bt.branch) && branchSha === bt.head_sha, `build ${bt.branch}: pending approval, pushed to the fixture, head recorded`);
    check(outside.length === 0, `build ${bt.branch}: only content/, reports/content/ (and the new pack) changed`, outside);
    check(added.length > 0 && added.every((it: { review: { status: string } }) => it.review.status === "reviewed"), `build ${bt.branch}: its items are reviewed, none approved`, added.map((it: { review: { status: string } }) => it.review.status));
    check(!items.some((it: { review: { status: string; log: { by: string; to: string }[] } }) => it.review.log.some(e => e.to === "approved" && e.by !== "owner")), `build ${bt.branch}: no approval by an agent anywhere in its files`);
    check((bt.summary.excluded || []).some(x => /always-wrong|blind solver/.test(x.reason)) && (bt.summary.fix_rounds || 0) >= 1, `build ${bt.branch}: the always-wrong item left out after the fix rounds; the fixed one kept`, bt.summary.excluded);
    check(bt.samples.length > 0 && bt.samples.length <= 5 && bt.solver_agreement !== null && bt.cost_usd > 0 && !!bt.log_url && Number(bt.tokens.input) > 0, `build ${bt.branch}: samples, solver agreement, cost, tokens and log location`, { a: bt.solver_agreement, c: bt.cost_usd, log: bt.log_url });
  }
  const newExam = batches.find(x => x.kind === "new-exam");
  const chapter = batches.find(x => x.kind === "chapter");
  check(!!newExam && newExam.pack_id === "cuet-ug" && d2.exam_build_requests[0].status === "review", "build: the new exam got the pattern analyst, a pack and a first chapter; its request is in review", newExam && newExam.summary);
  check(!!chapter, "build: a chapter batch from the top priorities");
  check(fs.statSync(path.join(env.WORK_DIR, "build-" + (chapter ? chapter.chapter!.replace(/[^a-z0-9]+/g, "-") : "x"))).mode & 0o700, "build: the clone is readable again after the blind solve");

  // ── the owner decides (admin_decide_batch) ──
  const owner = db();
  if (chapter) owner.adminDecide(chapter.id, "approve", "Looks right", null);
  if (newExam) owner.adminDecide(newExam.id, "reject", "Start CUET with the quantitative section, not general studies", null);

  // ── digest ──
  owner.data.content_batches.push({ ...batches[0], id: "33333333-3333-4333-8333-333333333333", branch: "content/2026-01-01-fixture-pending", status: "pending_approval", decided_at: null, decision_note: null });
  fs.writeFileSync(fixture, JSON.stringify(owner.data));
  const dg = await runJob("digest");
  const html = fs.existsSync(String((dg.out.data || {}).file)) ? fs.readFileSync(String(dg.out.data!.file), "utf8") : "";
  check(dg.out.status === "ok" && /1 content batch to approve/.test(String(dg.out.data!.subject)) && html.includes("admin.html#approvals") && html.includes("Exam requests checked") && !/[?&](approve|batch|token)=/.test(html),
    "digest: written (dry run), one pending batch, triage listed, the Approvals link and no approve links", dg.out.data);
  const fx = db(); fx.data.content_batches = fx.data.content_batches.filter(x => x.id !== "33333333-3333-4333-8333-333333333333"); fs.writeFileSync(fixture, JSON.stringify(fx.data));

  // ── publish ──
  const pb = await runJob("publish");
  const d3 = db().data;
  const pub = d3.content_batches.find(x => chapter && x.id === chapter.id)!;
  const rej = d3.content_batches.find(x => newExam && x.id === newExam.id);
  check(pb.out.status === "ok" && pub.status === "published" && /^[0-9a-f]{40}$/.test(pub.published_commit || ""), "publish: the approved batch is published", { s: pb.out.summary, st: pub.status, r: pub.fail_reason });
  const prodNow = sh(origin, "rev-parse", "refs/heads/production"), p4cNow = sh(origin, "rev-parse", "refs/heads/phase-4c");
  check(prodNow === pub.published_commit && sh(origin, "merge-base", "--is-ancestor", pub.head_sha!, prodNow) === "" && sh(origin, "merge-base", "--is-ancestor", p4cNow, prodNow) === "", "publish: production (fixture) holds phase-4c and the batch, by merge commits");
  const shipped = (pub.summary.item_ids || []).map(id => { const f = sh(origin, "grep", "-l", id, p4cNow, "--", "content-dist").split("\n")[0]; return !!f; });
  check(shipped.length > 0 && shipped.every(Boolean), "publish: the batch's items are in content-dist on phase-4c", shipped);
  const logLine = sh(origin, "log", "-1", "--format=%B", p4cNow);
  check(/owner approves/.test(logLine) && /Co-Authored-By: Claude/.test(logLine), "publish: the content commit names the owner's approval", logLine.split("\n")[0]);
  const items = sh(origin, "show", `${p4cNow}:content/${pub.bank}/${pub.chapter!.replace(pub.bank + ".", "")}.jsonl`).split("\n").filter(Boolean).map(l => JSON.parse(l));
  const mine = items.filter((it: { id: string }) => (pub.summary.item_ids || []).includes(it.id));
  check(mine.every((it: { review: { status: string; log: { by: string; to: string }[] } }) => it.review.status === "approved" && it.review.log.some(e => e.to === "approved" && e.by === "owner")), "publish: items approved by owner (review log), with the dashboard decision as the spot check");
  check(!!rej && rej.status === "rejected" && sh(origin, "branch", "--list").split("\n").some(l => l.includes(rej.branch)), "publish: the rejected batch is untouched (branch kept for the next author)");
  check(d3.agent_runs.length === 5 && d3.agent_runs.every(r => r.finished_at && r.dry_run), "every job logged an agent_runs row", d3.agent_runs.map(r => [r.job, r.status]));

  // ── the cap ──
  const spent = await db().spend(today);
  const capped = await runJob("build", { DAILY_BUDGET_USD: "0.5" });
  check(capped.out.status === "skipped" || capped.out.status === "budget" || /Stopped/.test(capped.out.summary), "build with the cap below today's spend starts nothing", capped.out.summary);
  check(!capped.mock.calls.length, "build under the cap: no agent call", capped.mock.calls.map(c => c.label));
  console.log(`  info dry-run spend in the fixture: $${spent.toFixed(2)} (dry runs don't count toward the cap)`);

  console.log(`\n${pass} passed, ${fail} failed`);
  if (!process.env.KEEP_E2E) fs.rmSync(tmp, { recursive: true, force: true }); else console.log("  info kept " + tmp);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
