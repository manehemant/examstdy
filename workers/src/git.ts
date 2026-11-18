/*
 * git in a fresh clone made at run time over HTTPS with GITHUB_TOKEN. The
 * token goes only into each network command as an http.extraHeader (never
 * into the remote URL, .git/config or the agents' environment). Never a force
 * push: every push is a plain fast-forward, the publish's two branches in one
 * --atomic push. With --dry-run nothing is pushed to a network remote; when
 * REPO_URL is a local path (a test fixture repository), the push goes to that
 * fixture so the four jobs can run one after another.
 */
import fs from "node:fs";
import { run, RunLog, redact } from "./util.js";

export interface GitApi {
  dir: string;
  git(args: string[], o?: { allowFail?: boolean; network?: boolean; raw?: boolean }): Promise<string>;
  isAncestor(a: string, b: string): Promise<boolean>;
  clone(): Promise<void>;
  fetch(refs: string[]): Promise<void>;
  push(refspecs: string[], o?: { atomic?: boolean }): Promise<void>;
  head(): Promise<string>;
  changedFiles(from: string, to?: string): Promise<string[]>;
  status(): Promise<{ path: string; code: string }[]>;
}

export class Git implements GitApi {
  constructor(public dir: string, private url: string, private token: string | null, private dryRun: boolean, private log: RunLog,
              private identity: { name: string; email: string }, private env: Record<string, string>, private canPush = false) {}
  private auth(): string[] {
    if (!this.token || !/^https:/.test(this.url)) return [];
    const basic = Buffer.from("x-access-token:" + this.token).toString("base64");
    return ["-c", "http.extraHeader=Authorization: Basic " + basic];
  }
  private baseEnv(): Record<string, string> {
    return { ...this.env, GIT_TERMINAL_PROMPT: "0", GIT_AUTHOR_NAME: this.identity.name, GIT_AUTHOR_EMAIL: this.identity.email,
      GIT_COMMITTER_NAME: this.identity.name, GIT_COMMITTER_EMAIL: this.identity.email };
  }
  async git(args: string[], o: { allowFail?: boolean; network?: boolean; raw?: boolean } = {}): Promise<string> {
    const full = (o.network ? this.auth() : []).concat(args);
    const r = await run("git", full, { cwd: fs.existsSync(this.dir) ? this.dir : undefined, env: this.baseEnv(), timeoutMs: 15 * 60 * 1000 });
    if (r.code !== 0 && !o.allowFail) throw new Error(`git ${args[0]} failed: ${redact(r.stderr || r.stdout).slice(0, 800)}`);
    return o.raw ? r.stdout : r.stdout.trim();
  }
  async clone() {
    fs.rmSync(this.dir, { recursive: true, force: true });
    const r = await run("git", this.auth().concat(["clone", "--no-tags", this.url, this.dir]), { env: this.baseEnv(), timeoutMs: 20 * 60 * 1000 });
    if (r.code !== 0) throw new Error("git clone failed: " + redact(r.stderr).slice(0, 800));
    this.log.info("cloned " + this.url.replace(/^https:\/\/[^@]*@/, "https://"));
  }
  async fetch(refs: string[]) { await this.git(["fetch", "--no-tags", "origin", ...refs.map(r => `+refs/heads/${r}:refs/remotes/origin/${r}`)], { network: true }); }
  async push(refspecs: string[], o: { atomic?: boolean } = {}) {
    if (refspecs.some(r => r.startsWith("+")) ) throw new Error("refusing a force push");
    if (!this.canPush) throw new Error("this job has no GitHub write path (only publish pushes)");
    const local = !/^[a-z]+:\/\//i.test(this.url) && !/^[^/]+@[^:]+:/.test(this.url);
    if (this.dryRun && !local) { this.log.info("dry run: would push " + refspecs.join(" ")); return; }
    if (this.dryRun) this.log.info("dry run: pushing to the local fixture repository only");
    await this.git(["push", ...(o.atomic ? ["--atomic"] : []), "origin", ...refspecs], { network: true });
    this.log.info("pushed " + refspecs.join(" "));
  }
  async head() { return this.git(["rev-parse", "HEAD"]); }
  async isAncestor(a: string, b: string) {
    const r = await run("git", ["merge-base", "--is-ancestor", a, b], { cwd: this.dir, env: this.baseEnv() });
    return r.code === 0;
  }
  async changedFiles(from: string, to = "HEAD") { const out = await this.git(["diff", "--name-only", from, to]); return out ? out.split("\n") : []; }
  async status() {
    // Not trimmed: a porcelain line starts with its two status columns (" M x").
    const r = await run("git", ["status", "--porcelain", "--untracked-files=all"], { cwd: this.dir, env: this.baseEnv() });
    if (r.code !== 0) throw new Error("git status failed: " + r.stderr.slice(0, 300));
    return r.stdout.split("\n").filter(l => l.length > 3).map(l => ({ code: l.slice(0, 2), path: l.slice(3).replace(/^"|"$/g, "") }));
  }
}
