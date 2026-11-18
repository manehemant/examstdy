/*
 * Publishing one approved batch (xp-publisher step 4, after the owner's
 * approval, done by the harness: no AI). States, in order; any failure moves
 * the batch to 'failed' with the reason and pushes nothing, because the only
 * push is the last step and it is one --atomic push of both branches:
 *
 *   approved --claim--> publishing
 *     fetch phase-4c, production and the batch branch
 *     verify   the branch head is the commit the owner was shown (head_sha)
 *     merge    the branch into phase-4c (merge commit; a conflict fails)
 *     approve  tools/review.js approve <the batch's items> --by owner, with the
 *              decision recorded as the spot check (the owner saw the samples
 *              and decided in admin.html#approvals)
 *     build    tools/build-content.js, tools/build-packs.js
 *     checks   build-content --check, build-packs --check, validate-content
 *              --strict per bank and --all, tests/phase4c-unit-test.js
 *     bump     ?v= of every changed shell file (sw.js SHELL_FILES) in the pages,
 *              and SHELL_VERSION when any changed
 *     commit   on phase-4c
 *     deploy   merge phase-4c into production (merge commit; a conflict fails)
 *     push     git push --atomic origin phase-4c production (never forced)
 *   publishing --> published; the batch's reported items' reports closed;
 *   a new exam's request 'live' with the owner's display name once the site
 *   can route its path (else it stays 'review' and a later run finishes it).
 */
import fs from "node:fs";
import path from "node:path";
import type { Batch, Db } from "./db.js";
import type { GitApi } from "./git.js";
import type { RunLog } from "./util.js";
import { tail } from "./util.js";

export type PublishStep = "claim" | "fetch" | "verify" | "merge" | "approve" | "build" | "checks" | "bump" | "commit" | "deploy" | "push" | "record";
export const PUBLISH_STEPS: PublishStep[] = ["claim", "fetch", "verify", "merge", "approve", "build", "checks", "bump", "commit", "deploy", "push", "record"];

export interface PublishOps {
  db: Db;
  git: GitApi;
  log: RunLog;
  cfg: { integrationBranch: string; deployBranch: string; model: string };
  check: (args: string[]) => Promise<{ ok: boolean; out: string }>;
  now: () => Date;
  dryRun: boolean;
}
export interface PublishResult { batchId: string; status: "published" | "failed" | "lost"; step: PublishStep; reason: string; commit?: string; reportsClosed?: number; requestLive?: boolean; bumps?: string[] }

export class StepError extends Error { constructor(public step: PublishStep, msg: string) { super(msg); } }

