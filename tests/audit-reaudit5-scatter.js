#!/usr/bin/env node
/*
 * Content re-audit 5 (2026-10-26): independent check of scatterplot
 * "association" items. For each item, fit polynomials of degree 1, 2 and 3 by
 * least squares (own implementation: QR-free normal equations on centred,
 * scaled x with partial-pivot elimination) and report r, the quadratic gain
 * (R2_2 - R2_1) and the cubic gain (R2_3 - R2_1), with the stored key.
 * Covers the current bank and the HEAD bank's items that this round retired.
 *
 *   node tests/audit-reaudit5-scatter.js [--json FILE]
 */
const fs = require("fs"), cp = require("child_process");
const { loadSection, ROOT } = require("./audit-lib");
const argv = process.argv.slice(2);
const outF = argv.includes("--json") ? argv[argv.indexOf("--json") + 1] : null;
function solve(A, b) {
  const n = b.length; A = A.map((r, i) => r.concat([b[i]]));
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; if (Math.abs(A[c][c]) < 1e-12) return null;
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map((r, i) => r[n] / r[i]);
}
function r2(pts, deg) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length, sx = Math.sqrt(xs.reduce((a, x) => a + (x - mx) ** 2, 0) / xs.length) || 1;
  const z = xs.map(x => (x - mx) / sx), my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const sst = ys.reduce((a, y) => a + (y - my) ** 2, 0); if (!sst) return 0;
  const m = deg + 1, A = Array.from({ length: m }, () => Array(m).fill(0)), b = Array(m).fill(0);
  for (let i = 0; i < z.length; i++) for (let j = 0; j < m; j++) { b[j] += ys[i] * z[i] ** j; for (let k = 0; k < m; k++) A[j][k] += z[i] ** (j + k); }
  const c = solve(A, b); if (!c) return 0;
  const sse = ys.reduce((a, y, i) => a + (y - c.reduce((t, cj, j) => t + cj * z[i] ** j, 0)) ** 2, 0);
  return 1 - sse / sst;
}
function stats(pts) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
  const r = sxy / Math.sqrt(sxx * syy || 1), l = r2(pts, 1);
  return { n, r: +r.toFixed(3), quadGain: +(r2(pts, 2) - l).toFixed(3), cubicGain: +(r2(pts, 3) - l).toFixed(3) };
}
const isAssoc = q => /association/.test(q.question) && q.fig && q.fig.type === "scatter" && q.options;
const cur = loadSection("math").filter(isAssoc);
const changes = JSON.parse(fs.readFileSync(ROOT + "/reports/content/2026-10-26-reaudit5.changes.json", "utf8"));
const raw = JSON.parse(cp.execSync("git show HEAD:data/v4/math.json", { cwd: ROOT, maxBuffer: 1 << 30 }).toString());
const S = raw.strings, gone = new Set(changes.retired.map(r => r.id));
const ret = raw.questions.filter(r => gone.has(r.id)).map(r => ({ id: r.id, question: S[r.q], options: r.o.map(k => S[k]), correct: r.c, fig: r.fig, topic: r.t, difficulty: r.d })).filter(isAssoc);
const row = (q, st) => Object.assign({ id: q.id, st, d: q.difficulty, key: q.options[q.correct] }, stats(q.fig.pts));
const rows = cur.map(q => row(q, changes.items[q.id] ? changes.items[q.id].st : "?")).concat(ret.map(q => row(q, "retired")));
const keyOf = k => /curved|nonlinear/i.test(k) ? "curved" : /No association/i.test(k) ? "none" : /positive/i.test(k) ? "pos" : /negative/i.test(k) ? "neg" : k;
const bad = rows.filter(x => x.st !== "retired").filter(x => { const k = keyOf(x.key); if (k === "pos") return !(x.r >= 0.5 && x.quadGain < 0.05 && x.cubicGain < 0.10); if (k === "neg") return !(x.r <= -0.5 && x.quadGain < 0.05 && x.cubicGain < 0.10); if (k === "none") return Math.abs(x.r) > 0.3 || x.quadGain > 0.2; if (k === "curved") return x.quadGain < 0.2; return true; });
const by = {}; for (const x of rows) { const k = x.st + " " + keyOf(x.key); by[k] = (by[k] || 0) + 1; }
console.log("association items (current):", cur.length, "retired this round:", ret.length); console.log(by);
const lin = rows.filter(x => x.st !== "retired" && /linear/.test(x.key));
console.log("current linear-keyed: max quadGain", Math.max(...lin.map(x => x.quadGain)), "max cubicGain", Math.max(...lin.map(x => x.cubicGain)), "min |r|", Math.min(...lin.map(x => Math.abs(x.r))));
const nw = rows.filter(x => x.st === "changed");
console.log("new this round:", nw.length, nw.map(x => `${x.id} ${keyOf(x.key)} r=${x.r} q=${x.quadGain} c=${x.cubicGain}`).join("\n  "));
console.log("retired:", ret.length, rows.filter(x => x.st === "retired").map(x => `${x.id} ${keyOf(x.key)} r=${x.r} q=${x.quadGain} c=${x.cubicGain}`).join("\n  "));
console.log("key/data disagreements (pos/neg need |r|>=0.5, quad<0.05, cubic<0.10; none |r|<=0.3; curved quad>=0.2):", bad.length, bad.slice(0, 20));
if (outF) fs.writeFileSync(outF, JSON.stringify(rows, null, 0));
