/*
 * The jobs' database access (supabase/migrations/20261120000001_content_agents.sql),
 * behind one interface with three implementations:
 *   RestDb      Supabase over PostgREST with the service role key (production)
 *   FixtureDb   a local JSON file with the same rules (tests, `FIXTURE=...`)
 *   DryRunDb    wraps either: reads go through, writes are logged and kept in
 *               memory only (`--dry-run`)
 * Report comments are never read: only counts and item IDs.
 */
import fs from "node:fs";
import crypto from "node:crypto";
import { istDay, RunLog } from "./util.js";
import type { Job } from "./config.js";

export type RunStatus = "running" | "ok" | "failed" | "skipped" | "budget";
export interface RunRow {
  id: number; job: Job; day: string; started_at: string; finished_at: string | null; status: RunStatus; dry_run: boolean;
  cost_usd: number; budget_usd: number | null; input_tokens: number; output_tokens: number; cache_read_tokens: number; cache_write_tokens: number;
  model: string | null; summary: string; log_url: string | null;
}
export type RunPatch = Partial<Pick<RunRow, "status" | "finished_at" | "cost_usd" | "input_tokens" | "output_tokens" | "cache_read_tokens" | "cache_write_tokens" | "summary" | "log_url">>;

export interface Priority {
  id?: number; run_id?: number | null; day: string; rank: number; kind: "chapter" | "new-exam";
  bank: string | null; chapter: string | null; packs: string[]; exam_request_id: string | null;
  score: number; parts: Record<string, number>; rationale: string; status: "open" | "taken" | "done" | "skipped";
}

export interface Sample { id: string; qtype: string; stem: string; options: string[]; key: unknown; explanation: string; statements?: string[]; listI?: string[]; listII?: string[] }
export interface BatchSummary {
  items_added?: number; item_ids?: string[]; chapters?: string[]; banks?: string[]; packs?: string[];
  excluded?: { id: string; reason: string }[]; report_items?: string[]; fix_rounds?: number; new_pack?: string | null;
  request_name?: string | null; reports_closed?: number; files?: { path: string; status: string }[]; pack_json?: string; [k: string]: unknown;
}
export type BatchStatus = "pending_approval" | "approved" | "rejected" | "publishing" | "published" | "failed" | "expired";
export interface Batch {
  id: string; run_id: number | null; priority_id: number | null; created_at: string; kind: "chapter" | "new-exam";
  bank: string | null; chapter: string | null; pack_id: string | null; exam_request_id: string | null; branch: string;
  base_sha: string; patch: string; patch_sha256: string; phase4c_commit: string | null;
  status: BatchStatus; summary: BatchSummary; samples: Sample[]; verdicts: Record<string, unknown>; solver_agreement: number | null;
  cost_usd: number; tokens: Record<string, number>; log_url: string | null; decided_at: string | null; decision_note: string | null;
  display_name: string | null; note_used_at: string | null; publish_started_at: string | null; published_at: string | null;
  published_commit: string | null; fail_reason: string | null;
}
export type NewBatch = Omit<Batch, "id" | "created_at" | "status" | "decided_at" | "decision_note" | "display_name" | "note_used_at" | "publish_started_at" | "published_at" | "published_commit" | "phase4c_commit" | "fail_reason">;
export interface TransitionPatch { published_commit?: string; phase4c_commit?: string; fail_reason?: string; note_used_at?: string; summary?: BatchSummary; log_url?: string }
export const sha256 = (text: string) => crypto.createHash("sha256").update(text, "utf8").digest("hex");

export interface ExamRequest { id: string; name: string; name_norm: string; status: string; requests: number; pack_id: string | null; created_at: string; status_at?: string | null; reason?: string | null }
export interface Signals {
  range?: { from: string; to: string; days: number };
  exam_traffic: { exam: string; views: number; sessions: number }[];
  open_reports: { item_id: string; open: number; wrong_answer: number; packs: string[] }[];
  requests: ExamRequest[];
  struggle: { pack: string; chapter: string; learners: number; answered: number; correct: number }[];
}

