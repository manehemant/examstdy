// The publish state machine (mock git, the fixture database): pinned patch,
// both branches separately, atomic push, lease, failures push nothing.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { publishBatch, bumpVersions, routable } from "../src/publish-machine.js";
import { lease } from "../src/jobs/publish.js";
import { FixtureDb, sha256 } from "../src/db.js";
import { RunLog } from "../src/util.js";
const PATCH = "From abc Mon Sep 17 00:00:00 2001\nSubject: [PATCH] Content batch\n\n content/phy/x.jsonl | 1 +\n";
function mockGit(o = {}) {
    const calls = [];
    const pushes = [];
    let branch = "", applied = false, commits = 0;
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "pub-"));
    const dir = path.join(root, "repo");
    fs.mkdirSync(dir);
    const g = {
        dir, calls, pushes, patchSeen: [],
        async git(args) {
            calls.push(args);
            if (args[0] === "checkout") {
                branch = args[3];
                applied = false;
                return "";
            }
            if (args[0] === "am" && args[1] === "--3way") {
                g.patchSeen.push(fs.readFileSync(args[args.length - 1], "utf8"));
                if (o.amFailOn === branch)
                    return "error: patch failed";
                applied = true;
                return "Applying: Content batch";
            }
            if (args[0] === "rev-parse")
                return args[1] === "HEAD" ? (applied ? "a" : "0").repeat(40) : "0".repeat(40);
            if (args[0] === "diff" && args.includes("HEAD~1") && args.includes("HEAD"))
                return o.touched || "content/phy/x.jsonl\nreports/content/agent-runs/x.md";
            if (args[0] === "diff")
                return "content-dist/phy/x.json\npacks/registry.js";
            if (args[0] === "commit")
                commits++;
            return "";
        },
        async isAncestor() { return false; },
        async clone() { calls.push(["clone"]); },
        async fetch(refs) { calls.push(["fetch", ...refs]); },
        async push(refs, p = {}) { if (o.pushFails)
            throw new Error("rejected (non-fast-forward)"); pushes.push({ refs, atomic: !!p.atomic }); },
        async head() { return (branch === "production" ? "d" : "c").repeat(40); },
        async changedFiles() { return []; },
        async status() { return []; },
    };
    void commits;
    return g;
}
async function setup(o = {}) {
    const db = new FixtureDb(null);
    db.data.content_reports.push({ id: 1, item_id: "phy:aaaaaaaaaa", status: "open", reason: "typo" }, { id: 2, item_id: "phy:aaaaaaaaaa", status: "open", reason: "wrong-answer" }, { id: 3, item_id: "phy:other00000", status: "open", reason: "typo" });
    db.data.exam_build_requests.push({ id: "r1", name: "CUET UG", name_norm: "cuet ug", status: "review", requests: 9, pack_id: "cuet-ug", created_at: "" });
    const patch = o.patch || PATCH;
    const b = await db.insertBatch({ run_id: 1, priority_id: null, kind: o.kind || "chapter", bank: "phy", chapter: "phy.work-energy-power", pack_id: o.kind === "new-exam" ? "cuet-ug" : null,
        exam_request_id: o.kind === "new-exam" ? "r1" : null, branch: "content/2026-11-21-phy-wep-r1", base_sha: "b".repeat(40), patch, patch_sha256: sha256(patch),
        summary: { item_ids: ["phy:aaaaaaaaaa", "phy:bbbbbbbbbb"], banks: ["phy"], report_items: ["phy:aaaaaaaaaa"] }, samples: [], verdicts: {}, solver_agreement: 1, cost_usd: 5, tokens: {}, log_url: null });
    return { db, b };
}
const ops = (db, git, o = {}) => {
    const checks = [];
    return { checks, o: { db, git, log: new RunLog("publish", true), cfg: { integrationBranch: "phase-4c", deployBranch: "production", model: "claude-opus-5-5" }, now: () => new Date(), dryRun: false,
            leaseOk: o.leaseOk || (async () => true),
            check: async (args) => { checks.push(args); return { ok: !(o.failCheck && args.join(" ").includes(o.failCheck)), out: "out" }; } } };
};
const row = (db) => db.data.content_batches[0];
test("only approved batches publish: a pending batch is not claimed and nothing runs", async () => {
    const { db, b } = await setup();
    const git = mockGit();
    const r = await publishBatch(b, ops(db, git).o);
    assert.equal(r.status, "lost");
    assert.equal(git.calls.length, 0);
});
test("happy path: the pinned patch applied onto production and onto phase-4c separately (never a merge), owner approve, checks, one atomic push", async () => {
    const { db, b } = await setup();
    db.adminDecide(b.id, "approve", null, null);
    const git = mockGit();
    const { o, checks } = ops(db, git);
    const r = await publishBatch(row(db), o);
    assert.equal(r.status, "published", r.reason);
    assert.equal(git.patchSeen.length, 2);
    assert.ok(git.patchSeen.every(p => p === PATCH), "exactly the stored patch, on both branches");
    assert.ok(!git.calls.some(c => c[0] === "merge"), "no merge at all");
    assert.deepEqual(git.calls.filter(c => c[0] === "checkout").map(c => c[3] + " from " + c[4]), ["production from origin/production", "phase-4c from origin/phase-4c"]);
    assert.equal(checks.filter(a => a[1] === "approve").length, 2);
    assert.ok(checks.find(a => a[1] === "approve").includes("owner"));
    for (const c of ["tools/build-content.js --check", "tools/build-packs.js --check", "tools/validate-content.js phy --strict --quiet", "tests/phase4c-unit-test.js"])
        assert.equal(checks.filter(a => a.join(" ") === c).length, 2, c);
    assert.deepEqual(git.pushes, [{ refs: ["c".repeat(40) + ":refs/heads/phase-4c", "d".repeat(40) + ":refs/heads/production"], atomic: true }]);
    const commit = git.calls.filter(c => c[0] === "commit").map(c => c[c.length - 1]);
    assert.ok(commit.every(m => m.includes("Content-Batch: " + b.id)), "the recovery trailer on both commits");
    assert.equal(row(db).status, "published");
    assert.equal(row(db).published_commit, "d".repeat(40));
    assert.equal(row(db).phase4c_commit, "c".repeat(40));
    assert.equal(r.reportsClosed, 2);
    assert.equal(db.data.content_reports.find(x => x.id === 3).status, "open");
});
test("hash pinning: a stored patch that doesn't match its SHA-256 is refused before anything runs", async () => {
    const { db, b } = await setup();
    db.adminDecide(b.id, "approve", null, null);
    row(db).patch = PATCH + "+evil\n"; // tampered in the database (the trigger forbids this; defence in depth)
    const git = mockGit();
    const r = await publishBatch(row(db), ops(db, git).o);
    assert.equal(r.status, "failed");
    assert.equal(r.step, "verify");
    assert.equal(git.calls.length, 0);
    assert.equal(git.pushes.length, 0);
});
test("the fixture database refuses a batch whose hash doesn't match, and keeps item IDs frozen", async () => {
    const db = new FixtureDb(null);
    await assert.rejects(db.insertBatch({ run_id: 1, priority_id: null, kind: "chapter", bank: "phy", chapter: "phy.x", pack_id: null, exam_request_id: null, branch: "content/2026-11-21-x-r1",
        base_sha: "b".repeat(40), patch: PATCH, patch_sha256: "0".repeat(64), summary: {}, samples: [], verdicts: {}, solver_agreement: null, cost_usd: 0, tokens: {}, log_url: null }), /does not match/);
    const { db: d2, b } = await setup();
    d2.adminDecide(b.id, "approve", null, null);
    const t = await d2.transitionBatch(b.id, "approved", "publishing", { summary: { item_ids: ["phy:zzzzzzzzzz"] } });
    assert.deepEqual(t.summary.item_ids, ["phy:aaaaaaaaaa", "phy:bbbbbbbbbb"]);
});
for (const [name, git, step] of [
    ["the patch doesn't apply to production", () => mockGit({ amFailOn: "production" }), "apply"],
    ["the patch touches application code", () => mockGit({ touched: "content/phy/x.jsonl\ntools/review.js" }), "apply"],
    ["a rejected push (atomic: nothing lands)", () => mockGit({ pushFails: true }), "push"],
]) {
    test(`failure: ${name} -> failed with the reason, nothing pushed`, async () => {
        const { db, b } = await setup();
        db.adminDecide(b.id, "approve", null, null);
        const g = git();
        const r = await publishBatch(row(db), ops(db, g).o);
        assert.equal(r.status, "failed");
        assert.equal(r.step, step);
        assert.equal(g.pushes.length, 0);
        assert.equal(row(db).status, "failed");
        assert.equal(db.data.content_reports.filter(x => x.status === "open").length, 3);
    });
}
test("failure: a check fails -> failed, nothing pushed; the owner can approve again to retry", async () => {
    const { db, b } = await setup();
    db.adminDecide(b.id, "approve", null, null);
    const git = mockGit();
    const r = await publishBatch(row(db), ops(db, git, { failCheck: "phase4c-unit-test" }).o);
    assert.equal(r.step, "checks");
    assert.equal(git.pushes.length, 0);
    db.adminDecide(b.id, "approve", null, null);
    assert.equal(row(db).status, "approved");
});
test("lease takeover: a run whose lease lapsed and was taken pushes nothing", async () => {
    let now = Date.parse("2026-11-21T01:00:00Z");
    const { b } = await setup();
    const db = new FixtureDb(null, undefined, () => new Date(now));
    db.data.content_batches.push({ ...b });
    db.adminDecide(b.id, "approve", null, null);
    assert.equal(await db.tryLock("publish", "run-A", 60), true);
    const A = lease(db, "publish", "run-A", 60, 3600e3);
    now += 61e3; // A stalls past its lease...
    assert.equal(await db.tryLock("publish", "run-B", 60), true, "...and B takes over");
    const git = mockGit();
    const r = await publishBatch(row(db), ops(db, git, { leaseOk: A.ok }).o);
    A.stop();
    assert.equal(r.status, "failed");
    assert.equal(r.step, "lease");
    assert.equal(git.pushes.length, 0);
    assert.equal(db.data.agent_locks[0].holder, "run-B", "B keeps the lease");
    const B = lease(db, "publish", "run-B", 60, 3600e3);
    assert.equal(await B.ok(), true, "the holder renews");
    B.stop();
});
test("new exam: pack.js comes from the template (removed before build-packs); request live only once routable", async () => {
    const { db, b } = await setup({ kind: "new-exam" });
    assert.throws(() => db.adminDecide(b.id, "approve", null, null), /name to show/);
    db.adminDecide(b.id, "approve", null, "CUET (UG)");
    const git = mockGit({ touched: "packs/cuet-ug/pack.json\npacks/cuet-ug/pack.js\npacks/registry.js\ncontent/gs/polity.jsonl" });
    fs.mkdirSync(path.join(git.dir, "packs", "cuet-ug"), { recursive: true });
    fs.writeFileSync(path.join(git.dir, "packs", "cuet-ug", "pack.js"), "evil()");
    // The vetted packs (for the schema's known shapes) and the new pack.json.
    const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
    fs.mkdirSync(path.join(git.dir, "packs", "gre"), { recursive: true });
    fs.copyFileSync(path.join(repo, "packs", "gre", "pack.json"), path.join(git.dir, "packs", "gre", "pack.json"));
    const pj = JSON.parse(fs.readFileSync(path.join(repo, "packs", "gre", "pack.json"), "utf8"));
    pj.id = "cuet-ug";
    fs.writeFileSync(path.join(git.dir, "packs", "cuet-ug", "pack.json"), JSON.stringify(pj));
    const r = await publishBatch(row(db), ops(db, git).o);
    assert.equal(r.status, "published", r.reason);
    assert.ok(!fs.existsSync(path.join(git.dir, "packs", "cuet-ug", "pack.js")), "the patch's pack.js is dropped; build-packs writes it from its template");
    assert.equal(r.requestLive, false);
    fs.writeFileSync(path.join(git.dir, "render.yaml"), 'for d in jee-main neet cuet-ug; do mkdir -p "public/$d" && cp x; done');
    fs.mkdirSync(path.join(git.dir, "core"));
    fs.writeFileSync(path.join(git.dir, "core", "storage-keys.js"), 'packs: ["sat", "cuet-ug"]');
    assert.equal(routable(git.dir, "cuet-ug"), true);
    assert.equal(routable(git.dir, "neet"), false);
});
test("publish refuses a new exam whose pack.json fails the schema (the payload in its name)", async () => {
    const { db, b } = await setup({ kind: "new-exam" });
    db.adminDecide(b.id, "approve", null, "CUET (UG)");
    const git = mockGit({ touched: "packs/cuet-ug/pack.json\npacks/registry.js" });
    const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
    fs.mkdirSync(path.join(git.dir, "packs", "gre"), { recursive: true });
    fs.copyFileSync(path.join(repo, "packs", "gre", "pack.json"), path.join(git.dir, "packs", "gre", "pack.json"));
    const pj = JSON.parse(fs.readFileSync(path.join(repo, "packs", "gre", "pack.json"), "utf8"));
    pj.id = "cuet-ug";
    pj.names = { en: "x */ require('child_process') /*" };
    fs.mkdirSync(path.join(git.dir, "packs", "cuet-ug"), { recursive: true });
    fs.writeFileSync(path.join(git.dir, "packs", "cuet-ug", "pack.json"), JSON.stringify(pj));
    const r = await publishBatch(row(db), ops(db, git).o);
    assert.equal(r.status, "failed");
    assert.match(r.reason, /schema/);
    assert.equal(git.pushes.length, 0);
});
test("publish refuses a patch with a symlink", async () => {
    const evil = PATCH + "diff --git a/content/phy/x.jsonl b/content/phy/x.jsonl\nnew file mode 120000\n";
    const { db, b } = await setup({ patch: evil });
    db.adminDecide(b.id, "approve", null, null);
    const git = mockGit();
    const r = await publishBatch(row(db), ops(db, git).o);
    assert.equal(r.step, "verify");
    assert.equal(git.calls.length, 0);
});
test("bumpVersions: ?v= of changed shell files in the pages, and SHELL_VERSION", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bump-"));
    fs.writeFileSync(path.join(dir, "sw.js"), 'const SHELL_VERSION = "59";\nconst SHELL_FILES = [\n  "./",\n  "packs/registry.js",\n  "styles.css",\n];\n');
    fs.writeFileSync(path.join(dir, "index.html"), '<script data-app-src="packs/registry.js?v=6"></script><link href="styles.css?v=48">');
    assert.deepEqual(bumpVersions(dir, ["content-dist/a.json"]), []);
    assert.deepEqual(bumpVersions(dir, ["packs/registry.js"]), ["packs/registry.js v7", "SHELL_VERSION 60"]);
    assert.match(fs.readFileSync(path.join(dir, "index.html"), "utf8"), /registry\.js\?v=7.*styles\.css\?v=48/);
});
