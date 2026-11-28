/*
 * Publishing one approved batch (xp-publisher step 4, after the owner's
 * approval, done by the harness: no AI, and the only code holding a GitHub
 * write token). Only the approved batch ships: its stored patch, whose
 * SHA-256 must equal the frozen patch_sha256, is applied separately onto
 * production and onto phase-4c (never a merge of phase-4c into production).
 * Any failure moves the batch to 'failed' with the reason and pushes nothing:
 * the only push is the last step, one --atomic push of both branches, made
 * only after the publish lease is confirmed still ours.
 *
 *   approved --claim--> publishing
 *     verify   sha256(patch) = patch_sha256 (pinned when the batch was made)
 *     fetch    phase-4c and production into a fresh clone
 *     for each of production and phase-4c, from its own tip:
 *       apply    git am --3way of the patch; it may touch only content/,
 *                reports/content/ and a new exam's packs/<id>/ (+ registry.js)
 *       approve  tools/review.js approve <the batch's items> --by owner, the
 *                dashboard decision recorded as the spot check
 *       build    a new exam's pack.js regenerated from its template, then
 *                tools/build-content.js, tools/build-packs.js, content status
 *       checks   build-content --check, build-packs --check, validate-content
 *                --strict per bank and --all, tests/phase4c-unit-test.js
 *       bump     ?v= of changed shell files, SHELL_VERSION
 *       commit   with a "Content-Batch: <id>" trailer (crash recovery finds it)
 *     lease    still ours (else fail)
 *     push     git push --atomic origin <phase-4c> <production> (never forced)
 *   publishing --> published; the batch's reported items' reports closed; a
 *   new exam's request 'live' once the site serves its path.
 */
import fs from "node:fs";
import path from "node:path";
import type { Batch, Db } from "./db.js";
import { sha256 } from "./db.js";
import type { GitApi } from "./git.js";
import type { RunLog } from "./util.js";
import { tail } from "./util.js";
import { commitAllowed } from "./pipeline.js";
import { checkPackJson, knownPaths, modesOk, patchModesOk } from "./pack-schema.js";

export type PublishStep = "claim" | "verify" | "fetch" | "apply" | "approve" | "build" | "checks" | "bump" | "commit" | "lease" | "push" | "record";

export interface PublishOps {
  db: Db;
  git: GitApi;
  log: RunLog;
  cfg: { integrationBranch: string; deployBranch: string; model: string };
  check: (args: string[]) => Promise<{ ok: boolean; out: string }>;
  leaseOk: () => Promise<boolean>;
  now: () => Date;
  dryRun: boolean;
}
export interface PublishResult { batchId: string; status: "published" | "failed" | "lost"; step: PublishStep; reason: string; commit?: string; phase4c?: string; reportsClosed?: number; requestLive?: boolean; bumps?: string[] }

export class StepError extends Error { constructor(public step: PublishStep, msg: string) { super(msg); } }