export interface Db {
  startRun(job: Job, o: { budgetUsd: number | null; model: string | null; dryRun: boolean }): Promise<number>;
  updateRun(id: number, patch: RunPatch): Promise<void>;
  spend(day?: string): Promise<number>;
  reserve(runId: number | null, maxUsd: number, capUsd: number): Promise<number | null>;
  settle(id: number, costUsd: number): Promise<void>;
  syncCost(day: string, usdInr: number): Promise<number>;
  signals(days: number): Promise<Signals>;
  insertPriorities(rows: Priority[]): Promise<Priority[]>;
  priorities(day: string): Promise<Priority[]>;
  setPriorityStatus(id: number, status: Priority["status"]): Promise<void>;
  listBatches(statuses: BatchStatus[]): Promise<Batch[]>;
  insertBatch(b: NewBatch): Promise<Batch>;
  transitionBatch(id: string, from: BatchStatus, to: BatchStatus, patch?: TransitionPatch): Promise<Batch | null>;
  tryLock(name: string, holder: string, ttlSec: number): Promise<boolean>;
  unlock(name: string, holder: string): Promise<void>;
  examRequests(statuses: string[]): Promise<ExamRequest[]>;
  setExamStatus(id: string, status: string, o?: { packId?: string | null; reason?: string | null; displayName?: string | null }): Promise<void>;
  closeReports(itemIds: string[]): Promise<number>;
  runs(sinceIso: string): Promise<RunRow[]>;
}

// The jobs' own edges (the migration's agent_batch_transition and trigger).
export const JOB_EDGES: [BatchStatus, BatchStatus][] = [["approved", "publishing"], ["publishing", "published"], ["publishing", "failed"], ["pending_approval", "expired"], ["rejected", "rejected"], ["published", "published"]];
export const jobEdgeOk = (from: BatchStatus, to: BatchStatus) => JOB_EDGES.some(([a, b]) => a === from && b === to);

