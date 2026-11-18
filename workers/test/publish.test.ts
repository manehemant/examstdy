// The publish state machine with mock git and the fixture database.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { publishBatch, bumpVersions, routable } from "../src/publish-machine.js";
import { FixtureDb, type Batch } from "../src/db.js";
import type { GitApi } from "../src/git.js";
import { RunLog } from "../src/util.js";

const HEAD = "b".repeat(40);
function mockGit(o: { conflictOn?: "merge" | "deploy"; head?: string; pushFails?: boolean } = {}) {
  const calls: string[][] = [];
  const pushes: { refs: string[]; atomic: boolean }[] = [];
  let merges = 0, conflict = false;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pub-"));
  const g: GitApi & { calls: string[][]; pushes: typeof pushes } = {
    dir, calls, pushes,
    async git(args) {
      calls.push(args);
      if (args[0] === "rev-parse") return o.head || HEAD;
      if (args[0] === "merge" && args[1] === "--no-ff") { merges++; if ((o.conflictOn === "merge" && merges === 1) || (o.conflictOn === "deploy" && merges === 2)) conflict = true; return conflict ? "CONFLICT (content)" : ""; }
      if (args[0] === "merge" && args[1] === "--abort") { conflict = false; return ""; }
      if (args[0] === "diff") return "content-dist/phy/x.json\npacks/registry.js";
      return "";
    },
    async isAncestor() { return false; },
    async clone() { calls.push(["clone"]); },
    async fetch(refs) { calls.push(["fetch", ...refs]); },
    async push(refs, p = {}) { if (o.pushFails) throw new Error("rejected (non-fast-forward)"); pushes.push({ refs, atomic: !!p.atomic }); },
    async head() { return (merges === 2 ? "d" : "c").repeat(40); },
    async changedFiles() { return []; },
    async status() { return conflict ? [{ code: "UU", path: "packs/registry.js" }] : []; },
  };
  return g;
}
function setup(o: { kind?: Batch["kind"] } = {}) {
  const db = new FixtureDb(null);
  db.data.content_reports.push({ id: 1, item_id: "phy:aaaaaaaaaa", status: "open", reason: "typo" }, { id: 2, item_id: "phy:aaaaaaaaaa", status: "open", reason: "wrong-answer" }, { id: 3, item_id: "phy:other00000", status: "open", reason: "typo" });
  db.data.exam_build_requests.push({ id: "r1", name: "CUET UG", name_norm: "cuet ug", status: "review", requests: 9, pack_id: "cuet-ug", created_at: "" });
  return { db, batchP: db.insertBatch({ run_id: 1, priority_id: null, kind: o.kind || "chapter", bank: "phy", chapter: "phy.work-energy-power", pack_id: o.kind === "new-exam" ? "cuet-ug" : null,
    exam_request_id: o.kind === "new-exam" ? "r1" : null, branch: "content/2026-11-21-phy-wep", head_sha: HEAD,
    summary: { item_ids: ["phy:aaaaaaaaaa", "phy:bbbbbbbbbb"], banks: ["phy"], report_items: ["phy:aaaaaaaaaa"] }, samples: [], verdicts: {}, solver_agreement: 1, cost_usd: 5, tokens: {}, log_url: null }) };
}
const ops = (db: FixtureDb, git: GitApi, failCheck?: string) => {
  const checks: string[][] = [];
  return { checks, o: { db, git, log: new RunLog("publish", true), cfg: { integrationBranch: "phase-4c", deployBranch: "production", model: "claude-opus-5-5" }, now: () => new Date(), dryRun: false,
    check: async (args: string[]) => { checks.push(args); return { ok: !(failCheck && args.join(" ").includes(failCheck)), out: "out" }; } } };
};

