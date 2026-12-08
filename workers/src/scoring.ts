/*
 * The nightly ranking, deterministic (job "prioritise"; Claude only writes a
 * one-line rationale afterwards). One candidate per bank chapter (chapters
 * are shared by packs: phy.kinematics serves jee-main, jee-adv and neet) and
 * one per exam request the triage accepted ('building').
 *
 * For a chapter c of bank b, each part is 0..1:
 *   demand    sum over packs p that list c of traffic(p) x weight(p, c), over
 *             the largest such sum. traffic(p) = (views + 10) / sum(views + 10)
 *             across packs, so packs nobody has visited yet still count a little.
 *             weight(p, c) is the pack's chapter weight (pack.json, normalised by
 *             core/exam-packs.js; official or marked estimated).
 *   gap       1 - approved / TARGET_PER_CHAPTER (capped at 0): coverage from the
 *             files. Chapters without any approved item score 1.
 *   struggle  1 - accuracy for chapters with 5+ learners (synced progress,
 *             aggregated in SQL), scaled by how much was answered.
 *   reports   open reports on the chapter's items (wrong-answer reports count
 *             double), 5 or more -> 1.
 * score = 0.35 demand x (0.5 + 0.5 gap) + 0.25 gap + 0.2 struggle + 0.2 reports
 * A chapter is left out when its bank has no syllabus.json, it has an
 * unfinished batch (pending, approved, publishing), or its pending reviewed or
 * draft items already fill the gap. A new exam scores
 * 0.3 + 0.5 x log(1 + requests) / log(1 + most requests), so a well-requested
 * exam outranks a thin chapter but not a busy, empty one.
 */
import type { PackChapter } from "./content.js";
import type { Signals } from "./db.js";

export const WEIGHTS = { demand: 0.35, gap: 0.25, struggle: 0.2, reports: 0.2 };

export interface Candidate {
  key: string;                    // "chapter:phy.kinematics" or "exam:<request id>"
  kind: "chapter" | "new-exam";
  bank: string | null;
  chapter: string | null;
  packs: string[];
  examRequestId: string | null;
  name: string;
  score: number;
  parts: Record<string, number>;
  reportItems: string[];          // items with open reports in this chapter (fix them in the batch)
}

export interface ScoreInput {
  chapters: PackChapter[];
  coverage: Map<string, Record<string, number>>;       // chapter -> status -> count
  itemChapter: Map<string, string>;                    // item id -> chapter
  signals: Signals;
  banksWithSyllabus: Set<string>;
  busyChapters: Set<string>;                           // chapters with an unfinished batch
  target: number;
  packStatus?: Record<string, string>;                 // pack -> status ("hidden" and "paused" packs are skipped)
}

// Packs the ranking leaves out: hidden ones, and paused ones (content.ts
// packChapters: pack.json "paused"), whose chapters get no work unless a pack
// still offered uses them too (and then only for that pack's demand).
export const SKIPPED = ["hidden", "paused"];

