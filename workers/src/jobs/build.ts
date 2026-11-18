/*
 * Job "build" (nightly, 01:30 India time = 20:00 UTC). Takes today's open
 * priorities in rank order, and for each, while the cap allows a batch
 * (BUILD_MIN_ITEM_USD left) and at most MAX_BATCHES_PER_NIGHT, runs the
 * pipeline (pipeline.ts) in a fresh clone of phase-4c and records a
 * content_batches row (pending_approval). A rejected batch's note for the same
 * chapter (or the same exam) goes to the author, once.
 */
import path from "node:path";
import { withRun, BudgetStop, type Deps } from "./common.js";
import { runBatch, type Target } from "../pipeline.js";
import { istDay, slug } from "../util.js";
import type { Batch } from "../db.js";

export async function build(deps: Deps) {
  return withRun("build", deps, async (ctx) => {
    const { cfg, db, log } = ctx;
    const day = istDay(ctx.now());
    const open = (await db.priorities(day)).filter(p => p.status === "open");
    if (!open.length) return { status: "skipped", summary: "No open priorities for today (did prioritise run?)." };
    const rejected = await db.listBatches(["rejected"]);
    const busy = new Set((await db.listBatches(["pending_approval", "approved", "publishing"])).map(b => b.chapter || "exam:" + b.exam_request_id));
    const requests = await db.examRequests(["building"]);
    const made: Batch[] = [];
    const skipped: string[] = [];
    let stop: string | null = null;
    for (const p of open) {
      if (made.length >= cfg.maxBatchesPerNight) break;
      const key = p.kind === "chapter" ? String(p.chapter) : "exam:" + p.exam_request_id;
      if (busy.has(key)) { skipped.push(key + " (a batch is waiting)"); continue; }
      const can = await ctx.budget.batch(cfg.buildMinItemUsd);
      if (!can.start) { stop = can.reason; break; }
      const request = p.kind === "new-exam" ? requests.find(r => r.id === p.exam_request_id) || null : null;
      if (p.kind === "new-exam" && !request) { skipped.push(key + " (request no longer building)"); await db.setPriorityStatus(p.id!, "skipped"); continue; }
      const notesFrom = rejected.filter(b => b.decision_note && !b.note_used_at && (p.kind === "chapter" ? b.chapter === p.chapter : b.exam_request_id === p.exam_request_id));
      const target: Target = {
        kind: p.kind, bank: p.bank, chapter: p.chapter, packs: p.packs, reportItems: [], priorityId: p.id ?? null, request,
        notes: notesFrom.map(b => String(b.decision_note)),
      };
      // Items with open reports in this chapter (IDs only).
      if (p.kind === "chapter" && Number((p.parts as Record<string, number>).report_items) > 0) {
        const sig = await db.signals(28);
        const prefix = p.bank + ":";
        target.reportItems = sig.open_reports.map(r => r.item_id).filter(id => id.startsWith(prefix));
      }
      await db.setPriorityStatus(p.id!, "taken");
      const repo = path.join(cfg.workDir, "build-" + slug(key, 40));
      const git = ctx.makeGit(repo);
      try {
        await git.clone();
        await git.git(["checkout", "-q", "-b", "agents-work", "origin/" + cfg.integrationBranch]);
        const out = await runBatch(ctx, target, repo, git);
        if (out.batch) {
          made.push(out.batch);
          busy.add(key);
          await db.setPriorityStatus(p.id!, "done");
          for (const b of notesFrom) await db.transitionBatch(b.id, "rejected", "rejected", { note_used_at: ctx.now().toISOString() });
          if (p.kind === "new-exam" && request) await db.setExamStatus(request.id, "review", { packId: out.batch.pack_id });
          log.info(`batch ${out.batch.branch}: ${out.batch.summary.items_added} item(s), $${out.costUsd.toFixed(2)}`);
        } else {
          skipped.push(`${key} (${out.reason})`);
          await db.setPriorityStatus(p.id!, "skipped");
          log.warn(`no batch for ${key}: ${out.reason}`);
        }
      } catch (e) {
        await db.setPriorityStatus(p.id!, "skipped").catch(() => undefined);
        if (e instanceof BudgetStop) { stop = e.message; skipped.push(`${key} (abandoned: ${e.message})`); break; }
        skipped.push(`${key} (error: ${String((e as Error).message).slice(0, 200)})`);
        log.error(`batch ${key} failed: ${(e as Error).message}`);
      }
    }
    const summary = `Made ${made.length} batch(es)` + (made.length ? ": " + made.map(b => `${b.branch} (${b.summary.items_added} items, $${Number(b.cost_usd).toFixed(2)})`).join("; ") : "") + "." +
      (skipped.length ? ` Skipped: ${skipped.join("; ")}.` : "") + (stop ? ` Stopped: ${stop}.` : "");
    return { status: stop && !made.length ? "budget" : "ok", summary, data: { batches: made.map(b => b.id), skipped } };
  });
}
