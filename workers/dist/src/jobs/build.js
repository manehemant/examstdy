/*
 * Job "build" (nightly, 01:30 India time = 20:00 UTC; waits for prioritise to
 * finish: the "nightly" lease). Takes today's open priorities in rank order,
 * and for each, while the cap allows a batch (BUILD_MIN_ITEM_USD left) and at
 * most MAX_BATCHES_PER_NIGHT, runs the pipeline (pipeline.ts) and records a
 * content_batches row (pending_approval) holding the batch as a patch with
 * its SHA-256. It clones with a read-only token and never pushes. A rejected
 * batch's note for the same chapter (or exam) goes to the author, once.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { withRun, BudgetStop } from "./common.js";
import { runBatch } from "../pipeline.js";
import { istDay, slug } from "../util.js";
export async function build(deps) {
    return withRun("build", deps, async (ctx) => {
        const { cfg, db, log } = ctx;
        if (!cfg.mockClaude && cfg.isolation !== "uid" && !cfg.allowUnisolated)
            throw new Error("refusing to run agents without uid isolation (AGENT_ISOLATION=uid; ALLOW_UNISOLATED=1 for development only)");
        if (cfg.isolation === "uid" && process.getuid && process.getuid() !== 0)
            throw new Error("AGENT_ISOLATION=uid needs the harness to run as root (it drops the agents to their own uids)");
        const day = istDay(ctx.now());
        const open = (await db.priorities(day)).filter(p => p.status === "open");
        if (!open.length)
            return { status: "skipped", summary: "No open priorities for today (did prioritise run?)." };
        const rejected = await db.listBatches(["rejected"]);
        const busy = new Set((await db.listBatches(["pending_approval", "approved", "publishing"])).map(b => b.chapter || "exam:" + b.exam_request_id));
        const requests = await db.examRequests(["building"]);
        const made = [];
        const skipped = [];
        let stop = null;
        for (const p of open) {
            if (made.length >= cfg.maxBatchesPerNight)
                break;
            const key = p.kind === "chapter" ? String(p.chapter) : "exam:" + p.exam_request_id;
            if (p.kind === "new-exam" && !cfg.newExams) {
                skipped.push(key + " (new exams are off)");
                await db.setPriorityStatus(p.id, "skipped");
                continue;
            }
            if (busy.has(key)) {
                skipped.push(key + " (a batch is waiting)");
                continue;
            }
            const can = await ctx.budget.batch(cfg.buildMinItemUsd);
            if (!can.start) {
                stop = can.reason;
                break;
            }
            const request = p.kind === "new-exam" ? requests.find(r => r.id === p.exam_request_id) || null : null;
            if (p.kind === "new-exam" && !request) {
                skipped.push(key + " (request no longer building)");
                await db.setPriorityStatus(p.id, "skipped");
                continue;
            }
            const notesFrom = rejected.filter(b => b.decision_note && !b.note_used_at && (p.kind === "chapter" ? b.chapter === p.chapter : b.exam_request_id === p.exam_request_id));
            const target = {
                kind: p.kind, bank: p.bank, chapter: p.chapter, packs: p.packs, reportItems: [], priorityId: p.id ?? null, request,
                notes: notesFrom.map(b => String(b.decision_note)),
            };
            if (p.kind === "chapter" && Number(p.parts.report_items) > 0) {
                const sig = await db.signals(28);
                target.reportItems = sig.open_reports.map(r => r.item_id).filter(id => id.startsWith(p.bank + ":"));
            }
            await db.setPriorityStatus(p.id, "taken");
            // workDir/build-<key>/ (root, 0711) holds clone/ (root, 0700), scratch/ (group agent) and blind-*/ (solver).
            const runDir = path.join(cfg.workDir, "build-" + slug(key, 40));
            fs.rmSync(runDir, { recursive: true, force: true });
            fs.mkdirSync(runDir, { recursive: true });
            if (cfg.isolation === "uid")
                execFileSync("chmod", ["0711", runDir]);
            const clone = path.join(runDir, "clone");
            const git = ctx.makeGit(clone);
            try {
                await git.clone();
                if (cfg.isolation === "uid")
                    execFileSync("chmod", ["0700", clone]);
                await git.git(["checkout", "-q", "-B", "agents-work", "origin/" + cfg.integrationBranch]);
                const out = await runBatch(ctx, target, clone, git);
                if (out.batch) {
                    made.push(out.batch);
                    busy.add(key);
                    await db.setPriorityStatus(p.id, "done");
                    for (const b of notesFrom)
                        await db.transitionBatch(b.id, "rejected", "rejected", { note_used_at: ctx.now().toISOString() });
                    if (p.kind === "new-exam" && request)
                        await db.setExamStatus(request.id, "review", { packId: out.batch.pack_id });
                    log.info(`batch ${out.batch.branch}: ${out.batch.summary.items_added} item(s), $${out.costUsd.toFixed(2)}, patch ${out.batch.patch_sha256.slice(0, 12)}`);
                }
                else {
                    skipped.push(`${key} (${out.reason})`);
                    await db.setPriorityStatus(p.id, "skipped");
                    log.warn(`no batch for ${key}: ${out.reason}`);
                }
            }
            catch (e) {
                await db.setPriorityStatus(p.id, "skipped").catch(() => undefined);
                if (e instanceof BudgetStop) {
                    stop = e.message;
                    skipped.push(`${key} (abandoned: ${e.message})`);
                    break;
                }
                skipped.push(`${key} (error: ${String(e.message).slice(0, 200)})`);
                log.error(`batch ${key} failed: ${e.message}`);
            }
        }
        const summary = `Made ${made.length} batch(es)` + (made.length ? ": " + made.map(b => `${b.branch} (${b.summary.items_added} items, $${Number(b.cost_usd).toFixed(2)})`).join("; ") : "") + "." +
            (skipped.length ? ` Skipped: ${skipped.join("; ")}.` : "") + (stop ? ` Stopped: ${stop}.` : "");
        return { status: stop && !made.length ? "budget" : "ok", summary, data: { batches: made.map(b => b.id), skipped } };
    });
}
