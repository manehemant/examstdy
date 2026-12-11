// Small helpers: India days, a run log, running commands, slugs.
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const IST_MS = 5.5 * 3600 * 1000;
export const istDay = (d = new Date()) => new Date(d.getTime() + IST_MS).toISOString().slice(0, 10);
export function addDays(iso, n) {
    const d = new Date(iso + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
}
export const slug = (s, max = 40) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, max).replace(/-+$/g, "") || "x";
// A run's log: lines to stdout (Render keeps cron logs) and to a file that a
// batch commits next to its reports. Never given secrets or report comments.
export class RunLog {
    job;
    quiet;
    lines = [];
    constructor(job, quiet = false) {
        this.job = job;
        this.quiet = quiet;
    }
    info(msg) { this.add("info", msg); }
    warn(msg) { this.add("warn", msg); }
    error(msg) { this.add("error", msg); }
    add(level, msg) {
        const line = `${new Date().toISOString()} [${this.job}] ${level}: ${redact(msg)}`;
        this.lines.push(line);
        if (!this.quiet)
            console.log(line);
    }
    text() { return this.lines.join("\n") + "\n"; }
}
// Strips anything that looks like a credential before it is logged or stored.
export function redact(s) {
    return String(s)
        .replace(/(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/g, "[redacted]")
        .replace(/sk-ant-[A-Za-z0-9_-]{10,}/g, "[redacted]")
        .replace(/re_[A-Za-z0-9]{16,}/g, "[redacted]")
        .replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, "[redacted]")
        .replace(/(Authorization: *(Basic|Bearer) )[A-Za-z0-9+/=._-]+/gi, "$1[redacted]");
}
export function run(cmd, args, opts = {}) {
    return new Promise((resolve) => {
        const child = execFile(cmd, args, { cwd: opts.cwd, env: opts.env, timeout: opts.timeoutMs || 20 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 }, (err, stdout, stderr) => {
            const code = err ? (typeof err.code === "number" ? Number(err.code) : 1) : 0;
            resolve({ code, stdout: String(stdout), stderr: String(stderr) + (err && !stderr ? String(err.message) : "") });
        });
        if (opts.input !== undefined && child.stdin) {
            child.stdin.write(opts.input);
            child.stdin.end();
        }
    });
}
export const readJson = (file, fallback) => {
    try {
        return JSON.parse(fs.readFileSync(file, "utf8"));
    }
    catch {
        return fallback;
    }
};
export function writeFile(file, text) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
}
export const tail = (s, n = 1500) => (s.length > n ? "…" + s.slice(-n) : s);