const r4 = (x: number) => Math.round(x * 10000) / 10000;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export function scoreCandidates(inp: ScoreInput): Candidate[] {
  const packs = [...new Set(inp.chapters.map(c => c.pack))].filter(p => !SKIPPED.includes((inp.packStatus || {})[p]));
  const views = new Map(inp.signals.exam_traffic.map(t => [t.exam, Number(t.views) || 0]));
  const tTotal = packs.reduce((s, p) => s + (views.get(p) || 0) + 10, 0) || 1;
  const traffic = new Map(packs.map(p => [p, ((views.get(p) || 0) + 10) / tTotal]));

  const byChapter = new Map<string, { bank: string; name: string; packs: Set<string>; demand: number }>();
  for (const c of inp.chapters) {
    if (!traffic.has(c.pack)) continue;
    const e = byChapter.get(c.chapter) || { bank: c.bank, name: c.name, packs: new Set<string>(), demand: 0 };
    e.packs.add(c.pack);
    e.demand += (traffic.get(c.pack) || 0) * Math.max(0, c.weight);
    byChapter.set(c.chapter, e);
  }
  const maxDemand = Math.max(1e-9, ...[...byChapter.values()].map(e => e.demand));

  // Struggle per chapter (several packs may report the same chapter).
  const struggle = new Map<string, { answered: number; correct: number }>();
  for (const s of inp.signals.struggle) {
    if (Number(s.learners) < 5) continue;
    const e = struggle.get(s.chapter) || { answered: 0, correct: 0 };
    e.answered += Number(s.answered) || 0; e.correct += Number(s.correct) || 0;
    struggle.set(s.chapter, e);
  }
  // Reports per chapter.
  const reports = new Map<string, { n: number; items: string[] }>();
  for (const r of inp.signals.open_reports) {
    const ch = inp.itemChapter.get(r.item_id);
    if (!ch) continue;
    const e = reports.get(ch) || { n: 0, items: [] };
    e.n += (Number(r.open) || 0) + (Number(r.wrong_answer) || 0);
    e.items.push(r.item_id);
    reports.set(ch, e);
  }

  const out: Candidate[] = [];
  for (const [chapter, e] of byChapter) {
    if (!inp.banksWithSyllabus.has(e.bank) || inp.busyChapters.has(chapter)) continue;
    const cov = inp.coverage.get(chapter) || {};
    const approved = cov.approved || 0;
    const inFlight = (cov.reviewed || 0) + (cov["solved-agree"] || 0) + (cov["auto-checked"] || 0);
    const gap = clamp01(1 - approved / inp.target);
    const rep = reports.get(chapter);
    const st = struggle.get(chapter);
    // Nothing to add and nothing to fix: skip.
    if (approved + inFlight >= inp.target && !rep) continue;
    const parts = {
      demand: r4(e.demand / maxDemand),
      gap: r4(gap),
      struggle: st && st.answered > 0 ? r4(clamp01(1 - st.correct / st.answered) * clamp01(Math.log10(1 + st.answered) / 3)) : 0,
      reports: rep ? r4(clamp01(rep.n / 5)) : 0,
    };
    const score = WEIGHTS.demand * parts.demand * (0.5 + 0.5 * parts.gap) + WEIGHTS.gap * parts.gap + WEIGHTS.struggle * parts.struggle + WEIGHTS.reports * parts.reports;
    out.push({ key: "chapter:" + chapter, kind: "chapter", bank: e.bank, chapter, packs: [...e.packs].sort(), examRequestId: null, name: e.name,
      score: r4(score), parts, reportItems: rep ? [...new Set(rep.items)].sort() : [] });
  }

  // (A request triaged to a paused pack's id, e.g. "UPSC" -> upsc-pre, waits with it.)
  const building = inp.signals.requests.filter(r => r.status === "building" && !(r.pack_id && SKIPPED.includes((inp.packStatus || {})[r.pack_id])));
  const maxReq = Math.max(1, ...building.map(r => Number(r.requests) || 0));
  for (const r of building) {
    const req = Math.log(1 + (Number(r.requests) || 0)) / Math.log(1 + maxReq);
    out.push({ key: "exam:" + r.id, kind: "new-exam", bank: null, chapter: null, packs: r.pack_id ? [r.pack_id] : [], examRequestId: r.id, name: r.name,
      score: r4(0.3 + 0.5 * req), parts: { requests: Number(r.requests) || 0, demand: r4(req) }, reportItems: [] });
  }
  // Highest score first; ties by key, so the order is stable.
  return out.sort((a, b) => b.score - a.score || a.key.localeCompare(b.key));
}

// The owner's focus: each candidate's score times the LARGEST weight of the
// packs it serves (a GS chapter shared by UPSC and MPSC gets 1), stored as
// parts.focus; weight 0 (and any pack not in the map) drops it. New exams
// stay only when NEW_EXAMS is on (weight 1 then: they are still owner-approved).
export function applyFocus(cands: Candidate[], weights: Record<string, number>, newExams: boolean): Candidate[] {
  const out: Candidate[] = [];
  for (const c of cands) {
    const w = c.kind === "new-exam" ? (newExams ? 1 : 0) : Math.max(0, ...c.packs.map(p => weights[p] ?? 0));
    if (!(w > 0)) continue;
    out.push({ ...c, score: r4(c.score * w), parts: { ...c.parts, focus: w } });
  }
  return out.sort((a, b) => b.score - a.score || a.key.localeCompare(b.key));
}

// "Focus: UPSC and MPSC, then GRE; NEET and JEE Main small share" from the weights.
const PACK_NAMES: Record<string, string> = { "msse-4": "Scholarship Class 4", "msse-7": "Scholarship Class 7", "upsc-pre": "UPSC", "mpsc-pre": "MPSC", gre: "GRE", neet: "NEET", "jee-main": "JEE Main", "jee-adv": "JEE Advanced", sat: "SAT" };
export function focusLine(weights: Record<string, number>): string {
  const tier = (lo: number, hi: number) => Object.entries(weights).filter(([, w]) => w >= lo && w < hi).sort((a, b) => b[1] - a[1]).map(([p]) => PACK_NAMES[p] || p);
  const and = (xs: string[]) => xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1];
  const first = tier(0.9, Infinity), then = tier(0.5, 0.9), small = tier(Number.MIN_VALUE, 0.5);
  const parts = [first.length ? and(first) : "", then.length ? "then " + and(then) : ""].filter(Boolean).join(", ");
  return "Focus: " + (parts || "nothing") + (small.length ? "; " + and(small) + " small share" : "");
}
