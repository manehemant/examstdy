#!/usr/bin/env node
/*
 * The signed-out landing's five questions (core/landing.js) for a pack whose
 * pack.json has a "landingFrom" block (the scholarship exams, msse-4 and
 * msse-7, 2026-12-06). Writes pack.json "landing" from the approved items of
 * the pack's banks: the past questions of landingFrom's exam, year and paper
 * that every medium shares (no provenance.pyq.shift: maths, the intelligence
 * test) and that a question link can show (tools/build-content.js linkPayload: one
 * option right, no set, no graded marks), hardest first (the pack's level,
 * then toughness), five plus up to ten spares. landingFrom.include lists
 * questions that are always there, first (an ad's ?q= question; its year may
 * be reserved for full papers: core/pyq.js linkable lets a landing-listed
 * question through). landingFrom.linkOnly lists ad questions that open from
 * their ?q= link but never show by default: written to landing.linkOnly, not
 * the five or the spares. They may be one medium's (provenance.pyq.shift, e.g.
 * msse-4 Q31, printed in the Marathi-medium paper only), since only the ad's
 * own visitors see them; otherwise the same rules (approved, this exam, year
 * and paper, a link payload). Until the pack has at least one such approved question
 * nothing is written, so the landing stays hidden (LANDING.has is false).
 *
 *   node tools/landing-five.js msse-4 msse-7     writes each pack.json, then run tools/build-packs.js
 *   node tools/landing-five.js --check msse-4    exit 1 when pack.json's landing is out of date
 *   --root <dir>                                 another checkout (tests)
 *
 * Seeded and deterministic: ties break by item ID.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { linkPayload } = require("./build-content.js");

const LEVEL_RANK = { hard: 3, "medium-hard": 2, medium: 1, easy: 0 };
const FIVE = 5, SPARES = 10;
const ABOUT = "The signed-out exam page (core/landing.js), written by tools/landing-five.js from landingFrom: five real past-paper questions from the paper, hardest first (landingFrom.include first), then spares. paper: the pyq.papers id whose minutes and marking score them. cutoffs: none (MSCE publishes cut-offs per scholarship type and district or taluka, not one figure).";

function readItems(root, banks) {
  const out = [];
  for (const b of banks) {
    const dir = path.join(root, "content", b);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter(x => x.endsWith(".jsonl")).sort()) {
      for (const line of fs.readFileSync(path.join(dir, f), "utf8").split("\n")) {
        if (!line.trim()) continue;
        try { out.push(JSON.parse(line)); } catch (_) { /* tools/validate reports bad lines */ }
      }
    }
  }
  return out;
}

// The landing block for json (pack.json) from items, or null when no question qualifies.
function landingFor(json, items) {
  const F = json.landingFrom;
  if (!F || typeof F !== "object") return null;
  const id = json.id;
  const fromPaper = items.filter(it => it && it.review && it.review.status === "approved" && it.packs && it.packs[id]).filter(it => {
    const y = it.provenance && it.provenance.pyq;
    return y && y.exam === F.exam && y.year === F.year && (!F.paper || y.paper === F.paper) && linkPayload(it, [id]);
  });
  // Shared questions only (no shift): a language section is one medium's, the landing is every visitor's.
  const ok = fromPaper.filter(it => !it.provenance.pyq.shift);
  if (!ok.length) return null;
  // Link-only: never in the five or the spares, so the default landing is unchanged.
  const linkOnly = (Array.isArray(F.linkOnly) ? F.linkOnly : []).filter(x => fromPaper.some(it => it.id === x));
  const rank = (it) => [-(LEVEL_RANK[it.packs[id].level] || 0), -((it.difficulty && it.difficulty.toughness) || 0), it.id];
  const cmp = (a, b) => { const x = rank(a), y = rank(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1; return 0; };
  const include = (Array.isArray(F.include) ? F.include : []).filter(x => ok.some(it => it.id === x) && !linkOnly.includes(x));
  const rest = ok.filter(it => !include.includes(it.id) && !linkOnly.includes(it.id)).sort(cmp).map(it => it.id);
  const all = include.concat(rest);
  const paper = ((json.pyq || {}).papers || []).find(p => p.id === F.paper) || ((json.pyq || {}).papers || [])[0];
  return {
    _about: ABOUT,
    body: F.body,
    hook: F.hook,
    stage: F.stage,
    nextStage: F.nextStage,
    paper: paper ? paper.id : F.paper,
    five: all.slice(0, FIVE),
    ...(all.length > FIVE ? { spare: all.slice(FIVE, FIVE + SPARES) } : {}),
    ...(linkOnly.length ? { linkOnly } : {}),
    cutoffs: [],
  };
}

function banksOf(json) { return [...new Set((json.syllabus || []).map(e => e && e.bank).filter(Boolean))]; }

function run(argv) {
  const args = argv.slice();
  const check = args.includes("--check");
  const ri = args.indexOf("--root");
  const root = ri >= 0 ? path.resolve(args[ri + 1]) : path.resolve(__dirname, "..");
  const ids = args.filter((a, i) => !a.startsWith("--") && !(ri >= 0 && i === ri + 1));
  let stale = 0;
  for (const id of ids) {
    const file = path.join(root, "packs", id, "pack.json");
    const raw = fs.readFileSync(file, "utf8"), json = JSON.parse(raw);
    const L = landingFor(json, readItems(root, banksOf(json)));
    const next = Object.assign({}, json);
    if (L) next.landing = L; else delete next.landing;
    const out = JSON.stringify(next, null, 2) + "\n";
    if (out === raw) { console.log(id + ": landing up to date" + (L ? " (" + L.five.length + " + " + (L.spare || []).length + " spares)" : " (none: no approved question yet, the landing stays hidden)")); continue; }
    if (check) { console.log(id + ": landing out of date"); stale++; continue; }
    fs.writeFileSync(file, out);
    console.log(id + ": " + (L ? "landing written: " + L.five.join(", ") : "landing removed (no approved question)"));
  }
  return stale;
}

if (require.main === module) process.exit(run(process.argv.slice(2)) ? 1 : 0);
module.exports = { landingFor, readItems, run };
