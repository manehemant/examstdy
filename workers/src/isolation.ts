/*
 * Keeping the agents away from secrets and from code the harness runs
 * (security review 2026-11-18). Two phases per job:
 *
 *   AGENT    the Claude Code process runs as uid `agent` (the blind solver as
 *            uid `solver`) through setpriv, in a SCRATCH copy of the repo: no
 *            .git, no workers/, everything root-owned and read-only except the
 *            folders the step may write (content/<bank>/, reports/content/, a
 *            new exam's packs/<id>/). Its environment holds no secret at all:
 *            not even the Anthropic key, which an in-process proxy adds to its
 *            API calls (proxy pattern, "Securely deploying AI agents"). The
 *            harness runs as root, so /proc/<harness>/environ isn't readable
 *            by the agent's uid, and its clone is mode 0700.
 *   HARNESS  takes ONLY regular files under the allowed folders from the
 *            scratch copy (collectDiff: no symlinks, no traversal, no .git,
 *            .claude or tools, extension and size limits, no deletions),
 *            writes them into its own fresh clone, and runs that clone's
 *            pristine tools. Nothing an agent wrote is ever executed.
 *
 * AGENT_ISOLATION=uid (the Docker image) or none (local development and the
 * mock tests, where no agent process runs). A real Claude run refuses to
 * start without isolation unless ALLOW_UNISOLATED=1.
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import https from "node:https";
import { spawn, execFileSync } from "node:child_process";

export interface DiffRules {
  roots: string[];               // allowed folders, relative, ending in "/"
  exts: string[];                // allowed file extensions
  maxFileBytes: number;
  maxTotalBytes: number;
  maxFiles: number;
  only?: RegExp;                 // optional: every taken path must match
  allowMissing?: boolean;        // the scratch copy starts without the clone's files here (reports): no deletion check
}
export interface DiffFile { rel: string; bytes: number; isNew: boolean }
// Changed files that the rules don't take (the harness's own files such as
// ids.lock and STATUS.md, or anything else): reported, never copied.
export const ignoredLast: string[] = [];

const FORBIDDEN_SEGMENTS = new Set([".git", ".claude", "tools", "node_modules", "workers", ".github", ".husky"]);

export class PathError extends Error { constructor(msg: string) { super(msg); this.name = "PathError"; } }

// A relative path the harness may write: normalised, inside a root, no
// forbidden segment, an allowed extension.
export function checkRel(rel: string, rules: DiffRules): void {
  if (!rel || rel.includes("\0") || rel.includes("\\") || path.isAbsolute(rel)) throw new PathError("bad path: " + JSON.stringify(rel));
  const norm = path.posix.normalize(rel);
  if (norm !== rel || norm.startsWith("../") || norm === ".." || norm.split("/").some(s => s === ".." || s === "." || s === "")) throw new PathError("path traversal: " + rel);
  if (norm.split("/").some(s => FORBIDDEN_SEGMENTS.has(s))) throw new PathError("forbidden folder in " + rel);
  if (!rules.roots.some(r => norm.startsWith(r))) throw new PathError("outside the allowed folders: " + rel);
  if (!rules.exts.includes(path.posix.extname(norm))) throw new PathError("file type not allowed: " + rel);
  if (rules.only && !rules.only.test(norm)) throw new PathError("not an allowed file: " + rel);
}

// Every component of base/rel must be a real directory (or, last, a regular file): no symlinks.
function assertNoLinks(base: string, rel: string): void {
  let cur = base;
  for (const seg of rel.split("/")) {
    cur = path.join(cur, seg);
    const st = fs.lstatSync(cur, { throwIfNoEntry: false });
    if (!st) return;
    if (st.isSymbolicLink()) throw new PathError("symlink not allowed: " + path.relative(base, cur));
  }
}

// What the agent changed under the allowed roots: new or changed regular
// files. Refuses (throws) on anything suspicious instead of skipping it.
export function collectDiff(scratch: string, clone: string, rules: DiffRules): DiffFile[] {
  const out: DiffFile[] = [];
  ignoredLast.length = 0;
  let total = 0;
  for (const root of rules.roots) {
    const rootRel = root.replace(/\/$/, "");
    assertNoLinks(scratch, rootRel);
    const abs = path.join(scratch, rootRel);
    const st = fs.lstatSync(abs, { throwIfNoEntry: false });
    if (!st) continue;
    if (!st.isDirectory()) throw new PathError("not a folder: " + rootRel);
    const walk = (dirRel: string) => {
      for (const name of fs.readdirSync(path.join(scratch, dirRel))) {
        const rel = dirRel + "/" + name;
        const s = fs.lstatSync(path.join(scratch, rel));
        if (s.isSymbolicLink()) throw new PathError("symlink not allowed: " + rel);
        if (s.isDirectory()) { if (FORBIDDEN_SEGMENTS.has(name)) throw new PathError("forbidden folder: " + rel); walk(rel); continue; }
        if (!s.isFile()) throw new PathError("not a regular file: " + rel);
        if (s.nlink > 1) throw new PathError("hard link not allowed: " + rel);
        const target = path.join(clone, rel);
        const prev = fs.existsSync(target) ? fs.readFileSync(target) : null;
        const buf = fs.readFileSync(path.join(scratch, rel));
        if (prev && prev.equals(buf)) continue;
        try { checkRel(rel, rules); }
        catch (e) {
          if (/^(file type not allowed|not an allowed file)/.test((e as Error).message)) { ignoredLast.push(rel); continue; }
          throw e;
        }
        if (buf.length > rules.maxFileBytes) throw new PathError(`too large (${buf.length} bytes): ${rel}`);
        total += buf.length;
        out.push({ rel, bytes: buf.length, isNew: !prev });
        if (out.length > rules.maxFiles) throw new PathError("too many files changed");
        if (total > rules.maxTotalBytes) throw new PathError("changes too large in total");
      }
    };
    walk(rootRel);
    // No deletions: every file the clone has under the root must still be there.
    const cloneRoot = path.join(clone, rootRel);
    if (fs.existsSync(cloneRoot) && !rules.allowMissing) {
      const walkClone = (dirRel: string) => {
        for (const name of fs.readdirSync(path.join(clone, dirRel))) {
          const rel = dirRel + "/" + name;
          const s = fs.lstatSync(path.join(clone, rel));
          if (s.isDirectory()) walkClone(rel);
          else if (!fs.existsSync(path.join(scratch, rel))) throw new PathError("deleting files is not allowed: " + rel);
        }
      };
      walkClone(rootRel);
    }
  }
  return out;
}

export function applyDiff(scratch: string, clone: string, files: DiffFile[]): void {
  for (const f of files) {
    const dst = path.join(clone, f.rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, fs.readFileSync(path.join(scratch, f.rel)));
  }
}

export interface Isolation { mode: "uid" | "none"; agentUser: string; solverUser: string; runnerUser?: string }

// What a scratch copy holds by default: only what the agents need to read
// (second review: no ops/, docs/, reports/, marketing/, tools/ or other
// private text that WebFetch could carry out). A batch passes its own list:
// its bank, the packs it serves, the schema and the agents' definitions.
export const SCRATCH_BASE = ["content/SCHEMA.md", "content/PIPELINE.md", "content/_templates", ".claude/agents", "supabase/functions/_shared/brand.js"];
export function scratchList(o: { banks: string[]; packs: string[]; allPackJson?: boolean; examPacksJs?: boolean }, clone: string): string[] {
  const out = SCRATCH_BASE.slice();
  for (const b of o.banks) out.push(`content/${b}`);
  for (const p of o.packs) out.push(`packs/${p}/pack.json`, `packs/${p}/facts.md`);
  if (o.allPackJson && fs.existsSync(path.join(clone, "packs"))) for (const id of fs.readdirSync(path.join(clone, "packs"))) out.push(`packs/${id}/pack.json`);
  if (o.examPacksJs) out.push("core/exam-packs.js");
  return [...new Set(out)];
}

export function makeScratch(clone: string, scratch: string, iso: Isolation, include: string[] = SCRATCH_BASE): void {
  fs.rmSync(scratch, { recursive: true, force: true });
  fs.mkdirSync(scratch, { recursive: true });
  for (const rel of include) {
    if (rel.startsWith(".claude/agents") && fs.existsSync(path.join(clone, rel)) && fs.statSync(path.join(clone, rel)).isDirectory()) {
      fs.mkdirSync(path.join(scratch, rel), { recursive: true });
      for (const f of fs.readdirSync(path.join(clone, rel)).filter(f => /^xp-[a-z-]+\.md$/.test(f))) fs.copyFileSync(path.join(clone, rel, f), path.join(scratch, rel, f));
      continue;
    }
    const src = path.join(clone, rel);
    if (!fs.existsSync(src)) continue;
    fs.mkdirSync(path.dirname(path.join(scratch, rel)), { recursive: true });
    fs.cpSync(src, path.join(scratch, rel), { recursive: true, dereference: false, verbatimSymlinks: true, filter: (s) => !fs.lstatSync(s).isSymbolicLink() });
  }
  fs.mkdirSync(path.join(scratch, "reports", "content"), { recursive: true });
  if (iso.mode === "uid") {
    // Everything root's and read-only; the folder itself readable only by root and group `agent`.
    execFileSync("chown", ["-R", "root:root", scratch]);
    execFileSync("chmod", ["-R", "u=rwX,go=rX", scratch]);
    execFileSync("chown", ["root:" + iso.agentUser, scratch]);
    execFileSync("chmod", ["0750", scratch]);
  }
}
// Let the agent write one folder of the scratch copy (created if missing).
export function grantWrite(scratch: string, rel: string, iso: Isolation): void {
  const abs = path.join(scratch, rel);
  fs.mkdirSync(abs, { recursive: true });
  if (iso.mode === "uid") execFileSync("chown", ["-R", iso.agentUser + ":" + iso.agentUser, abs]);
}
// A folder only `user` (and root) can read: the blind solver's, the harness's.
export function privateDir(dir: string, iso: Isolation, user: string | null): void {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  if (iso.mode === "uid") {
    if (user) execFileSync("chown", ["-R", user + ":" + user, dir]);
    execFileSync("chmod", ["0700", dir]);
  }
}

// A check script (the clone's own validators and build tools) as uid
// `runner`, with an environment built from nothing: a parser bug in a tool
// can't reach the harness's secrets (second review).
export function scriptProcessEnv(home: string, tmp: string): Record<string, string> {
  return { PATH: "/usr/local/bin:/usr/bin:/bin", HOME: home, TMPDIR: tmp, LANG: "C.UTF-8", NODE_ENV: "production" };
}
export function scriptCommand(iso: Isolation, cmd: string, args: string[]): { cmd: string; args: string[] } {
  if (iso.mode !== "uid") return { cmd, args };
  const u = iso.runnerUser || "runner";
  return { cmd: "setpriv", args: ["--reuid=" + u, "--regid=" + u, "--init-groups", "--no-new-privs", "--", cmd, ...args] };
}
// The clone belongs to `runner` (mode 0700) so its tools can write it; the
// harness (root) and git (safe.directory) still reach it, the agents don't.
export function giveToRunner(dir: string, iso: Isolation): void {
  if (iso.mode !== "uid") return;
  const u = iso.runnerUser || "runner";
  execFileSync("chown", ["-R", u + ":" + u, dir]);
  execFileSync("chmod", ["0700", dir]);
  // The git directory (<dir>.git, beside the work tree) stays root's, read-only to everyone else.
  const g = dir.replace(/\/+$/, "") + ".git";
  if (fs.existsSync(g)) { execFileSync("chown", ["-R", "root:root", g]); execFileSync("chmod", ["-R", "go-w", g]); execFileSync("chmod", ["0700", g]); }
}
// A per-uid temporary folder (mode 0700), so the author and the solver never share /tmp.
export function userTmp(home: string, user: string, iso: Isolation): string {
  const t = path.join(home, "tmp");
  fs.mkdirSync(t, { recursive: true });
  if (iso.mode === "uid") { execFileSync("chown", [user + ":" + user, home, t]); execFileSync("chmod", ["0700", t]); }
  return t;
}

// The Agent SDK's spawnClaudeCodeProcess: the Claude Code process as another
// uid, with no new privileges, and only the environment the SDK passes.
export function spawnAs(user: string) {
  return (o: { command: string; args: string[]; cwd?: string; env: Record<string, string | undefined>; signal?: AbortSignal }) =>
    spawn("setpriv", ["--reuid=" + user, "--regid=" + user, "--init-groups", "--no-new-privs", "--", o.command, ...o.args],
      { cwd: o.cwd, env: o.env as NodeJS.ProcessEnv, stdio: ["pipe", "pipe", "pipe"], signal: o.signal });
}

// The proxy that adds the Anthropic key outside the agent's reach. Only the
// Messages and Models endpoints, at most maxRequests per job.
// Requests must carry a random per-job secret header (ANTHROPIC_CUSTOM_HEADERS
// in the agent's environment), so nothing else on the machine can use it.
export const PROXY_HEADER = "x-examstdy-proxy";
export async function startAnthropicProxy(key: string, maxRequests = 2000, upstream = "https://api.anthropic.com"): Promise<{ url: string; secret: string; close: () => Promise<void>; count: () => number }> {
  let n = 0;
  const up = new URL(upstream);
  const secret = (await import("node:crypto")).randomBytes(24).toString("hex");
  const server = http.createServer((req, res) => {
    if (req.headers[PROXY_HEADER] !== secret) { res.writeHead(401, { "content-type": "application/json" }); res.end(JSON.stringify({ error: { type: "proxy", message: "missing proxy secret" } })); return; }
    const ok = /^\/v1\/(messages(\/count_tokens)?|models(\/[A-Za-z0-9._-]+)?)(\?.*)?$/.test(req.url || "") && ["POST", "GET"].includes(req.method || "");
    if (!ok || ++n > maxRequests) { res.writeHead(ok ? 429 : 403, { "content-type": "application/json" }); res.end(JSON.stringify({ error: { type: "proxy", message: ok ? "request cap reached" : "not allowed" } })); return; }
    const headers: Record<string, string | string[] | undefined> = { ...req.headers, host: up.host };
    delete headers["authorization"]; delete headers["x-api-key"]; delete headers["proxy-authorization"]; delete headers[PROXY_HEADER];
    headers["x-api-key"] = key;
    const p = https.request({ protocol: up.protocol, hostname: up.hostname, port: up.port || 443, path: req.url, method: req.method, headers }, (r) => {
      res.writeHead(r.statusCode || 502, r.headers);
      r.pipe(res);
    });
    p.on("error", (e) => { if (!res.headersSent) res.writeHead(502); res.end(String(e.message)); });
    req.pipe(p);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const addr = server.address() as { port: number };
  return { url: `http://127.0.0.1:${addr.port}`, secret, count: () => n, close: () => new Promise<void>((r) => server.close(() => r())) };
}
