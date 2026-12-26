// Shared decoder for content-audit scripts (tests/audit-*.js). Mirrors loadSection in validate-bank.js.
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
function loadSection(section) {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "v4", section + ".json"), "utf8"));
  const S = raw.strings, P = raw.passages;
  return raw.questions.map((r, i) => {
    const q = { idx: i, section, id: r.id, topic: r.t, difficulty: r.d || "(none)", question: S[r.q], explanation: S[r.e] };
    if (Array.isArray(r.a)) { q.spr = true; q.answers = r.a; q.tol = r.tol; }
    else { q.options = (r.o || []).map(k => S[k]); q.correct = r.c; }
    if (r.p !== undefined) q.passage = P[r.p];
    if (r.fig !== undefined) q.fig = r.fig;
    if (r.tip !== undefined) q.tip = r.tip;
    if (r.k !== undefined) {
      const kit = (raw.kits || [])[r.k];
      if (kit) { q.hint = raw.codes[kit[0]] || null; if (kit.length > 1) q.why = kit.slice(1).map(c => raw.codes[c]); }
    }
    return q;
  });
}
function loadAll() { const d = {}; for (const s of ["reading", "writing", "math"]) d[s] = loadSection(s); return d; }
// Seeded PRNG (mulberry32)
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
module.exports = { loadSection, loadAll, rng, ROOT };