export async function publishBatch(b: Batch, o: PublishOps): Promise<PublishResult> {
  const { db, git, log, cfg } = o;
  let step: PublishStep = "claim";
  const fail = (s: PublishStep, msg: string): never => { throw new StepError(s, msg); };
  const claimed = await db.transitionBatch(b.id, "approved", "publishing");
  if (!claimed) return { batchId: b.id, status: "lost", step, reason: "another run took it, or the owner changed it" };
  try {
    step = "verify";
    if (!b.patch || !/^[0-9a-f]{64}$/.test(b.patch_sha256 || "") || sha256(b.patch) !== b.patch_sha256) fail(step, "the stored patch doesn't match its pinned SHA-256: refusing to publish");
    const pm = patchModesOk(b.patch);
    if (pm.length) fail(step, "the patch has a symlink, executable, submodule or binary part: " + pm.slice(0, 3).join("; "));
    step = "fetch";
    await git.clone();
    await git.fetch([cfg.integrationBranch, cfg.deployBranch]);
    const patchFile = path.join(path.dirname(git.dir), `batch-${b.id}.patch`);
    fs.writeFileSync(patchFile, b.patch);
    const ids = (b.summary.item_ids || []).filter(id => /^[a-z][a-z0-9-]{0,19}:[0-9a-z]{10}$/.test(id));
    const tips: Record<string, string> = {};
    const allBumps: string[] = [];
    for (const target of [cfg.deployBranch, cfg.integrationBranch]) {
      step = "apply";
      await git.git(["checkout", "-q", "-B", target, "origin/" + target]);
      const am = await git.git(["am", "--3way", "--keep-cr", patchFile], { allowFail: true });
      const applied = (await git.git(["rev-parse", "HEAD"])) !== (await git.git(["rev-parse", "origin/" + target]));
      if (!applied || (await git.status()).length) { await git.git(["am", "--abort"], { allowFail: true }); fail(step, `the batch doesn't apply cleanly to ${target}: ${tail(am, 300)}`); }
      const touched = (await git.git(["diff", "--name-only", "HEAD~1", "HEAD"])).split("\n").filter(Boolean);
      const outside = touched.filter(f => !commitAllowed(f, b.pack_id));
      if (outside.length) fail(step, `the patch touches files outside the content paths: ${outside.slice(0, 5).join(", ")}`);
      const modes = modesOk(await git.git(["diff", "--raw", "--no-abbrev", "HEAD~1", "HEAD"]));
      if (modes.length) fail(step, `the patch adds a symlink, executable or special file: ${modes.slice(0, 3).join(", ")}`);
      if (b.kind === "new-exam" && b.pack_id) {
        const pj = path.join(git.dir, "packs", b.pack_id, "pack.json");
        const errs = fs.existsSync(pj) ? checkPackJson(fs.readFileSync(pj, "utf8"), b.pack_id, knownPaths(git.dir, b.pack_id)) : ["no pack.json"];
        if (errs.length) fail(step, "pack.json refused by the schema: " + errs.slice(0, 5).join("; "));
      }
      step = "approve";
      if (ids.length) {
        const spot = `owner, admin dashboard Approvals tab, batch ${b.id} (${(b.samples || []).length} samples shown), decided ${b.decided_at || "?"}`;
        const r = await o.check(["tools/review.js", "approve", ...ids, "--by", "owner", "--note", `content batch ${b.branch} approved in admin.html#approvals${b.decision_note ? ": " + b.decision_note.slice(0, 200) : ""}`, "--spotcheck", spot]);
        if (!r.ok) fail(step, `review.js approve refused on ${target}: ` + tail(r.out, 500));
      }
      step = "build";
      // A new exam's pack.js comes from build-packs' template, never from the patch.
      if (b.kind === "new-exam" && b.pack_id) fs.rmSync(path.join(git.dir, "packs", b.pack_id, "pack.js"), { force: true });
      for (const args of [["tools/build-content.js"], ["tools/build-packs.js"]]) { const r = await o.check(args); if (!r.ok) fail(step, `node ${args.join(" ")} failed on ${target}: ${tail(r.out, 500)}`); }
      for (const bank of b.summary.banks || []) await o.check(["tools/content-status.js", bank]);
      step = "checks";
      const checks: string[][] = [["tools/build-content.js", "--check"], ["tools/build-packs.js", "--check"], ["tools/validate-content.js", "--all", "--quiet"],
        ...(b.summary.banks || []).map(bank => ["tools/validate-content.js", bank, "--strict", "--quiet"]), ["tests/phase4c-unit-test.js"]];
      for (const args of checks) { const r = await o.check(args); if (!r.ok) fail(step, `node ${args.join(" ")} failed on ${target}: ${tail(r.out, 600)}`); }
      step = "bump";
      await git.git(["add", "-A"]);
      const changed = (await git.git(["diff", "--cached", "--name-only", "HEAD~1"])).split("\n").filter(Boolean);
      const bumps = bumpVersions(git.dir, changed);
      for (const x of bumps) if (!allBumps.includes(target + ": " + x)) allBumps.push(target + ": " + x);
      step = "commit";
      await git.git(["add", "-A"]);
      const n = ids.length;
      await git.git(["commit", "-q", "--allow-empty", "-m", `Content: owner approves ${b.kind === "new-exam" ? "new exam " + (b.display_name || b.pack_id) : b.chapter} (${n} item${n === 1 ? "" : "s"}) in the admin dashboard; content-dist rebuilt` +
        (bumps.length ? "; " + bumps.join(", ") : "") + `\n\nOnly this batch (patch ${b.patch_sha256.slice(0, 12)}, made on ${b.base_sha.slice(0, 12)}), applied by the content agents' publish job after the owner's approval (${b.decided_at || ""}).\n\n` +
        `Content-Batch: ${b.id}\nCo-Authored-By: Claude (${cfg.model}) <noreply@anthropic.com>`]);
      tips[target] = await git.head();
    }
    step = "lease";
    if (!(await o.leaseOk())) fail(step, "lost the publish lease before pushing (another publish run took over): nothing was pushed");
    step = "push";
    await git.push([`${tips[cfg.integrationBranch]}:refs/heads/${cfg.integrationBranch}`, `${tips[cfg.deployBranch]}:refs/heads/${cfg.deployBranch}`], { atomic: true });
    step = "record";
    const closed = await db.closeReports(b.summary.report_items || []);
    await db.transitionBatch(b.id, "publishing", "published", { published_commit: tips[cfg.deployBranch], phase4c_commit: tips[cfg.integrationBranch], summary: { reports_closed: closed, version_bumps: allBumps } });
    const live = b.kind === "new-exam" ? await finishRequest(b, git.dir, o) : false;
    log.info(`published ${b.branch}: ${ids.length} item(s), ${closed} report(s) closed${allBumps.length ? ", " + allBumps.join(", ") : ""}`);
    return { batchId: b.id, status: "published", step, reason: "ok", commit: tips[cfg.deployBranch], phase4c: tips[cfg.integrationBranch], reportsClosed: closed, requestLive: live, bumps: allBumps };
  } catch (e) {
    const s = e instanceof StepError ? e.step : step;
    const reason = `${s}: ${String((e as Error).message || e)}`.slice(0, 1900);
    log.error(`publish ${b.branch} failed at ${reason}`);
    if (s === "record") return { batchId: b.id, status: "published", step: s, reason }; // pushed already: the next run's recovery records it
    await db.transitionBatch(b.id, "publishing", "failed", { fail_reason: reason });
    return { batchId: b.id, status: "failed", step: s, reason };
  }
}