// ── Supabase (PostgREST, service role) ──
export class RestDb implements Db {
  constructor(private url: string, private key: string, private fetchImpl: typeof fetch = fetch) {}
  private async req(method: string, path: string, body?: unknown, prefer?: string): Promise<{ data: unknown; headers: Headers }> {
    const res = await this.fetchImpl(this.url.replace(/\/$/, "") + "/rest/v1/" + path, {
      method,
      headers: { apikey: this.key, Authorization: "Bearer " + this.key, "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) throw new Error(`Supabase ${method} ${path.split("?")[0]}: ${res.status} ${text.slice(0, 300)}`);
    return { data: text ? JSON.parse(text) : null, headers: res.headers };
  }
  private rpc<T>(name: string, args: Record<string, unknown>): Promise<T> { return this.req("POST", "rpc/" + name, args).then(r => r.data as T); }
  private q = (vals: string[]) => "(" + vals.map(v => '"' + String(v).replace(/["\\]/g, "") + '"').join(",") + ")";

  async startRun(job: Job, o: { budgetUsd: number | null; model: string | null; dryRun: boolean }) {
    const r = await this.req("POST", "agent_runs", { job, budget_usd: o.budgetUsd, model: o.model, dry_run: o.dryRun }, "return=representation");
    return (r.data as RunRow[])[0].id;
  }
  async updateRun(id: number, patch: RunPatch) { await this.req("PATCH", "agent_runs?id=eq." + Number(id), patch, "return=minimal"); }
  async spend(day?: string) { return Number(await this.rpc("agent_spend", { p_day: day || null })) || 0; }
  async reserve(runId: number | null, maxUsd: number, capUsd: number) { const r = await this.rpc<number | null>("agent_reserve", { p_run: runId, p_max: maxUsd, p_cap: capUsd }); return r === null || r === undefined ? null : Number(r); }
  async settle(id: number, costUsd: number) { await this.rpc("agent_settle", { p_id: id, p_cost: Math.round(costUsd * 10000) / 10000 }); }
  async syncCost(day: string, usdInr: number) { return Number(await this.rpc("agent_sync_cost", { p_day: day, p_usd_inr: usdInr })) || 0; }
  async signals(days: number) { return await this.rpc<Signals>("agent_priority_signals", { p_days: days }); }
  async insertPriorities(rows: Priority[]) {
    if (!rows.length) return [];
    return (await this.req("POST", "content_priorities", rows.map(({ id: _id, ...r }) => r), "return=representation")).data as Priority[];
  }
  async priorities(day: string) { return (await this.req("GET", `content_priorities?day=eq.${day}&order=rank.asc`)).data as Priority[]; }
  async setPriorityStatus(id: number, status: Priority["status"]) { await this.req("PATCH", "content_priorities?id=eq." + Number(id), { status }, "return=minimal"); }
  async listBatches(statuses: BatchStatus[]) {
    return (await this.req("GET", `content_batches?status=in.${this.q(statuses)}&order=created_at.asc`)).data as Batch[];
  }
  async insertBatch(b: NewBatch) { return ((await this.req("POST", "content_batches", b, "return=representation")).data as Batch[])[0]; }
  async transitionBatch(id: string, from: BatchStatus, to: BatchStatus, patch: TransitionPatch = {}) {
    return (await this.rpc<Batch | null>("agent_batch_transition", { p_id: id, p_from: from, p_to: to, p_patch: patch })) || null;
  }
  async tryLock(name: string, holder: string, ttlSec: number) { return (await this.rpc<boolean>("agent_try_lock", { p_name: name, p_holder: holder, p_ttl: ttlSec })) === true; }
  async unlock(name: string, holder: string) { await this.rpc("agent_unlock", { p_name: name, p_holder: holder }); }
  async examRequests(statuses: string[]) {
    const rows = (await this.req("GET", `exam_build_requests?status=in.${this.q(statuses)}&select=id,display_name,name_norm,status,request_count,pack_id,created_at,status_at,reason&order=request_count.desc,created_at.asc`)).data as Record<string, unknown>[];
    return rows.map(r => ({ id: String(r.id), name: String(r.display_name), name_norm: String(r.name_norm), status: String(r.status), requests: Number(r.request_count), pack_id: (r.pack_id as string) || null, created_at: String(r.created_at),
      status_at: (r.status_at as string) || null, reason: (r.reason as string) || null }));
  }
  async setExamStatus(id: string, status: string, o: { packId?: string | null; reason?: string | null; displayName?: string | null } = {}) {
    await this.rpc("set_exam_build_status", { p_id: id, p_status: status, p_pack_id: o.packId || null, p_reason: o.reason || null, p_display_name: o.displayName || null });
  }
  async closeReports(itemIds: string[]) {
    if (!itemIds.length) return 0;
    const r = await this.req("PATCH", `content_reports?item_id=in.${this.q(itemIds)}&status=neq.fixed`, { status: "fixed", status_at: new Date().toISOString() }, "return=minimal,count=exact");
    const m = /\/(\d+)$/.exec(r.headers.get("content-range") || "");
    return m ? Number(m[1]) : 0;
  }
  async runs(sinceIso: string) { return (await this.req("GET", `agent_runs?started_at=gte.${encodeURIComponent(sinceIso)}&dry_run=eq.false&order=started_at.asc`)).data as RunRow[]; }
}

// ── A local JSON database with the migration's rules (tests, fixtures) ──
export interface FixtureData {
  agent_runs: RunRow[]; content_priorities: Priority[]; content_batches: Batch[]; exam_build_requests: ExamRequest[];
  content_reports: { id: number; item_id: string; status: string; reason: string }[];
  cost_entries: { id: number; day: string; category: string; amount_inr: number; source: string; note: string }[];
  agent_locks: { name: string; holder: string; expires_at: string }[];
  agent_reservations: { id: number; run_id: number | null; day: string; max_usd: number; cost_usd: number | null }[];
  signals: Omit<Signals, "requests" | "open_reports">;
  seq: number;
}
export const emptyFixture = (): FixtureData => ({ agent_runs: [], content_priorities: [], content_batches: [], exam_build_requests: [], content_reports: [], cost_entries: [], agent_locks: [], agent_reservations: [], signals: { exam_traffic: [], struggle: [] }, seq: 1 });

export class FixtureDb implements Db {
  data: FixtureData;
  constructor(private file: string | null, data?: FixtureData, private now: () => Date = () => new Date()) {
    this.data = data || (file && fs.existsSync(file) ? { ...emptyFixture(), ...JSON.parse(fs.readFileSync(file, "utf8")) } : emptyFixture());
  }
  private save() { if (this.file) fs.writeFileSync(this.file, JSON.stringify(this.data, null, 1)); }
  private next() { return this.data.seq++; }
  async startRun(job: Job, o: { budgetUsd: number | null; model: string | null; dryRun: boolean }) {
    const id = this.next();
    this.data.agent_runs.push({ id, job, day: istDay(this.now()), started_at: this.now().toISOString(), finished_at: null, status: "running", dry_run: o.dryRun, cost_usd: 0, budget_usd: o.budgetUsd,
      input_tokens: 0, output_tokens: 0, cache_read_tokens: 0, cache_write_tokens: 0, model: o.model, summary: "", log_url: null });
    this.save();
    return id;
  }
  async updateRun(id: number, patch: RunPatch) { const r = this.data.agent_runs.find(x => x.id === id); if (r) Object.assign(r, patch); this.save(); }
  private spendNow(day?: string) {
    const d = day || istDay(this.now());
    return Math.round((this.data.agent_reservations || []).filter(r => r.day === d).reduce((s, r) => s + Number(r.cost_usd ?? r.max_usd), 0) * 10000) / 10000;
  }
  async spend(day?: string) { return this.spendNow(day); }
  // Check and insert with no await in between (the SQL version holds an advisory lock).
  async reserve(runId: number | null, maxUsd: number, capUsd: number) {
    if (!(maxUsd > 0)) throw new Error("invalid reservation");
    if (this.spendNow() + maxUsd > capUsd + 1e-9) return null;
    const id = this.next();
    (this.data.agent_reservations = this.data.agent_reservations || []).push({ id, run_id: runId, day: istDay(this.now()), max_usd: maxUsd, cost_usd: null });
    this.save();
    return id;
  }
  async settle(id: number, costUsd: number) { const r = (this.data.agent_reservations || []).find(x => x.id === id && x.cost_usd === null); if (r) r.cost_usd = costUsd; this.save(); }
  async syncCost(day: string, usdInr: number) {
    const usd = await this.spend(day);
    const inr = Math.round(usd * usdInr * 100) / 100;
    const src = "Anthropic (content agents)";
    this.data.cost_entries = this.data.cost_entries.filter(c => !(c.day === day && c.category === "ai" && c.source === src));
    if (inr > 0) this.data.cost_entries.push({ id: this.next(), day, category: "ai", amount_inr: inr, source: src, note: `USD ${usd.toFixed(2)} at ${usdInr} INR/USD` });
    this.save();
    return inr;
  }
  async signals(_days: number): Promise<Signals> {
    const open = new Map<string, { item_id: string; open: number; wrong_answer: number; packs: string[] }>();
    for (const r of this.data.content_reports.filter(x => x.status === "open")) {
      const e = open.get(r.item_id) || { item_id: r.item_id, open: 0, wrong_answer: 0, packs: [] };
      e.open++; if (r.reason === "wrong-answer") e.wrong_answer++;
      open.set(r.item_id, e);
    }
    return { exam_traffic: this.data.signals.exam_traffic || [], struggle: (this.data.signals.struggle || []).filter(s => s.learners >= 5),
      open_reports: [...open.values()], requests: this.data.exam_build_requests.filter(r => ["queued", "checking", "building", "review"].includes(r.status)) };
  }
  async insertPriorities(rows: Priority[]) { const out = rows.map(r => ({ ...r, id: this.next() })); this.data.content_priorities.push(...out); this.save(); return out; }
  async priorities(day: string) { return this.data.content_priorities.filter(p => p.day === day).sort((a, b) => a.rank - b.rank); }
  async setPriorityStatus(id: number, status: Priority["status"]) { const p = this.data.content_priorities.find(x => x.id === id); if (p) p.status = status; this.save(); }
  async listBatches(statuses: BatchStatus[]) { return this.data.content_batches.filter(b => statuses.includes(b.status)).sort((a, b) => a.created_at.localeCompare(b.created_at)); }
  async insertBatch(b: NewBatch) {
    if (this.data.content_batches.some(x => x.branch === b.branch)) throw new Error("duplicate branch " + b.branch);
    if (!b.patch || sha256(b.patch) !== b.patch_sha256 || !/^[0-9a-f]{40}$/.test(b.base_sha)) throw new Error("patch_sha256 does not match the patch");
    const row: Batch = { ...b, id: crypto.randomUUID(), created_at: this.now().toISOString(), status: "pending_approval", decided_at: null, decision_note: null, display_name: null,
      note_used_at: null, publish_started_at: null, published_at: null, published_commit: null, phase4c_commit: null, fail_reason: null };
    this.data.content_batches.push(row);
    this.save();
    return row;
  }
  async transitionBatch(id: string, from: BatchStatus, to: BatchStatus, patch: TransitionPatch = {}) {
    if (!jobEdgeOk(from, to)) throw new Error(`invalid batch transition ${from} -> ${to}`);
    const b = this.data.content_batches.find(x => x.id === id && x.status === from);
    if (!b) return null;
    b.status = to;
    if (to === "publishing") { b.publish_started_at = this.now().toISOString(); b.fail_reason = null; }
    if (to === "published" && !b.published_at) b.published_at = this.now().toISOString();
    if (to === "failed") b.fail_reason = String(patch.fail_reason || "failed").slice(0, 2000);
    if (patch.published_commit) b.published_commit = patch.published_commit;
    if (patch.phase4c_commit) b.phase4c_commit = patch.phase4c_commit;
    if (patch.note_used_at) b.note_used_at = patch.note_used_at;
    // item_ids and report_items are frozen (the trigger in the migration).
    if (patch.summary) { const { item_ids: _i, report_items: _r, files: _f, pack_json: _p, ...rest } = patch.summary; b.summary = { ...b.summary, ...rest }; }
    if (patch.log_url) b.log_url = patch.log_url;
    this.save();
    return { ...b };
  }
  // The admin's decision (admin_decide_batch); not part of Db: the jobs never call it.
  adminDecide(id: string, decision: "approve" | "reject", note: string | null, displayName: string | null) {
    const b = this.data.content_batches.find(x => x.id === id);
    if (!b || !["pending_approval", "failed"].includes(b.status)) throw new Error("nothing to decide");
    if (decision === "reject" && !note) throw new Error("a rejection needs a note");
    if (decision === "approve" && b.kind === "new-exam" && !displayName) throw new Error("a new exam needs the name to show");
    b.status = decision === "approve" ? "approved" : "rejected";
    b.decided_at = this.now().toISOString(); b.decision_note = note; b.fail_reason = null;
    if (decision === "approve" && b.kind === "new-exam") b.display_name = displayName;
    this.save();
  }
  async tryLock(name: string, holder: string, ttlSec: number) {
    const now = this.now();
    const l = this.data.agent_locks.find(x => x.name === name);
    if (l && new Date(l.expires_at) > now && l.holder !== holder) return false;
    this.data.agent_locks = this.data.agent_locks.filter(x => x.name !== name).concat([{ name, holder, expires_at: new Date(now.getTime() + ttlSec * 1000).toISOString() }]);
    this.save();
    return true;
  }
  async unlock(name: string, holder: string) { this.data.agent_locks = this.data.agent_locks.filter(x => !(x.name === name && x.holder === holder)); this.save(); }
  async examRequests(statuses: string[]) { return this.data.exam_build_requests.filter(r => statuses.includes(r.status)).sort((a, b) => b.requests - a.requests); }
  async setExamStatus(id: string, status: string, o: { packId?: string | null; reason?: string | null; displayName?: string | null } = {}) {
    const r = this.data.exam_build_requests.find(x => x.id === id) as (ExamRequest & { reason?: string | null; live_name?: string | null }) | undefined;
    if (!r) throw new Error("no such request");
    if (status === "rejected" && !o.reason) throw new Error("rejected needs a reason");
    if (status === "live" && (!o.packId || !o.displayName)) throw new Error("live needs a pack id and a display name");
    if (r.status !== status) r.status_at = this.now().toISOString();
    r.status = status;
    if (o.packId) r.pack_id = o.packId;
    r.reason = status === "rejected" || status === "queued" ? o.reason || null : null;
    if (o.displayName) r.live_name = o.displayName;
    this.save();
  }
  async closeReports(itemIds: string[]) {
    let n = 0;
    for (const r of this.data.content_reports) if (itemIds.includes(r.item_id) && r.status !== "fixed") { r.status = "fixed"; n++; }
    this.save();
    return n;
  }
  async runs(sinceIso: string) { return this.data.agent_runs.filter(r => r.started_at >= sinceIso && !r.dry_run); }
}

// ── --dry-run: reads through, writes logged and kept in memory ──
export class DryRunDb implements Db {
  private mem = new FixtureDb(null);
  private seen = new Map<string, Batch>();
  // countSpend: real Claude in a dry run still costs money, so its
  // reservations go to the real database.
  constructor(private inner: Db, private log: RunLog, private countSpend = false) {}
  private would(what: string) { this.log.info("dry run: would " + what); }
  async startRun(job: Job, o: { budgetUsd: number | null; model: string | null; dryRun: boolean }) { this.would(`log an agent_runs row for ${job}`); return this.mem.startRun(job, { ...o, dryRun: true }); }
  async updateRun(id: number, patch: RunPatch) { await this.mem.updateRun(id, patch); }
  async spend(day?: string) { return (await this.inner.spend(day)) + (await this.mem.spend(day)); }
  async reserve(runId: number | null, maxUsd: number, capUsd: number) { return this.countSpend ? this.inner.reserve(null, maxUsd, capUsd) : this.mem.reserve(runId, maxUsd, capUsd - (await this.inner.spend())); }
  async settle(id: number, costUsd: number) { return this.countSpend ? this.inner.settle(id, costUsd) : this.mem.settle(id, costUsd); }
  async syncCost(day: string, usdInr: number) { this.would(`upsert the ${day} AI cost in cost_entries at ${usdInr} INR/USD`); return 0; }
  signals(days: number) { return this.inner.signals(days); }
  async insertPriorities(rows: Priority[]) { this.would(`write ${rows.length} content_priorities rows`); return this.mem.insertPriorities(rows); }
  async priorities(day: string) { const m = await this.mem.priorities(day); return m.length ? m : this.inner.priorities(day); }
  async setPriorityStatus(id: number, status: Priority["status"]) { this.would(`set priority ${id} to ${status}`); }
  async listBatches(statuses: BatchStatus[]) {
    const rows = (await this.inner.listBatches(statuses)).concat(await this.mem.listBatches(statuses));
    for (const b of rows) this.seen.set(b.id, b);
    return rows.map(b => this.seen.get(b.id)!).filter(b => statuses.includes(b.status));
  }
  async insertBatch(b: NewBatch) { this.would(`insert a content_batches row for ${b.branch}`); const r = await this.mem.insertBatch(b); this.seen.set(r.id, r); return r; }
  async transitionBatch(id: string, from: BatchStatus, to: BatchStatus, patch: TransitionPatch = {}) {
    if (!jobEdgeOk(from, to)) throw new Error(`invalid batch transition ${from} -> ${to}`);
    const b = this.seen.get(id);
    if (!b || b.status !== from) return null;
    this.would(`move batch ${id} ${from} -> ${to}${patch.fail_reason ? " (" + patch.fail_reason.slice(0, 200) + ")" : ""}`);
    const { item_ids: _i, report_items: _r, files: _f, pack_json: _p, ...rest } = patch.summary || {};
    const next = { ...b, status: to, summary: { ...b.summary, ...rest }, fail_reason: to === "failed" ? patch.fail_reason || "failed" : b.fail_reason, published_commit: patch.published_commit || b.published_commit };
    this.seen.set(id, next);
    return next;
  }
  async tryLock(name: string) { this.would(`take the ${name} lock`); return true; }
  async unlock(name: string) { this.would(`release the ${name} lock`); }
  examRequests(statuses: string[]) { return this.inner.examRequests(statuses); }
  async setExamStatus(id: string, status: string, o: { packId?: string | null; reason?: string | null } = {}) { this.would(`set exam request ${id} to ${status}${o.reason ? " (" + o.reason + ")" : ""}`); }
  async closeReports(itemIds: string[]) { this.would(`close the reports of ${itemIds.length} item(s)`); return 0; }
  runs(sinceIso: string) { return this.inner.runs(sinceIso); }
}
