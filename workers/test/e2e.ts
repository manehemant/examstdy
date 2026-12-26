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
  const env = { ...process.env, MOCK_CLAUDE: "1", FIXTURE: fixture, REPO_URL: origin, WORK_DIR: path.join(tmp, "work"), DAILY_BUDGET_USD: "40", BUILD_MIN_ITEM_USD: "2",
    MAX_BATCHES_PER_NIGHT: "2", MOCK_STEP_COST_USD: "0.30", NEW_EXAMS: "on", GITHUB_TOKEN: "",
    // The fixture repo is origin/phase-4c's content (no scholarship banks): the earlier focus map, so the run has chapters to rank.
    FOCUS_WEIGHTS: JSON.stringify({ "upsc-pre": 1, "mpsc-pre": 1, gre: 0.6, neet: 0.25, "jee-main": 0.25, "jee-adv": 0, sat: 0 }), SUPABASE_URL: "", SUPABASE_SERVICE_ROLE_KEY: "", RESEND_API_KEY: "", ANTHROPIC_API_KEY: "" };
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
  const packsOf = (x: { packs: string[] }) => x.packs;
  check(pri.every(x => x.kind === "new-exam" || (Number((x.parts as Record<string, number>).focus) > 0 && packsOf(x).some(pk => ["upsc-pre", "mpsc-pre", "gre", "neet", "jee-main"].includes(pk)))) &&
    pri.slice(0, 3).every(x => x.kind === "new-exam" || Number((x.parts as Record<string, number>).focus) === 1),
    "prioritise: every priority is in the focus (parts.focus > 0); the top ones are UPSC/MPSC chapters (focus 1)", pri.map(x => [x.chapter, (x.parts as Record<string, number>).focus]));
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
  check(solverCall && solverCall.runAs === "solver" && /blind-\d$/.test(solverCall.cwd) && fs.readdirSync(solverCall.cwd).sort().join() === "items.jsonl,packs" && solverCall.agent === "xp-item-solver",
    "build: the blind solver ran as its own uid in a folder holding only the keyless items and the exam facts", solverCall && fs.readdirSync(solverCall.cwd));
  const blindText = fs.readFileSync(path.join(solverCall.cwd, "items.jsonl"), "utf8");
  check(!/"key"|"explanation"|"hint"|"why"/.test(blindText), "build: the solver's copy has no key, explanation, hint or why");
  const authorCall = b.mock.calls.find(c => c.label === "author")!;
  check(authorCall.runAs === "agent" && /scratch$/.test(authorCall.cwd) && !fs.existsSync(path.join(authorCall.cwd, ".git")) && !fs.existsSync(path.join(authorCall.cwd, "workers")) && authorCall.agent === "xp-content-author" && authorCall.model === "claude-opus-5-5",
    "build: the author worked in a scratch copy with no .git and no workers/, as uid agent, on CONTENT_MODEL", authorCall.cwd);
  check(b.mock.calls.every(c => !c.tools.includes("Bash")), "build: no agent step has a shell", b.mock.calls.map(c => c.label + ":" + c.tools.join("|")));
  check(!fs.readdirSync(origin + "/refs/heads").some(r => r === "content") && sh(origin, "branch", "--list").split("\n").length === 3, "build: nothing pushed (no batch branch; the patch is in the database)", sh(origin, "branch", "--list"));
  const applyTmp = (bt: { patch: string; base_sha: string }) => {
    const d = fs.mkdtempSync(path.join(tmp, "apply-"));
    execFileSync("git", ["clone", "-q", origin, d]);
    sh(d, "checkout", "-q", bt.base_sha);
    fs.writeFileSync(path.join(d, "..", path.basename(d) + ".patch"), bt.patch);
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@x", "am", "-q", path.join(d, "..", path.basename(d) + ".patch")], { cwd: d });
    return d;
  };
  for (const bt of batches) {
    const crypto = await import("node:crypto");
    check(crypto.createHash("sha256").update(bt.patch, "utf8").digest("hex") === bt.patch_sha256 && bt.base_sha === p4c, `build ${bt.branch}: the patch matches its SHA-256 and was made on phase-4c`);
    const wt = applyTmp(bt);
    const branchSha = sh(wt, "rev-parse", "HEAD");
    const files = sh(wt, "diff", "--name-only", p4c, branchSha).split("\n");
    const outside = files.filter(f => !/^(content\/|reports\/content\/|packs\/)/.test(f));
    const items = files.filter(f => f.endsWith(".jsonl") && f.startsWith("content/")).flatMap(f => sh(wt, "show", `${branchSha}:${f}`).split("\n").filter(Boolean).map(l => JSON.parse(l)));
    const added = items.filter((it: { id: string }) => (bt.summary.item_ids || []).includes(it.id));
    check(bt.status === "pending_approval" && /^content\/\d{4}-\d{2}-\d{2}-/.test(bt.branch), `build ${bt.branch}: pending approval; its patch applies on phase-4c`);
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

  // ── publish: only the batch, never the rest of phase-4c ──
  {
    const d = fs.mkdtempSync(path.join(tmp, "unrelated-"));
    execFileSync("git", ["clone", "-q", "-b", "phase-4c", origin, d]);
    fs.writeFileSync(path.join(d, "UNRELATED-WIP.txt"), "work in progress on phase-4c that must not reach production\n");
    sh(d, "add", "UNRELATED-WIP.txt");
    execFileSync("git", ["-c", "user.name=dev", "-c", "user.email=dev@x", "commit", "-q", "-m", "WIP not for production"], { cwd: d });
    sh(d, "push", "-q", "origin", "phase-4c");
  }
  const p4cBefore = sh(origin, "rev-parse", "refs/heads/phase-4c");
  const pb = await runJob("publish");
  const d3 = db().data;
  const pub = d3.content_batches.find(x => chapter && x.id === chapter.id)!;
  const rej = d3.content_batches.find(x => newExam && x.id === newExam.id);
  check(pb.out.status === "ok" && pub.status === "published" && /^[0-9a-f]{40}$/.test(pub.published_commit || ""), "publish: the approved batch is published", { s: pb.out.summary, st: pub.status, r: pub.fail_reason });
  const prodNow = sh(origin, "rev-parse", "refs/heads/production"), p4cNow = sh(origin, "rev-parse", "refs/heads/phase-4c");
  const prodFiles = sh(origin, "ls-tree", "-r", "--name-only", prodNow);
  let p4cInProd = true; try { sh(origin, "merge-base", "--is-ancestor", p4cBefore, prodNow); } catch { p4cInProd = false; }
  check(prodNow === pub.published_commit && p4cNow === pub.phase4c_commit && !prodFiles.includes("UNRELATED-WIP.txt") && !p4cInProd && sh(origin, "rev-list", "--merges", `${prod}..${prodNow}`) === "",
    "publish: production got only the batch (no merge, not phase-4c's unrelated commit); phase-4c got the batch on top of its own work", { prodFiles: prodFiles.includes("UNRELATED-WIP.txt"), p4cInProd });
  check(sh(origin, "ls-tree", "-r", "--name-only", p4cNow).includes("UNRELATED-WIP.txt") && sh(origin, "rev-list", "--count", `${p4cBefore}..${p4cNow}`) === "2", "publish: phase-4c keeps its work and gains the batch's two commits (the patch and the approval build)");
  const shipped = (pub.summary.item_ids || []).map(id => { const f = sh(origin, "grep", "-l", id, p4cNow, "--", "content-dist").split("\n")[0]; return !!f; });
  check(shipped.length > 0 && shipped.every(Boolean), "publish: the batch's items are in content-dist on phase-4c", shipped);
  const logLine = sh(origin, "log", "-1", "--format=%B", p4cNow);
  check(/owner approves/.test(logLine) && /Co-Authored-By: Claude/.test(logLine), "publish: the content commit names the owner's approval", logLine.split("\n")[0]);
  const items = sh(origin, "show", `${p4cNow}:content/${pub.bank}/${pub.chapter!.replace(pub.bank + ".", "")}.jsonl`).split("\n").filter(Boolean).map(l => JSON.parse(l));
  const mine = items.filter((it: { id: string }) => (pub.summary.item_ids || []).includes(it.id));
  check(mine.every((it: { review: { status: string; log: { by: string; to: string }[] } }) => it.review.status === "approved" && it.review.log.some(e => e.to === "approved" && e.by === "owner")), "publish: items approved by owner (review log), with the dashboard decision as the spot check");
  check(!!rej && rej.status === "rejected" && !!rej.patch, "publish: the rejected batch is untouched (its patch kept with the note for the next author)");
  check(d3.agent_runs.length >= 5 && d3.agent_runs.every(r => r.finished_at && r.dry_run), "every job logged an agent_runs row", d3.agent_runs.map(r => [r.job, r.status]));

  // ── the cap ──
  const spent = await db().spend(today);
  const capped = await runJob("build", { DAILY_BUDGET_USD: "0.5" });
  check(capped.out.status === "skipped" || capped.out.status === "budget" || /Stopped/.test(capped.out.summary), "build with the cap below today's spend starts nothing", capped.out.summary);
  check(!capped.mock.calls.length, "build under the cap: no agent call", capped.mock.calls.map(c => c.label));
  console.log(`  info spend in the fixture: $${spent.toFixed(2)} (mock dry runs reserve in memory only; real Claude reserves in the database)`);

  // ── A hostile pack.json (a name that would close a JS comment) never gets past the harness ──
  {
    const fx2 = db();
    fx2.data.exam_build_requests.push({ id: "44444444-4444-4444-8444-444444444444", name: "Evil Exam", name_norm: "evil exam", status: "building", requests: 50, pack_id: "evil-exam", created_at: new Date().toISOString() });
    fx2.data.content_priorities.push({ id: 9999, day: today, rank: 1, kind: "new-exam", bank: null, chapter: null, packs: ["evil-exam"], exam_request_id: "44444444-4444-4444-8444-444444444444", score: 1, parts: {}, rationale: "test", status: "open" });
    fs.writeFileSync(fixture, JSON.stringify(fx2.data));
    process.env.MOCK_PACK_INJECT = "x */ globalThis.PWNED = 1; /*";
    const ev = await runJob("build", { MAX_BATCHES_PER_NIGHT: "1" });
    delete process.env.MOCK_PACK_INJECT;
    check(/44444444-4444-4444-8444-444444444444 \(pack\.json refused by the schema: forbidden characters at names\.en/.test(ev.out.summary) && !db().data.content_batches.some(b => b.pack_id === "evil-exam"),
      "build: a new exam whose pack.json name carries a comment-closing payload is refused by the schema (no batch)", ev.out.summary);
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  if (!process.env.KEEP_E2E) fs.rmSync(tmp, { recursive: true, force: true }); else console.log("  info kept " + tmp);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