// A new exam's request goes live once the site can serve its path and sync its
// progress (render.yaml's exam directories and core/storage-keys.js SCOPES:
// app changes a developer makes; the agents never touch them).
export function routable(repo: string, pack: string): boolean {
  const ry = fs.existsSync(path.join(repo, "render.yaml")) ? fs.readFileSync(path.join(repo, "render.yaml"), "utf8") : "";
  const dirs = /for d in ([a-z0-9 -]+); do mkdir -p "public\/\$d"/.exec(ry);
  const sk = fs.existsSync(path.join(repo, "core", "storage-keys.js")) ? fs.readFileSync(path.join(repo, "core", "storage-keys.js"), "utf8") : "";
  return !!dirs && dirs[1].split(/\s+/).includes(pack) && sk.includes(`"${pack}"`);
}
export async function finishRequest(b: Batch, repo: string, o: Pick<PublishOps, "db" | "log">): Promise<boolean> {
  if (!b.exam_request_id || !b.pack_id || !b.display_name) return false;
  if (!routable(repo, b.pack_id)) {
    o.log.warn(`new exam ${b.pack_id}: published, but the site doesn't serve /${b.pack_id}/ yet (render.yaml, storage-keys SCOPES); the request stays 'review'`);
    return false;
  }
  await o.db.setExamStatus(b.exam_request_id, "live", { packId: b.pack_id, displayName: b.display_name });
  await o.db.transitionBatch(b.id, "published", "published", { summary: { request_live: true } });
  return true;
}

// ?v= of changed shell files in the pages, and SHELL_VERSION (sw.js).
export function bumpVersions(repo: string, changed: string[]): string[] {
  const swFile = path.join(repo, "sw.js");
  if (!fs.existsSync(swFile)) return [];
  const sw = fs.readFileSync(swFile, "utf8");
  const list = /const SHELL_FILES = \[([\s\S]*?)\];/.exec(sw);
  if (!list) return [];
  const shell = [...list[1].matchAll(/"([^"]+)"/g)].map(m => m[1]).filter(f => f !== "./");
  const hit = changed.filter(f => shell.includes(f));
  if (!hit.length) return [];
  const pages = fs.readdirSync(repo).filter(f => f.endsWith(".html")).map(f => path.join(repo, f))
    .concat(["trademarks/index.html"].map(f => path.join(repo, f)).filter(f => fs.existsSync(f)));
  const out: string[] = [];
  for (const f of hit) {
    const re = new RegExp(f.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&") + "\\?v=(\\d+)", "g");
    let bumped: string | null = null;
    for (const page of pages) {
      const text = fs.readFileSync(page, "utf8");
      const next = text.replace(re, (_m, v) => { bumped = `${f} v${Number(v) + 1}`; return `${f}?v=${Number(v) + 1}`; });
      if (next !== text) fs.writeFileSync(page, next);
    }
    if (bumped) out.push(bumped);
  }
  const ver = /^const SHELL_VERSION = "(\d+)";$/m.exec(sw);
  if (ver) {
    fs.writeFileSync(swFile, sw.replace(ver[0], `const SHELL_VERSION = "${Number(ver[1]) + 1}";`));
    out.push(`SHELL_VERSION ${Number(ver[1]) + 1}`);
  }
  return out;
}
