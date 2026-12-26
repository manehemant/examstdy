/*
 * Job "publish" (every 15 minutes; no AI; the only job with GITHUB_TOKEN).
 * Under a lease (agent_locks "publish"), renewed every minute while it runs
 * and confirmed right before the push, so only one publish runs at a time and
 * a run that lost its lease pushes nothing:
 *   1. recovery: a batch left 'publishing' by a run that died is 'published'
 *      when production has a commit with its "Content-Batch: <id>" trailer,
 *      else 'failed';
 *   2. published new-exam batches whose request isn't live yet: live once the
 *      site serves the exam's path;
 *   3. every 'approved' batch, oldest first: publishBatch() (its pinned patch only).
 * Only batches the owner approved through admin_decide_batch are touched: the
 * database refuses any other way to 'approved'.
 */
import path from "node:path";
import crypto from "node:crypto";
import { withRun, check } from "./common.js";
import { publishBatch, finishRequest } from "../publish-machine.js";
// A lease kept alive while a run works; ok() renews it and says whether it is still ours.
export function lease(db, name, holder, ttlSec, everyMs = 60e3) {
    let lost = false;
    const renew = async () => { const mine = await db.tryLock(name, holder, ttlSec).catch(() => false); if (!mine)
        lost = true; return mine; };
    const timer = setInterval(() => { void renew(); }, everyMs);
    return { ok: async () => !lost && (await renew()), stop: () => clearInterval(timer), lost: () => lost };
}
export async function publish(deps) {
    const holder = "publish-" + crypto.randomUUID();
    return withRun("publish", deps, async (ctx) => {
        const { cfg, db, log } = ctx;
        const approved = await db.listBatches(["approved"]);
        const publishing = await db.listBatches(["publishing"]);
        const pendingLive = (await db.listBatches(["published"])).filter(b => b.kind === "new-exam" && !b.summary.request_live && b.exam_request_id && b.display_name);
        if (!approved.length && !publishing.length && !pendingLive.length)
            return { status: "skipped", summary: "Nothing approved to publish." };
        if (!(await db.tryLock("publish", holder, cfg.lockTtlSec)))
            return { status: "skipped", summary: "Another publish run holds the lock." };
        const L = lease(db, "publish", holder, cfg.lockTtlSec);
        const results = [];
        const notes = [];
        try {
            const repo = path.join(cfg.workDir, "publish-repo");
            for (const b of publishing) {
                const started = Date.parse(b.publish_started_at || b.created_at);
                if (ctx.now().getTime() - started < cfg.lockTtlSec * 1000)
                    continue;
                const g = ctx.makeGit(repo);
                await g.clone();
                await g.fetch([cfg.deployBranch]);
                const found = await g.git(["log", "origin/" + cfg.deployBranch, "-1", "--format=%H", "--grep", "^Content-Batch: " + b.id + "$"]);
                if (/^[0-9a-f]{40}$/.test(found)) {
                    const closed = await db.closeReports(b.summary.report_items || []);
                    await db.transitionBatch(b.id, "publishing", "published", { published_commit: found, summary: { reports_closed: closed, recovered: true } });
                    notes.push(`${b.branch}: recovered as published`);
                }
                else {
                    await db.transitionBatch(b.id, "publishing", "failed", { fail_reason: "interrupted: the publish run stopped before pushing; nothing was pushed. Approve again to retry." });
                    notes.push(`${b.branch}: interrupted, marked failed`);
                }
            }
            for (const b of pendingLive) {
                const g = ctx.makeGit(repo);
                await g.clone();
                await g.git(["checkout", "-q", "origin/" + cfg.integrationBranch]);
                if (await finishRequest(b, repo, { db, log }))
                    notes.push(`${b.pack_id}: request live`);
            }
            for (const b of approved) {
                if (L.lost()) {
                    notes.push("lease lost: stopped");
                    break;
                }
                const g = ctx.makeGit(repo);
                const r = await publishBatch(b, {
                    db, git: g, log, cfg: { integrationBranch: cfg.integrationBranch, deployBranch: cfg.deployBranch, model: cfg.model },
                    check: (args) => check(ctx, repo, args), leaseOk: L.ok, now: ctx.now, dryRun: ctx.dryRun,
                });
                results.push(r);
                if (r.status === "failed")
                    break; // later batches may touch the same files: retry after the owner looks
            }
        }
        finally {
            L.stop();
            await db.unlock("publish", holder);
        }
        const ok = results.filter(r => r.status === "published").length, bad = results.filter(r => r.status === "failed");
        const summary = `Published ${ok} batch(es)` + (bad.length ? `; ${bad.length} failed: ${bad.map(r => r.reason).join(" | ").slice(0, 1500)}` : "") + (notes.length ? `. ${notes.join("; ")}` : "") + ".";
        return { status: bad.length ? "failed" : "ok", summary, data: { results } };
    });
}
