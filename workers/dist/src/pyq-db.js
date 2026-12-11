/*
 * What the "pyq" job reads and writes: the PYQ run queue (pyq_run_claim /
 * pyq_run_report, 20261208000001_pyq_management.sql revised by
 * 20261209000001_pyq_ai_discovery.sql, service role) and the private Storage
 * bucket pyq-sources (documents by <project id>/<file>, stored at extraction
 * once the exam's rights are approved). RestPyqStore talks to Supabase;
 * MemoryPyqStore is the tests' stand-in, with the same claim and report rules
 * (holder, idempotent reports, no success without an extraction for an
 * extract run).
 */
import crypto from "node:crypto";
const BUCKET = "pyq-sources";
export const OBJECT_RE = /^[0-9a-f-]{36}\/[A-Za-z0-9._-]{1,120}$/;
export class RestPyqStore {
    url;
    key;
    fetchImpl;
    constructor(url, key, fetchImpl = fetch) {
        this.url = url;
        this.key = key;
        this.fetchImpl = fetchImpl;
    }
    h(extra = {}) { return { apikey: this.key, authorization: "Bearer " + this.key, ...extra }; }
    async rpc(fn, body) {
        const r = await this.fetchImpl(this.url.replace(/\/$/, "") + "/rest/v1/rpc/" + fn, { method: "POST", headers: this.h({ "content-type": "application/json" }), body: JSON.stringify(body) });
        const text = await r.text();
        if (!r.ok)
            throw new Error(`${fn}: HTTP ${r.status} ${text.slice(0, 300)}`);
        return (text ? JSON.parse(text) : null);
    }
    claim(holder, leaseSec, agentRun) { return this.rpc("pyq_run_claim", { p_holder: holder, p_lease_seconds: leaseSec, p_agent_run: agentRun }); }
    report(runId, holder, status, result) { return this.rpc("pyq_run_report", { p_run: runId, p_holder: holder, p_status: status, p_result: result }); }
    // For the daily digest: what waits for the admin (read-only).
    digestSummary() {
        return this.rpc("pyq_digest_summary", {});
    }
    async upload(objectPath, body, mime) {
        if (!OBJECT_RE.test(objectPath))
            throw new Error("bad object path " + objectPath);
        const r = await this.fetchImpl(`${this.url.replace(/\/$/, "")}/storage/v1/object/${BUCKET}/${objectPath}`, { method: "POST", headers: this.h({ "content-type": mime, "x-upsert": "true" }), body: new Uint8Array(body) });
        if (!r.ok)
            throw new Error(`storage upload: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
    }
    async download(objectPath) {
        if (!OBJECT_RE.test(objectPath))
            throw new Error("bad object path " + objectPath);
        const r = await this.fetchImpl(`${this.url.replace(/\/$/, "")}/storage/v1/object/${BUCKET}/${objectPath}`, { headers: this.h() });
        if (!r.ok)
            throw new Error(`storage download: HTTP ${r.status}`);
        return Buffer.from(await r.arrayBuffer());
    }
}
// Tests: one queue of claims, the reports and the stored objects in memory.
export class MemoryPyqStore {
    queue = [];
    held = new Map();
    reports = [];
    objects = new Map();
    constructor(claims = []) { this.queue = claims.slice(); }
    async claim(holder) {
        const c = this.queue.shift();
        if (!c)
            return null;
        this.held.set(c.run.id, holder);
        return JSON.parse(JSON.stringify(c));
    }
    async report(runId, holder, status, result) {
        if (this.reports.some(r => r.runId === runId))
            return { duplicate: true };
        if (this.held.get(runId) !== holder)
            throw new Error(`run ${runId} isn't held by ${holder}`);
        if (status === "succeeded" && result.extraction) {
            const sha = crypto.createHash("sha256").update(result.extraction.patch, "utf8").digest("hex");
            if (sha !== result.extraction.patch_sha256)
                throw new Error("patch_sha256 does not match the patch");
        }
        if (status === "failed" && !result.error)
            throw new Error("a failure needs its error");
        this.reports.push({ runId, status, result: JSON.parse(JSON.stringify(result)) });
        return { duplicate: false };
    }
    async upload(objectPath, body, mime) { if (!OBJECT_RE.test(objectPath))
        throw new Error("bad object path " + objectPath); this.objects.set(objectPath, { body, mime }); }
    async download(objectPath) { const o = this.objects.get(objectPath); if (!o)
        throw new Error("storage download: HTTP 404"); return o.body; }
}