export async function publishBatch(b: Batch, o: PublishOps): Promise<PublishResult> {
  const { db, git, log, cfg } = o;
  let step: PublishStep = "claim";
  const fail = (s: PublishStep, msg: string): never => { throw new StepError(s, msg); };
  const claimed = await db.transitionBatch(b.id, "approved", "publishing");
  if (!claimed) return { batchId: b.id, status: "lost", step, reason: "another run took it, or the owner changed it" };
  try {
    step = "fetch";
    await git.clone();
    await git.fetch([cfg.integrationBranch, cfg.deployBranch, b.branch]);
    step = "verify";
    const head = await git.git(["rev-parse", "origin/" + b.branch]);
    if (b.head_sha && head !== b.head_sha) fail(step, `the branch moved after the owner's review (${head.slice(0, 8)} is not ${b.head_sha.slice(0, 8)})`);
    step = "merge";
    await git.git(["checkout", "-q", "-B", cfg.integrationBranch, "origin/" + cfg.integrationBranch]);
    const m = await git.git(["merge", "--no-ff", "-q", "-m", `Merge ${b.branch}: content batch approved by the owner (admin dashboard)`, "origin/" + b.branch], { allowFail: true });
    if (await conflicted(git)) { await git.git(["merge", "--abort"], { allowFail: true }); fail(step, `merge conflict merging ${b.branch} into ${cfg.integrationBranch}: ${tail(m, 300)}`); }
    step = "approve";
    const ids = (b.summary.item_ids || []).filter(id => /^[a-z][a-z0-9-]{0,19}:[0-9a-z]{10}$/.test(id));
    if (ids.length) {
      const spot = `owner, admin dashboard Approvals tab, batch ${b.id} (${(b.samples || []).length} samples shown), decided ${b.decided_at || "?"}`;
      const r = await o.check(["tools/review.js", "approve", ...ids, "--by", "owner", "--note", `content batch ${b.branch} approved in admin.html#approvals${b.decision_note ? ": " + b.decision_note.slice(0, 200) : ""}`, "--spotcheck", spot]);
      if (!r.ok) fail(step, "review.js approve refused: " + tail(r.out, 500));
    }
    step = "build";
    for (const args of [["tools/build-content.js"], ["tools/build-packs.js"]]) { const r = await o.check(args); if (!r.ok) fail(step, `node ${args.join(" ")} failed: ${tail(r.out, 500)}`); }
    for (const bank of b.summary.banks || []) await o.check(["tools/content-status.js", bank]);
    step = "checks";
    const checks: string[][] = [["tools/build-content.js", "--check"], ["tools/build-packs.js", "--check"], ["tools/validate-content.js", "--all", "--quiet"],
      ...(b.summary.banks || []).map(bank => ["tools/validate-content.js", bank, "--strict", "--quiet"]), ["tests/phase4c-unit-test.js"]];
    for (const args of checks) { const r = await o.check(args); if (!r.ok) fail(step, `node ${args.join(" ")} failed: ${tail(r.out, 600)}`); }
    step = "bump";
    await git.git(["add", "-A"]);
    const changed = (await git.git(["diff", "--cached", "--name-only"])).split("\n").filter(Boolean);
    const bumps = bumpVersions(git.dir, changed);
    step = "commit";
    await git.git(["add", "-A"]);
    const n = ids.length;
    await git.git(["commit", "-q", "--allow-empty", "-m", `Content: owner approves ${b.kind === "new-exam" ? "new exam " + (b.display_name || b.pack_id) : b.chapter} (${n} item${n === 1 ? "" : "s"}, batch ${b.branch}) in the admin dashboard; content-dist rebuilt` +
      (bumps.length ? "; " + bumps.join(", ") : "") + `\n\nPublished by the content agents' publish job after the owner's approval (${b.decided_at || ""}).\n\nCo-Authored-By: Claude (${cfg.model}) <noreply@anthropic.com>`]);
    const p4c = await git.head();
    step = "deploy";
    await git.git(["checkout", "-q", "-B", cfg.deployBranch, "origin/" + cfg.deployBranch]);
    const d = await git.git(["merge", "--no-ff", "-q", "-m", `Merge ${cfg.integrationBranch}: content batch ${b.branch} (owner approved)`, p4c], { allowFail: true });
    if (await conflicted(git)) { await git.git(["merge", "--abort"], { allowFail: true }); fail(step, `merge conflict merging ${cfg.integrationBranch} into ${cfg.deployBranch}: ${tail(d, 300)}`); }
    const prod = await git.head();
    step = "push";
    await git.push([`${p4c}:refs/heads/${cfg.integrationBranch}`, `${prod}:refs/heads/${cfg.deployBranch}`], { atomic: true });
    step = "record";
    const closed = await db.closeReports(b.summary.report_items || []);
    await db.transitionBatch(b.id, "publishing", "published", { published_commit: prod, summary: { reports_closed: closed, phase4c_commit: p4c, version_bumps: bumps } });
    const live = b.kind === "new-exam" ? await finishRequest(b, git.dir, o) : false;
    log.info(`published ${b.branch}: ${n} item(s), ${closed} report(s) closed${bumps.length ? ", " + bumps.join(", ") : ""}`);
    return { batchId: b.id, status: "published", step, reason: "ok", commit: prod, reportsClosed: closed, requestLive: live, bumps };
  } catch (e) {
    const s = e instanceof StepError ? e.step : step;
    const reason = `${s}: ${String((e as Error).message || e)}`.slice(0, 1900);
    log.error(`publish ${b.branch} failed at ${reason}`);
    if (s === "record") return { batchId: b.id, status: "published", step: s, reason }; // pushed already: the next run's recovery records it
    await db.transitionBatch(b.id, "publishing", "failed", { fail_reason: reason });
    return { batchId: b.id, status: "failed", step: s, reason };
  }
}

async function conflicted(git: GitApi): Promise<boolean> {
  const st = await git.status();
  return st.some(s => ["UU", "AA", "DD", "AU", "UA", "DU", "UD"].includes(s.code));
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