test("only approved batches publish: a pending batch is not claimed (lost) and nothing runs", async () => {
  const { db, batchP } = setup();
  const b = await batchP;
  const git = mockGit();
  const r = await publishBatch(b, ops(db, git).o);
  assert.equal(r.status, "lost");
  assert.equal(git.calls.length, 0);
  assert.equal(db.data.content_batches[0].status, "pending_approval");
});
test("happy path: merge, owner approve, build, checks, bump, commit, merge to production, one atomic push of both; published; reports closed", async () => {
  const { db, batchP } = setup();
  const b = await batchP;
  db.adminDecide(b.id, "approve", null, null);
  const git = mockGit();
  const { o, checks } = ops(db, git);
  const r = await publishBatch(db.data.content_batches[0], o);
  assert.equal(r.status, "published", r.reason);
  const approve = checks.find(a => a[1] === "approve")!;
  assert.deepEqual(approve.slice(0, 4), ["tools/review.js", "approve", "phy:aaaaaaaaaa", "phy:bbbbbbbbbb"]);
  assert.ok(approve.includes("owner") && approve.includes("--spotcheck"));
  for (const c of ["tools/build-content.js --check", "tools/build-packs.js --check", "tools/validate-content.js phy --strict --quiet", "tests/phase4c-unit-test.js"]) assert.ok(checks.some(a => a.join(" ") === c), c);
  assert.equal(git.pushes.length, 1);
  assert.deepEqual(git.pushes[0], { refs: ["c".repeat(40) + ":refs/heads/phase-4c", "d".repeat(40) + ":refs/heads/production"], atomic: true });
  assert.ok(!git.pushes[0].refs.some(x => x.startsWith("+")), "never forced");
  const row = db.data.content_batches[0];
  assert.equal(row.status, "published");
  assert.equal(row.published_commit, "d".repeat(40));
  assert.equal(r.reportsClosed, 2);
  assert.equal(db.data.content_reports.find(x => x.id === 3)!.status, "open", "other items' reports untouched");
});
for (const [name, mk, step] of [
  ["a merge conflict into phase-4c", () => mockGit({ conflictOn: "merge" }), "merge"],
  ["a merge conflict into production", () => mockGit({ conflictOn: "deploy" }), "deploy"],
  ["the branch moved after review", () => mockGit({ head: "e".repeat(40) }), "verify"],
  ["a rejected push (atomic: nothing lands)", () => mockGit({ pushFails: true }), "push"],
] as const) {
  test(`failure: ${name} -> failed with the reason, nothing pushed`, async () => {
    const { db, batchP } = setup();
    const b = await batchP;
    db.adminDecide(b.id, "approve", null, null);
    const git = mk();
    const r = await publishBatch(db.data.content_batches[0], ops(db, git).o);
    assert.equal(r.status, "failed");
    assert.equal(r.step, step);
    assert.equal(git.pushes.length, 0);
    assert.equal(db.data.content_batches[0].status, "failed");
    assert.match(db.data.content_batches[0].fail_reason || "", new RegExp("^" + step));
    assert.equal(db.data.content_reports.filter(x => x.status === "open").length, 3, "no report closed");
  });
}
test("failure: a check fails -> failed, nothing pushed; the owner can approve again to retry", async () => {
  const { db, batchP } = setup();
  const b = await batchP;
  db.adminDecide(b.id, "approve", null, null);
  const git = mockGit();
  const r = await publishBatch(db.data.content_batches[0], ops(db, git, "phase4c-unit-test").o);
  assert.equal(r.status, "failed");
  assert.equal(r.step, "checks");
  assert.equal(git.pushes.length, 0);
  db.adminDecide(b.id, "approve", null, null);
  assert.equal(db.data.content_batches[0].status, "approved");
  assert.equal(db.data.content_batches[0].fail_reason, null);
});
test("the fixture database enforces the jobs' edges: no job can approve or skip approval", async () => {
  const { db, batchP } = setup();
  const b = await batchP;
  await assert.rejects(db.transitionBatch(b.id, "pending_approval", "approved" as never));
  await assert.rejects(db.transitionBatch(b.id, "pending_approval", "published" as never));
  assert.equal(await db.transitionBatch(b.id, "approved", "publishing"), null);
});
test("new exam: published but not routable -> request stays in review; routable -> live with the owner's name", async () => {
  const { db, batchP } = setup({ kind: "new-exam" });
  const b = await batchP;
  assert.throws(() => db.adminDecide(b.id, "approve", null, null), /name to show/);
  db.adminDecide(b.id, "approve", null, "CUET (UG)");
  const git = mockGit();
  const r = await publishBatch(db.data.content_batches[0], ops(db, git).o);
  assert.equal(r.status, "published");
  assert.equal(r.requestLive, false);
  assert.equal(db.data.exam_build_requests[0].status, "review");
  fs.writeFileSync(path.join(git.dir, "render.yaml"), 'for d in jee-main neet cuet-ug; do mkdir -p "public/$d" && cp x; done');
  fs.mkdirSync(path.join(git.dir, "core"));
  fs.writeFileSync(path.join(git.dir, "core", "storage-keys.js"), 'packs: ["sat", "cuet-ug"]');
  assert.equal(routable(git.dir, "cuet-ug"), true);
  assert.equal(routable(git.dir, "neet"), false, "no SCOPES entry");
});
test("bumpVersions: ?v= of changed shell files in the pages, and SHELL_VERSION", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bump-"));
  fs.writeFileSync(path.join(dir, "sw.js"), 'const SHELL_VERSION = "59";\nconst SHELL_FILES = [\n  "./",\n  "packs/registry.js",\n  "styles.css",\n];\n');
  fs.writeFileSync(path.join(dir, "index.html"), '<script data-app-src="packs/registry.js?v=6"></script><link href="styles.css?v=48">');
  fs.writeFileSync(path.join(dir, "admin.html"), '<script src="packs/registry.js?v=6"></script>');
  assert.deepEqual(bumpVersions(dir, ["content-dist/a.json"]), []);
  assert.deepEqual(bumpVersions(dir, ["packs/registry.js", "content-dist/a.json"]), ["packs/registry.js v7", "SHELL_VERSION 60"]);
  assert.match(fs.readFileSync(path.join(dir, "index.html"), "utf8"), /registry\.js\?v=7.*styles\.css\?v=48/);
  assert.match(fs.readFileSync(path.join(dir, "admin.html"), "utf8"), /registry\.js\?v=7/);
  assert.match(fs.readFileSync(path.join(dir, "sw.js"), "utf8"), /SHELL_VERSION = "60"/);
});
