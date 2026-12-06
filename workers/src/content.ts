/*
 * Reading the repo's content the way the pipeline counts it: from the files
 * (content/PIPELINE.md "Counting"), never from memory.
 *   - items of a bank / chapter, and their review status;
 *   - each pack's chapters and weights through the platform's own normaliser
 *     (core/exam-packs.js syllabus(), with packs/<id>/pack.js);
 *   - the blind solver's keyless, shuffled copy (the PIPELINE's strip list at
 *     every level) and the comparison of its answers with the keys;
 *   - samples for the owner (stem, options, key, explanation).
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import crypto from "node:crypto";
import type { Sample } from "./db.js";

export interface Item {
  id: string; bank: string; qtype: string; rev: number;
  syllabus: { topic: string };
  packs: Record<string, { level: string }>;
  content: { en: Record<string, unknown> };
  key?: Record<string, unknown>;
  review: { status: string; log: { from: string; to: string; by: string; at: string; note: string }[] };
  [k: string]: unknown;
}

export const chapterFile = (repo: string, bank: string, chapter: string) => path.join(repo, "content", bank, chapter.replace(new RegExp("^" + bank + "\\."), "") + ".jsonl");
export const bankOf = (chapter: string) => chapter.split(".")[0];

export function readItems(file: string): Item[] {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, "utf8").split("\n").filter(l => l.trim()).map(l => JSON.parse(l) as Item);
}
export function bankItems(repo: string, bank: string): { file: string; item: Item }[] {
  const dir = path.join(repo, "content", bank);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith(".jsonl")).sort().flatMap(f => readItems(path.join(dir, f)).map(item => ({ file: f, item })));
}
export function banks(repo: string): string[] {
  const dir = path.join(repo, "content");
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter(b => !b.startsWith("_") && fs.existsSync(path.join(dir, b, "syllabus.json"))).sort() : [];
}
// item id -> chapter id (from the file it lives in).
export function itemChapters(repo: string): Map<string, string> {
  const m = new Map<string, string>();
  for (const b of banks(repo)) for (const { file, item } of bankItems(repo, b)) m.set(item.id, b + "." + file.replace(/\.jsonl$/, ""));
  return m;
}
// Per chapter: items by status.
export function coverage(repo: string): Map<string, Record<string, number>> {
  const out = new Map<string, Record<string, number>>();
  for (const b of banks(repo)) for (const { file, item } of bankItems(repo, b)) {
    const ch = b + "." + file.replace(/\.jsonl$/, "");
    const c = out.get(ch) || {};
    c[item.review.status] = (c[item.review.status] || 0) + 1;
    out.set(ch, c);
  }
  return out;
}

export interface PackChapter { pack: string; status: string; subject: string; chapter: string; bank: string; weight: number; name: string }
// Every pack's chapters with weights (core/exam-packs.js on the clone's pack.js files).
export function packChapters(repo: string): { packs: { id: string; status: string; name: string }[]; chapters: PackChapter[] } {
  const g = globalThis as Record<string, unknown>;
  const saved = { self: g.self, LOADER: g.LOADER, EXAM_PACKS: g.EXAM_PACKS };
  g.self = globalThis; g.LOADER = { register() {} };
  const req = createRequire(path.join(repo, "package.json"));
  const load = (f: string) => { const p = req.resolve(f); delete req.cache[p]; return req(p); };
  try {
    const P = load(path.join(repo, "core", "exam-packs.js"));
    g.EXAM_PACKS = P;
    const packs: { id: string; status: string; name: string }[] = [];
    const chapters: PackChapter[] = [];
    for (const id of fs.readdirSync(path.join(repo, "packs")).sort()) {
      const pj = path.join(repo, "packs", id, "pack.json");
      if (id === "sat" || !fs.existsSync(pj) || !fs.existsSync(path.join(repo, "packs", id, "pack.js"))) continue;
      const json = JSON.parse(fs.readFileSync(pj, "utf8"));
      try { load(path.join(repo, "packs", id, "pack.js")); } catch { continue; }
      if (!P.get(id)) continue;
      // A paused pack (pack.json "paused": true, the site's own switch; owner, 2026-12-06)
      // reads as status "paused": the ranking skips it (scoring.ts SKIPPED).
      const status = json.paused === true ? "paused" : String(json.status || "beta");
      packs.push({ id, status, name: P.text(json.names && json.names.full) || id });
      for (const sec of P.syllabus(id)) for (const sub of sec.subjects) for (const ch of sub.chapters) {
        chapters.push({ pack: id, status, subject: sub.id, chapter: ch.id, bank: bankOf(ch.id), weight: typeof ch.weight === "number" ? ch.weight : 0, name: ch.name });
      }
    }
    return { packs, chapters };
  } finally {
    Object.assign(g, saved);
  }
}

// ── The blind solver's copy ──
// content/PIPELINE.md "Blind solving" and xp-item-solver step 1, at every level.
const STRIP = new Set(["key", "explanation", "why", "hint", "answer", "correct", "solution", "notes", "note", "review", "revisions"]);
export function stripKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(stripKeys);
  if (v && typeof v === "object") {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) if (!STRIP.has(k)) o[k] = stripKeys(x);
    return o;
  }
  return v;
}
// A seeded permutation (the same seed always shuffles the same way).
export function permutation(n: number, seed: string): number[] {
  const idx = [...Array(n).keys()];
  let h = crypto.createHash("sha256").update(seed).digest();
  for (let i = n - 1; i > 0; i--) {
    if (h.length < 4) h = crypto.createHash("sha256").update(h).digest();
    const r = h.readUInt32BE(0) % (i + 1);
    h = h.subarray(4);
    [idx[i], idx[r]] = [idx[r], idx[i]];
  }
  return idx;
}
// Keyless items with options shuffled (except fixed-order types); perm[i] = the original index shown at i.
export function blindCopy(items: Item[], seed: string): { lines: string[]; perms: Record<string, number[]> } {
  const perms: Record<string, number[]> = {};
  const lines = items.map(it => {
    const copy = stripKeys(it) as Item;
    const en = copy.content.en as Record<string, unknown>;
    const opts = Array.isArray(en.options) ? (en.options as string[]) : null;
    const fixed = it.fixedOrder === true || ["quant-comparison", "select-sentence", "assertion-reason", "statement-count"].includes(it.qtype);
    if (opts && !fixed) {
      const p = permutation(opts.length, seed + ":" + it.id);
      perms[it.id] = p;
      en.options = p.map(i => opts[i]);
    } else if (opts) perms[it.id] = opts.map((_, i) => i);
    delete (copy as Record<string, unknown>).fixedOrder;
    return JSON.stringify({ id: copy.id, qtype: copy.qtype, syllabus: copy.syllabus, packs: copy.packs, content: { en: copy.content.en }, fig: copy.fig ?? null, set: copy.set ?? null, provenance: copy.provenance ?? null });
  });
  return { lines, perms };
}

// The solver's answer for one item (its own file, solver-answers.jsonl):
// { id, choices: [option text, ...] } or { id, value: "12.5" }, verdict, reason.
export interface SolverAnswer { id: string; choices?: string[]; value?: string | number; verdict?: string; reason?: string }
export type Compare = "agree" | "disagree" | "flagged" | "unchecked" | "missing";

const norm = (s: unknown) => String(s ?? "").replace(/\s+/g, " ").trim();
function toNumber(v: unknown): number | null {
  const s = String(v ?? "").replace(/[$,\s]/g, "").replace(/\\frac\{(-?\d+)\}\{(\d+)\}/, "$1/$2");
  const f = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(s);
  if (f) return Number(f[2]) ? Number(f[1]) / Number(f[2]) : null;
  const n = Number(s);
  return Number.isFinite(n) && s !== "" ? n : null;
}
// The harness compares (not the solver): the solver never sees the key.
export function compareAnswer(item: Item, ans: SolverAnswer | undefined): Compare {
  if (!ans) return "missing";
  if (ans.verdict && !["agree", "answered", "ok", ""].includes(String(ans.verdict))) return "flagged";
  const key = item.key || {};
  const en = item.content.en as Record<string, unknown>;
  if (Array.isArray(key.correct) && Array.isArray(en.options) && Array.isArray(ans.choices)) {
    const opts = (en.options as string[]).map(norm);
    const picked = ans.choices.map(c => opts.indexOf(norm(c)));
    if (picked.some(i => i < 0)) return "disagree";
    const want = [...(key.correct as number[])].sort((a, b) => a - b).join(",");
    return [...new Set(picked)].sort((a, b) => a - b).join(",") === want ? "agree" : "disagree";
  }
  if (item.qtype === "numeric" && ans.value !== undefined) {
    const v = toNumber(ans.value);
    if (v === null) return "disagree";
    const tol = typeof key.tolerance === "number" ? key.tolerance : 1e-9;
    if (Array.isArray(key.range) && v >= Number(key.range[0]) - tol && v <= Number(key.range[1]) + tol) return "agree";
    if (Array.isArray(key.answers) && (key.answers as unknown[]).some(a => { const n = toNumber(a); return n !== null && Math.abs(n - v) <= Math.max(tol, 1e-9 * Math.abs(n)); })) return "agree";
    return "disagree";
  }
  return "unchecked";
}

// What the owner sees in the Approvals tab and the digest (authored order; the
// key as option indexes, or the numeric answers).
export function sampleOf(it: Item): Sample {
  const en = it.content.en as Record<string, unknown>;
  const s: Sample = { id: it.id, qtype: it.qtype, stem: String(en.stem ?? en.assertion ?? ""), options: Array.isArray(en.options) ? (en.options as string[]).map(String) : [],
    key: it.key ? (it.key.correct ?? it.key.answers ?? it.key.range ?? null) : null, explanation: String(en.explanation ?? "") };
  if (Array.isArray(en.statements)) s.statements = (en.statements as unknown[]).map(String);
  if (Array.isArray(en.listI)) s.listI = (en.listI as unknown[]).map(String);
  if (Array.isArray(en.listII)) s.listII = (en.listII as unknown[]).map(String);
  if (it.qtype === "assertion-reason") s.stem = `Assertion: ${String(en.assertion ?? "")}\nReason: ${String(en.reason ?? "")}`;
  const cut = (x: string, n: number) => (x.length > n ? x.slice(0, n) + "…" : x);
  s.stem = cut(s.stem, 2000); s.explanation = cut(s.explanation, 2000); s.options = s.options.map(o => cut(o, 400));
  return s;
}

// Factual banks get the fact-checker (content/PIPELINE.md step 2b).
export const FACTUAL_BANKS = new Set(["bio", "chem", "gs", "mh-gs", "ca"]);
