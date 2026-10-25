#!/usr/bin/env node
// Wrong-choice notes on Phase 2C figure questions, checked against the fig data:
// each note's claim about its choice is recomputed.   node tests/fig-notes-check.js
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const C = require(path.join(ROOT, "coach.js"));
const raw = require(path.join(ROOT, "data/v4/math.json"));
const S = raw.strings;
const norm = (t) => String(t).replace(/−/g, "-").replace(/\s+/g, " ").trim();
function val(t) { t = norm(t).replace(/[$°%]/g, ""); let m; if ((m = /^\((-?[\d.\/]+), (-?[\d.\/]+)\)$/.exec(t))) return [val(m[1]), val(m[2])]; if ((m = /^(-?\d+)\/(\d+)$/.exec(t))) return +m[1] / +m[2]; if (/^-?\d+(\.\d+)?$/.test(t)) return +t; return null; }
const near = (a, b) => a !== null && b !== null && Math.abs(a - b) < 1e-6;
function lineOf(t) { // y = mx + b (also g(x) =), fractions in parentheses
  if (!/x/.test(t)) return null;
  t = norm(t).replace(/^(y|g\(x\)|f\(x\)) = /, "");
  let m = 0, b = 0;
  for (let term of t.replace(/ - /g, " + -").split(" + ")) {
    term = term.trim(); let mm;
    if ((mm = /^(-?)\((\d+)\/(\d+)\)x$/.exec(term))) m += (mm[1] ? -1 : 1) * mm[2] / mm[3];
    else if ((mm = /^(-?)(\d*\.?\d*)x$/.exec(term))) m += (mm[1] ? -1 : 1) * (mm[2] === "" ? 1 : +mm[2]);
    else if ((mm = /^(-?)x\/(\d+)$/.exec(term))) m += (mm[1] ? -1 : 1) / mm[2];
    else if (val(term) !== null) b += val(term); else return null;
  }
  return { m, b };
}
function vertexForm(t) { // y = a(x − h)² + k
  t = norm(t).replace(/^y = /, "");
  const mm = /^(-?)(?:\((\d+)\/(\d+)\)|(\d*\.?\d*))\(x ([+-]) ([\d.]+)\)²(?: ([+-]) ([\d.]+))?$/.exec(t);
  if (!mm) return null;
  const a = (mm[1] ? -1 : 1) * (mm[2] ? mm[2] / mm[3] : mm[4] === "" ? 1 : +mm[4]);
  return { a, h: mm[5] === "-" ? +mm[6] : -mm[6], k: mm[7] ? (mm[7] === "+" ? 1 : -1) * +mm[8] : 0 };
}
const stats = {}, ex = {};
function rec(code, ok, d) { const s = stats[code] = stats[code] || { n: 0, bad: 0, un: 0 }; s.n++; if (ok === null) s.un++; else if (!ok) { s.bad++; (ex[code] = ex[code] || []).length < 2 && ex[code].push(d); } }

