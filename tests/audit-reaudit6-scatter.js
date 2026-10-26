#!/usr/bin/env node
/*
 * Content re-audit 6 (2026-10-26): independent least-squares check of the
 * scatterplot association items after bank fix round 5 (cut 0.08). Same fits as
 * audit-reaudit5-scatter.js (degree 1/2/3 on standardised x, partial-pivot
 * elimination; independent of build-phase2c.js's sCurveGain), but against a
 * change map given on the command line. Read-only.
 *
 *   node tests/audit-reaudit6-scatter.js --changes FILE [--cut 0.08] [--json FILE]
 */
const fs = require("fs"), cp = require("child_process");
const { loadSection, ROOT } = require("./audit-lib");
const argv = process.argv.slice(2);
const arg = (k, dflt) => argv.includes(k) ? argv[argv.indexOf(k) + 1] : dflt;
const CH = arg("--changes", ROOT + "/reports/content/ra6-changes-vs-HEAD.json");
const CUT = +arg("--cut", "0.08");
const outF = arg("--json", null);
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
  return { n, r: +r.toFixed(3), quadGain: +(r2(pts, 2) - l).toFixed(4), cubicGain: +(r2(pts, 3) - l).toFixed(4) };
}
const isAssoc = q => /association/.test(q.question) && q.fig && q.fig.type === "scatter" && q.options;
const cur = loadSection("math").filter(isAssoc);
const changes = JSON.parse(fs.readFileSync(CH, "utf8"));
const raw = JSON.parse(cp.execSync("git show HEAD:data/v4/math.json", { cwd: ROOT, maxBuffer: 1 << 30 }).toString());
const S = raw.strings, gone = new Set(changes.retired.map(r => r.id));
const ret = raw.questions.filter(r => gone.has(r.id)).map(r => ({ id: r.id, question: S[r.q], options: r.o.map(k => S[k]), correct: r.c, fig: r.fig, difficulty: r.d })).filter(isAssoc);
const row = (q, st) => Object.assign({ id: q.id, st, d: q.difficulty, key: q.options[q.correct], options: q.options }, stats(q.fig.pts));
const rows = cur.map(q => row(q, changes.items[q.id] ? changes.items[q.id].st : "?")).concat(ret.map(q => row(q, "retired")));
const keyOf = k => /curved|nonlinear/i.test(k) ? "curved" : /No association/i.test(k) ? "none" : /positive/i.test(k) ? "pos" : /negative/i.test(k) ? "neg" : k;
const live = rows.filter(x => x.st !== "retired");
const lin = live.filter(x => /linear/.test(x.key));
const bad = lin.filter(x => { const k = keyOf(x.key); return k === "pos" ? !(x.r >= 0.5 && x.quadGain < 0.05 && x.cubicGain < CUT) : k === "neg" ? !(x.r <= -0.5 && x.quadGain < 0.05 && x.cubicGain < CUT) : true; });
const by = {}; for (const x of rows) { const k = x.st + " " + keyOf(x.key); by[k] = (by[k] || 0) + 1; }
console.log("association items (current):", cur.length, "| HEAD items retired this round that are association:", ret.length); console.log(by);
console.log("current linear-keyed:", lin.length, "max quadGain", Math.max(...lin.map(x => x.quadGain)), "max cubicGain", Math.max(...lin.map(x => x.cubicGain)), "min |r|", Math.min(...lin.map(x => Math.abs(x.r))));
console.log("top 5 cubic gains:", lin.slice().sort((a, b) => b.cubicGain - a.cubicGain).slice(0, 5).map(x => x.id + " " + x.cubicGain + " (" + x.st + ")").join(", "));
const nw = live.filter(x => x.st === "changed");
console.log("new this round:", nw.length, "\n  " + nw.map(x => `${x.id} ${x.d} key=${keyOf(x.key)} r=${x.r} q=${x.quadGain} c=${x.cubicGain} opts=${x.options.join(" / ")}`).join("\n  "));
console.log("retired:", ret.length, "\n  " + rows.filter(x => x.st === "retired").map(x => `${x.id} ${keyOf(x.key)} r=${x.r} q=${x.quadGain} c=${x.cubicGain}`).join("\n  "));
console.log("key/data disagreements at cut " + CUT + ":", bad.length, bad.map(x => x.id).join(" "));
if (outF) fs.writeFileSync(outF, JSON.stringify(rows, null, 0));
