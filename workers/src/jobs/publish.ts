/*
 * Job "publish" (every 15 minutes). Under a lease (agent_locks "publish"), so
 * only one runs at a time:
 *   1. recovery: a batch left 'publishing' by a run that died is 'published' if
 *      its commit reached production, else 'failed';
 *   2. published new-exam batches whose request isn't live yet: live once the
 *      site serves the exam's path (publish-machine.ts finishRequest);
 *   3. every 'approved' batch, oldest first: publishBatch().
 * Only batches the owner approved through admin_decide_batch are ever touched:
 * the database refuses any other way to 'approved'. No AI calls.
 */
import path from "node:path";
import crypto from "node:crypto";
import { withRun, check, type Deps } from "./common.js";
import { publishBatch, finishRequest, type PublishResult } from "../publish-machine.js";
import type { Batch } from "../db.js";

export async function publish(deps: Deps) {
  const holder = "publish-" + crypto.randomUUID();
  return withRun("publish", deps, async (ctx) => {
    const { cfg, db, log } = ctx;
    const approved = await db.listBatches(["approved"]);
    const publishing = await db.listBatches(["publishing"]);
    const pendingLive = (await db.listBatches(["published"])).filter(b => b.kind === "new-exam" && !b.summary.request_live && b.exam_request_id && b.display_name);
    if (!approved.length && !publishing.length && !pendingLive.length) return { status: "skipped", summary: "Nothing approved to publish." };
    if (!(await db.tryLock("publish", holder, cfg.lockTtlSec))) return { status: "skipped", summary: "Another publish run holds the lock." };
    const results: PublishResult[] = [];
    const notes: string[] = [];
    try {
      const repo = path.join(cfg.workDir, "publish-repo");
      // 1. Recovery of runs that died mid-publish (older than the lease).
      for (const b of publishing) {
        const started = Date.parse(b.publish_started_at || b.created_at);
        if (ctx.now().getTime() - started < cfg.lockTtlSec * 1000) continue;
        const g = ctx.makeGit(repo);
        await g.clone();
        await g.fetch([cfg.deployBranch, b.branch]);
        const inProd = !!b.head_sha && await g.isAncestor(b.head_sha, "origin/" + cfg.deployBranch);
        if (inProd) {
          const closed = await db.closeReports(b.summary.report_items || []);
          await db.transitionBatch(b.id, "publishing", "published", { summary: { reports_closed: closed, recovered: true } });
          notes.push(`${b.branch}: recovered as published`);
        } else {
          await db.transitionBatch(b.id, "publishing", "failed", { fail_reason: "interrupted: the publish run stopped before pushing; nothing was pushed. Approve again to retry." });
          notes.push(`${b.branch}: interrupted, marked failed`);
        }
      }
      // 2. New exams waiting for their path.
      for (const b of pendingLive) {
        const g = ctx.makeGit(repo);
        await g.clone();
        await g.git(["checkout", "-q", "origin/" + cfg.integrationBranch]);
        if (await finishRequest(b, repo, { db, log })) notes.push(`${b.pack_id}: request live`);
      }
      // 3. Approved batches, oldest first.
      for (const b of approved as Batch[]) {
        const g = ctx.makeGit(repo);
        const r = await publishBatch(b, {
          db, git: g, log, cfg: { integrationBranch: cfg.integrationBranch, deployBranch: cfg.deployBranch, model: cfg.model },
          check: (args) => check(ctx, repo, args), now: ctx.now, dryRun: ctx.dryRun,
        });
        results.push(r);
        if (r.status === "failed") break;   // later batches may build on the same files: retry after the owner looks
      }
    } finally {
      await db.unlock("publish", holder);
    }
    const ok = results.filter(r => r.status === "published").length, bad = results.filter(r => r.status === "failed");
    const summary = `Published ${ok} batch(es)` + (bad.length ? `; ${bad.length} failed: ${bad.map(r => r.reason).join(" | ").slice(0, 1500)}` : "") + (notes.length ? `. ${notes.join("; ")}` : "") + ".";
    return { status: bad.length ? "failed" : "ok", summary, data: { results } };
  });
}