for (const r of raw.questions) {
  if (!r.fig || r.k === undefined || !r.o) continue;
  const kit = raw.kits[r.k]; if (kit.length < 2) continue;
  const f = r.fig, q = norm(S[r.q]), opts = r.o.map(i => S[i]), key = opts[r.c], kv = val(key);
  kit.slice(1).forEach((ci, k) => {
    const code = raw.codes[ci]; if (!code || !C.rationaleText(code, opts[k])) return;
    const o = opts[k], ov = val(o); let ok = null;
    const d = { q: q.slice(0, 120), o, key, fig: JSON.stringify(f).slice(0, 200) };
    const sumBars = f.type === "bar" ? f.series.flatMap(s => s.vals).reduce((a, b) => a + b, 0) : null;
    switch (code) {
      case "stat-sum": ok = f.type === "bar" ? near(ov, sumBars) : f.type === "hist" ? near(ov, f.bins.reduce((s, b, i) => s + parseFloat(b) * f.counts[i], 0)) : null; break;
      case "mean-range": { const v = f.type === "bar" ? f.series.flatMap(s => s.vals) : null; ok = v ? near(ov, Math.max(...v) - Math.min(...v)) : null; break; }
      case "coords-swap": ok = Array.isArray(ov) && Array.isArray(kv) ? near(ov[0], kv[1]) && near(ov[1], kv[0]) : null; break;
      case "line-slope-sign": case "slope-dir": { const a = lineOf(o), b = lineOf(key); ok = a && b ? near(a.m, -b.m) && a.m !== 0 : (ov !== null && kv !== null ? near(ov, -kv) : null); break; }
      case "line-int-sign": { const a = lineOf(o), b = lineOf(key); ok = a && b ? near(a.b, -b.b) && near(a.m, b.m) : (Array.isArray(ov) && Array.isArray(kv) ? near(ov[1], -kv[1]) : null); break; }
      case "line-recip": { const a = lineOf(o), b = lineOf(key); ok = a && b ? near(a.m, 1 / b.m) : (ov !== null && kv ? near(ov, 1 / kv) : null); break; }
      case "shift-slope": { const a = lineOf(o), b = lineOf(key); ok = a && b ? !near(a.m, b.m) : null; break; }
      case "shift-sign": { const a = lineOf(o), b = lineOf(key), L = f.curves && f.curves[0]; ok = a && b && L ? near(a.m, b.m) && near(a.b - L.b, -(b.b - L.b)) : null; break; }
      case "vx-sign": case "vy-sign": case "par-open": {
        const a = vertexForm(o), b = vertexForm(key);
        if (a && b) ok = code === "vx-sign" ? near(a.h, -b.h) && b.h !== 0 : code === "vy-sign" ? near(a.k, -b.k) && b.k !== 0 : near(a.a, -b.a);
        else if (Array.isArray(ov) && Array.isArray(kv)) ok = code === "vx-sign" ? near(ov[0], -kv[0]) : code === "vy-sign" ? near(ov[1], -kv[1]) : null;
        break;
      }
      case "angle-one": case "angle-sum": {
        const angs = (f.items || []).filter(it => it[0] === "text" && /^\d+°$/.test(it[3])).map(it => parseInt(it[3], 10));
        ok = angs.length >= 2 ? (code === "angle-sum" ? near(ov, angs[0] + angs[1]) : angs.some(a => near(ov, 180 - a))) : null; break;
      }
      case "insc-central": ok = kv !== null ? near(ov, 2 * kv) : null; break;
      case "scat-below": { const [m0, b0] = f.fit || []; ok = f.fit ? near(ov, f.pts.filter(p => p[1] < m0 * p[0] + b0).length) : null; break; }
      case "hist-mode-bin": { const i = f.counts.indexOf(Math.max(...f.counts)); ok = norm(o) === norm(f.bins[i]); break; }
      case "hist-strict": { const mm = /at (least|most) (\d+)/.exec(q); if (mm) { const kk = +mm[2], lo = (b) => parseFloat(b); const v = f.bins.reduce((s, b, i) => s + ((mm[1] === "least" ? lo(b) > kk : lo(b) < kk) ? f.counts[i] : 0), 0); ok = near(ov, v); } break; }
      case "tw-whole": case "tw-wrong-group": case "tw-one-group": case "tw-group-share": case "tw-complement": {
        if (f.type !== "table") break;
        const body = f.rows.map(rr => rr.slice(1).map(x => (x === "?" ? null : +x)));
        const R = body.length, Cn = body[0].length, grand = body[R - 1][Cn - 1];
        for (let i = 0; i < R; i++) for (let j = 0; j < Cn; j++) if (body[i][j] === null) {
          if (j < Cn - 1 && body[i][Cn - 1] !== null) body[i][j] = body[i][Cn - 1] - body[i].slice(0, Cn - 1).reduce((a, b, jj) => a + (jj === j ? 0 : b), 0);
          else if (i < R - 1) body[i][j] = body[R - 1][j] - body.slice(0, R - 1).reduce((a, rr, ii) => a + (ii === i ? 0 : rr[j]), 0);
        }
        const rowT = body.map(rr => rr[Cn - 1]), colT = body[R - 1];
        const m = /^(\d+)\/(\d+)$/.exec(norm(o)); const km = /^(\d+)\/(\d+)$/.exec(norm(key));
        if (!m || !km) break;
        // compare by value against every cell/total combination
        const cells = body.slice(0, R - 1).flatMap(rr => rr.slice(0, Cn - 1)).filter(x => x !== null);
        const groupTotals = rowT.slice(0, R - 1).concat(colT.slice(0, Cn - 1)).filter(x => x !== null);
        const isCellOver = (den) => cells.concat(groupTotals).some(c => near(ov, c / den));
        if (code === "tw-whole") ok = isCellOver(grand) && !near(kv * grand, Math.round(kv * grand)) ? true : isCellOver(grand);
        if (code === "tw-wrong-group" || code === "tw-one-group") ok = groupTotals.some(g => isCellOver(g));
        if (code === "tw-group-share") ok = groupTotals.some(g => near(ov, g / grand));
        if (code === "tw-complement") ok = groupTotals.some(g => cells.some(c => near(kv, c / g) && near(ov, (g - c) / g)));
        break;
      }
    }
    rec(code, ok, d);
  });
}
let n = 0, bad = 0, un = 0;
for (const [c, s] of Object.entries(stats).sort((a, b) => b[1].n - a[1].n)) { n += s.n; bad += s.bad; un += s.un; console.log(String(s.n).padStart(5), String(s.bad).padStart(4), String(s.un).padStart(5), c); }
console.log(`\nnotes on figure questions: ${n}; checked ${n - un}; wrong ${bad}; not mechanically checkable ${un}`);
for (const [c, l] of Object.entries(ex)) for (const d of l) console.log("WRONG", c, JSON.stringify(d).slice(0, 400));
