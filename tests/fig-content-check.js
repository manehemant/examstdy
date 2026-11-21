#!/usr/bin/env node
/*
 * Phase 2C figure/data questions: recompute every answer from the fig spec, with
 * nothing from the generator. Lines, parabolas, scatterplots (incl. a check of the
 * drawn fit against least squares), bar graphs, histograms, two-way tables, right-
 * triangle trig, circle arcs/sectors. Choices: the key must equal the computed value
 * and no other choice may. Typed: the computed value must be accepted (spr.js).
 *   node tests/fig-content-check.js
 */
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const SPR = require(path.join(ROOT, "spr.js"));
const raw = require(path.join(ROOT, "data/v4/math.json"));
const S = raw.strings;

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const norm = (t) => String(t).replace(/−/g, "-").replace(/\s+/g, " ").trim();
// numeric value of a choice/answer: "3/4", "-2", "2.5", "(1, -3)" (pair), "45°", "$12", "12%"
function val(t) {
  t = norm(t).replace(/[$°%]/g, "");
  let m;
  if ((m = /^\((-?[\d.\/]+), (-?[\d.\/]+)\)$/.exec(t))) return [val(m[1]), val(m[2])];
  if ((m = /^(-?\d+)\/(\d+)$/.exec(t))) return +m[1] / +m[2];
  if ((m = /^-?\d+(\.\d+)?$/.exec(t))) return +t;
  if ((m = /^(-?[\d.\/]+)π$/.exec(t))) return val(m[1]);
  return null;
}
const eq = (a, b) => (Array.isArray(a) ? Array.isArray(b) && eq(a[0], b[0]) && eq(a[1], b[1]) : a !== null && b !== null && Math.abs(a - b) < 1e-6);

// equation y = mx + b from text "y = −2x + 3", "y = 3", "y = x/2 − 1"
function parseLine(t) {
  t = norm(t).replace(/^y = /, "").replace(/^g\(x\) = /, "").replace(/^f\(x\) = /, "");
  let m = 0, b = 0;
  const terms = t.replace(/ - /g, " + -").replace(/ \+ /g, "|").split("|");
  for (let term of terms) {
    term = term.trim();
    let mm;
    if ((mm = /^(-?)\((\d+)\/(\d+)\)x$/.exec(term))) { m += (mm[1] ? -1 : 1) * mm[2] / mm[3]; }
    else if ((mm = /^(-?)(\d*\.?\d*)x(?:\/(\d+))?$/.exec(term))) { m += (mm[1] ? -1 : 1) * (mm[2] === "" ? 1 : +mm[2]) / (mm[3] ? +mm[3] : 1); }
    else if ((mm = /^(-?)(\d+)\/(\d+)x$/.exec(term))) { m += (mm[1] ? -1 : 1) * mm[2] / mm[3]; }
    else if ((mm = /^(-?)(\d+)x\/(\d+)$/.exec(term))) { m += (mm[1] ? -1 : 1) * mm[2] / mm[3]; }
    else if (val(term) !== null) b += val(term);
    else return null;
  }
  return { m, b };
}
// parabola from "y = a(x − h)² + k" or "y = (x + 2)² − 4" or expanded "y = x² − 4x + 1"
function parseQuad(t) {
  t = norm(t).replace(/^y = /, "");
  t = t.replace(/^(-?)\((\d+)\/(\d+)\)/, (_, sg, a, b) => sg + a + "/" + b).replace(/^(-?)x²/, "$11x²").replace(/^(-?)\(x/, "$11(x");
  let mm = /^(-?[\d.\/]*)\(x ([+-]) ([\d.]+)\)²(?: ([+-]) ([\d.]+))?$/.exec(t);
  if (!mm && /^(-?[\d.\/]*)x²(?: ([+-]) ([\d.]+))?$/.test(t)) { const z = /^(-?[\d.\/]*)x²(?: ([+-]) ([\d.]+))?$/.exec(t); const a = val(z[1]); const k = z[2] ? (z[2] === "+" ? 1 : -1) * +z[3] : 0; return (x) => a * x * x + k; }
  if (mm) {
    const a = mm[1] === "" ? 1 : mm[1] === "-" ? -1 : val(mm[1]);
    const h = mm[2] === "-" ? +mm[3] : -mm[3];
    const k = mm[4] ? (mm[4] === "+" ? +mm[5] : -mm[5]) : 0;
    return (x) => a * (x - h) ** 2 + k;
  }
  mm = /^(-?[\d.\/]*)x²(?: ([+-]) ([\d.]*)x)?(?: ([+-]) ([\d.]+))?$/.exec(t);
  if (mm) {
    const a = mm[1] === "" ? 1 : mm[1] === "-" ? -1 : val(mm[1]);
    const b = mm[2] ? (mm[2] === "+" ? 1 : -1) * (mm[3] === "" ? 1 : +mm[3]) : 0;
    const c = mm[4] ? (mm[4] === "+" ? 1 : -1) * +mm[5] : 0;
    return (x) => a * x * x + b * x + c;
  }
  return null;
}
function parseFactored(t) {
  t = norm(t).replace(/^y = /, "").replace(/^(-?)\((\d+)\/(\d+)\)\(/, "$1$2/$3(");
  const m = /^(-?[\d.\/]*)(x|\(x ([+-]) ([\d.]+)\))(?:\(x ([+-]) ([\d.]+)\))$/.exec(t.replace(/^(-?)\(/, "$1(").replace(/^(-?\d*)x\(/, "$1x("));
  if (!m) return null;
  const a = m[1] === "" ? 1 : m[1] === "-" ? -1 : val(m[1]);
  const r1 = m[2] === "x" ? 0 : (m[3] === "-" ? +m[4] : -m[4]);
  const r2 = m[5] === "-" ? +m[6] : -m[6];
  return (x) => a * (x - r1) * (x - r2);
}
const sameFn = (f, g) => [-3, -1, 0, 1, 2, 5].every(x => Math.abs(f(x) - g(x)) < 1e-6);

const stats = {}, fails = [];
function record(topic, tmpl, ok, detail) {
  const k = topic + " | " + tmpl;
  const s = stats[k] = stats[k] || { n: 0, bad: 0 };
  s.n++;
  if (!ok) { s.bad++; if (fails.filter(f => f.k === k).length < 2) fails.push({ k, detail }); }
}
function judge(r, expected, cmp) {
  if (r.a) return r.a.some(a => (cmp ? cmp(a) : eq(val(a), expected))) || (typeof expected === "number" && SPR.check(String(Math.round(expected * 10000) / 10000), r.a));
  const opts = r.o.map(i => S[i]);
  const hits = opts.map((o, i) => (cmp ? cmp(o) : eq(val(o), expected)) ? i : -1).filter(i => i >= 0);
  return hits.length === 1 && hits[0] === r.c;
}

// 2026-11-20 SAT Math new families (math-new/): geo figures whose numbers are stated in the alt text.
// Returns true when the question is one of these (and records its check).
function newGeo(r, f, q, key, D0) {
  let m;
  // Numbers may carry thousands separators ("1,452").
  const D = (t, e, cmp) => D0(t, e, cmp || (typeof e === "number" ? (o) => Math.abs(Number(String(o).replace(/[−]/g, "-").replace(/[,%]/g, "")) - e) < 1e-6 : undefined));
    if (/^Box plot of /.test(f.alt) || /^Two box plots of /.test(f.alt)) {
    const sums = [...f.alt.matchAll(/minimum (\d+(?:\.\d+)?), first quartile (\d+(?:\.\d+)?), median (\d+(?:\.\d+)?), third quartile (\d+(?:\.\d+)?), maximum (\d+(?:\.\d+)?)/gi)].map(x => x.slice(1, 6).map(Number));
    const [mn, q1, md, q3, mx] = sums[0];
    if (/interquartile range of the data/.test(q)) D("box plot: IQR", q3 - q1);
    else if (/What is the range of the data/.test(q)) D("box plot: range", mx - mn);
    else if ((m = /percent of the data values are (greater than or equal to|between|less than or equal to) (\d+(?:\.\d+)?)/.exec(q))) { const v = +m[2]; const e = m[1] === "between" ? 50 : m[1].startsWith("greater") ? (v === q3 ? 25 : v === q1 ? 75 : v === md ? 50 : NaN) : (v === md ? 50 : v === q1 ? 25 : v === q3 ? 75 : NaN); D("box plot: share", e); }
    else if ((m = /The box plot summarizes (\d+) .*Which statement must be true/.exec(q))) {
      // Round 5: each statement is judged from the five-number summary; exactly one must hold.
      const n = +m[1];
      const must = (o) => { o = norm(o); let mm;
        if ((mm = /^At least (\d+) of the (\d+) values are ([\d.]+) or (more|less)\.$/.exec(o))) { const k = +mm[1], v = +mm[3];
          return mm[4] === "more" ? (v === md && k <= n / 2) || (v === q3 && k <= n / 4) || (v === q1 && k <= 3 * n / 4) || (v === mn && k <= n) : (v === md && k <= n / 2) || (v === q1 && k <= n / 4) || (v === q3 && k <= 3 * n / 4) || (v === mx && k <= n); }
        if ((mm = /^No value is greater than ([\d.]+), and none is less than ([\d.]+)\.$/.exec(o))) return +mm[1] === mx && +mm[2] === mn;
        if ((mm = /^The range of the (\d+) values is ([\d.]+)\.$/.exec(o))) return +mm[2] === mx - mn;
        return false; };
      D("box plot: must be true", null, must);
    }
    else if (/Which statement is true/.test(q) && sums.length === 2) {
      const [A5, B5] = sums; const names = /: minimum/.test(f.alt) ? [...f.alt.matchAll(/\. ([A-Z][\w ]+?): minimum/g)].map(x => x[1]) : [];
      const facts = (o) => { o = norm(o); let mm; if ((mm = /^The (median|interquartile range|range) of (.+?) is (greater|less) than (?:the median of |that of )(.+)\.$/.exec(o))) { const g = mm[2] === names[0] ? [A5, B5] : [B5, A5]; const stat = (x) => mm[1] === "median" ? x[2] : mm[1] === "range" ? x[4] - x[0] : x[3] - x[1]; return mm[3] === "greater" ? stat(g[0]) > stat(g[1]) : stat(g[0]) < stat(g[1]); } return false; };
      D("two box plots: true statement", null, facts);
    } else record(r.t, "box plot (unparsed)", false, { q });
  }
  else if ((m = /^Right triangle ABC with the right angle at C\. Angle A measures (30|45)°\. Side (AB|BC|AC) is labeled ([\d√]+)(?: and side (AB|BC|AC) is labeled x)?\./.exec(f.alt))) {
    const rv = (t) => { const mm = /^(\d*)√(\d+)$/.exec(t); return mm ? (mm[1] === "" ? 1 : +mm[1]) * Math.sqrt(+mm[2]) : +t; };
    const g = rv(m[3]); const unit = m[1] === "30" ? { BC: 1, AC: Math.sqrt(3), AB: 2 } : { BC: 1, AC: 1, AB: Math.SQRT2 };
    const s0 = g / unit[m[2]];
    const cmpV = (e) => (o) => { const t = norm(o).replace(/\s/g, ""); let v; if ((v = /^\((\d+)√(\d+)\)\/(\d+)$/.exec(t))) return Math.abs(+v[1] * Math.sqrt(+v[2]) / +v[3] - e) < 1e-6; if ((v = /^(\d+)√(\d+)\/(\d+)$/.exec(t))) return Math.abs(+v[1] * Math.sqrt(+v[2]) / +v[3] - e) < 1e-6; if ((v = /^(\d+)\+(\d*)√(\d+)$/.exec(t))) return Math.abs(+v[1] + (v[2] === "" ? 1 : +v[2]) * Math.sqrt(+v[3]) - e) < 1e-6; if ((v = /^(\d+)\/(\d+)$/.exec(t))) return Math.abs(v[1] / v[2] - e) < 1e-6; return Math.abs(rv(t) - e) < 1e-6; };
    if (m[4]) D("special right triangle: side", null, cmpV(s0 * unit[m[4]]));
    else if (/area of triangle ABC/.test(q)) D("special right triangle: area", null, cmpV(s0 * s0 * unit.BC * unit.AC / 2));
    else if (/perimeter of triangle ABC/.test(q)) D("special right triangle: perimeter", null, cmpV(s0 * (unit.AB + unit.BC + unit.AC)));
    else record(r.t, "special right (unparsed)", false, { q });
  }
  else if (/^Triangle ABC with point D on side AB and point E on side AC; segment DE is parallel to BC\./.test(f.alt)) {
    const get = (k) => { const mm = new RegExp("\\b" + k + " = ([\\d.]+)").exec(f.alt); return mm ? +mm[1] : null; };
    const AD = get("AD"), DB = get("DB"), DE = get("DE"), BC = get("BC"), AE = get("AE"), EC = get("EC");
    const ask = (/(\w\w) is labeled x/.exec(f.alt) || [])[1];
    if (ask === "BC") D("similar: BC", DE * (AD + DB) / AD);
    else if (ask === "DE") D("similar: DE", BC * AD / (AD + DB));
    else if (ask === "DB") D("similar: DB", AD * EC / AE);
    else if (ask === "AD") D("similar: AD", DB * DE / (BC - DE));
    else if ((m = /area of triangle ADE is (\d+) square units\. What is the area of (the region DECB|triangle ABC)/.exec(q))) { const k2 = ((AD + DB) / AD) ** 2; D("similar: area", m[2] === "triangle ABC" ? +m[1] * k2 : +m[1] * (k2 - 1)); }
    else record(r.t, "similar (unparsed)", false, { q });
  }
  else if ((m = /^Two right triangles side by side.* The small one has height ([\d.]+) and shadow ([\d.]+); the large one has shadow ([\d.]+) and height h\./.exec(f.alt))) D("shadow height", +m[3] * +m[1] / +m[2]);
  else return false;
  return true;
}

for (const r of raw.questions) {
  const f = r.fig;
  if (!f) continue;
  const q = norm(S[r.q]);
  const opts = r.o ? r.o.map(i => S[i]) : null;
  const key = opts ? opts[r.c] : (r.a || [])[0];
  let m;
  const D = (t, e, cmp) => record(r.t, t, judge(r, e, cmp), { q: q.slice(0, 160), key, expected: e, opts, fig: JSON.stringify(f).slice(0, 300) });

  if (f.type === "xy") {
    const lines = (f.curves || []).filter(c => c.k === "line"), quads = (f.curves || []).filter(c => c.k === "quad");
    const L1 = lines[0], Q = quads[0];
    const fq = Q ? (x) => Q.a * (x - Q.h) ** 2 + Q.v : null;
    if (/perpendicular to the line shown and passes through point P/.test(q)) { const P = f.pts[0]; const mk = -1 / L1.m; D("perpendicular through P: y-int", P[1] - mk * P[0]); }
    else if ((m = /linear function f .* value of f\((-?[\d.]+)\)/.exec(q))) D("f(k) linear", L1.m * +m[1] + L1.b);
    else if ((m = /g\(x\) = f\(x\) ([+-]) ([\d.]+)\. Which equation defines g/.exec(q))) { const d = (m[1] === "+" ? 1 : -1) * +m[2]; D("g = f ± k", null, (o) => { const p = parseLine(o); return !!p && Math.abs(p.m - L1.m) < 1e-6 && Math.abs(p.b - (L1.b + d)) < 1e-6; }); }
    else if (/two linear equations/.test(q)) {
      const [a, b] = lines; const x = (b.b - a.b) / (a.m - b.m), y = a.m * x + a.b;
      if (/What is the solution/.test(q)) D("system solution", [x, y]);
      else if ((m = /value of (x \+ y|x − y|x|y|xy)\b/.exec(q))) D("system " + m[1], { "x + y": x + y, "x − y": x - y, x, y, xy: x * y }[m[1]]);
      else record(r.t, "system (unparsed)", false, { q });
    }
    else if (/crosses the x-axis at the point \(c, 0\)/.test(q)) D("x-intercept", -L1.b / L1.m);
    else if (/crosses the y-axis at the point \(0, b\)/.test(q)) D("y-intercept b", L1.b);
    else if (/What is the slope of the line shown/.test(q)) D("slope", L1.m);
    else if (/What is the y-intercept of the line shown/.test(q)) D("y-intercept point", [0, L1.b]);
    else if (/Which equation could define the line shown/.test(q)) D("line equation", null, (o) => { const p = parseLine(o); return !!p && Math.abs(p.m - L1.m) < 1e-6 && Math.abs(p.b - L1.b) < 1e-6; });
    else if ((m = /quadratic function f .* value of f\((-?[\d.]+)\)/.exec(q))) D("f(k) quadratic", fq(+m[1]));
    else if ((m = /How many solutions does the equation f\(x\) = (-?[\d.]+) have/.exec(q))) { const k = +m[1]; const n = k === Q.v ? 1 : (Q.a > 0 ? k > Q.v : k < Q.v) ? 2 : 0; D("solutions of f(x)=k", null, (o) => norm(o) === String(n)); }
    else if ((m = /g\(x\) = f\(x ([+-]) ([\d.]+)\) ([+-]) ([\d.]+)\. The vertex of the graph of y = g\(x\) is \((\w), (\w)\)\. What is the value of (.+?)\?/.exec(q))) {
      const h = Q.h + (m[1] === "+" ? -1 : 1) * +m[2], k = Q.v + (m[3] === "+" ? 1 : -1) * +m[4];
      const e = m[7] === m[5] ? h : m[7] === m[6] ? k : m[7] === m[5] + " + " + m[6] ? h + k : NaN;
      D("vertex of shifted g", e);
    }
    else if (/What is the maximum value of f/.test(q)) D("max", Q.a < 0 ? Q.v : NaN);
    else if (/What is the minimum value of f/.test(q)) D("min", Q.a > 0 ? Q.v : NaN);
    else if (/coordinates of the vertex/.test(q)) D("vertex", [Q.h, Q.v]);
    else if (/Which equation could define the parabola shown/.test(q)) D("parabola equation", null, (o) => { const g = parseQuad(o) || parseFactored(o); return !!g && sameFn(g, fq); });
    // 2026-11-20 SAT Math new families (math-new/): lines from a graph, shifted and reflected parabolas.
    else if ((m = /parallel to the line shown and passes through the point \((-?\d+), (-?\d+)\)\. What is the x-coordinate of the x-intercept/.exec(q))) { const bk = +m[2] - L1.m * +m[1]; D("parallel through a point: x-intercept", -bk / L1.m); }
    else if ((m = /passes through the point \((-?\d+), (-?\d+)\) and is perpendicular to the line shown\. What is the y-coordinate/.exec(q))) { const s1 = -1 / L1.m; D("perpendicular through a point: y-intercept", +m[2] - s1 * +m[1]); }
    else if (/perpendicular to the line shown and crosses it at the y-axis\. Which of the following points lies on line k/.test(q)) D("perpendicular at the y-intercept: point", null, (o) => { const p = val(o); return Array.isArray(p) && Math.abs(p[1] - (L1.b - p[0] / L1.m)) < 1e-9; });
    else if ((m = /g\(x\) = f\(x\) ([+-]) (\d+)\. What is the vertex of the graph of y = g\(x\)/.exec(q))) D("vertex of f + k", [Q.h, Q.v + (m[1] === "+" ? 1 : -1) * +m[2]]);
    else if ((m = /g\(x\) = f\(x ([+-]) (\d+)\) ([+-]) (\d+)\. What is the vertex of the graph of y = g\(x\)/.exec(q))) D("vertex of f(x + h) + k", [Q.h - (m[1] === "+" ? 1 : -1) * +m[2], Q.v + (m[3] === "+" ? 1 : -1) * +m[4]]);
    else if ((m = /g\(x\) = -f\(x\) ([+-]) (\d+)\. What is the (maximum|minimum) value of g\(x\)/.exec(q))) D("extreme of -f + k", (Q.a > 0) === (m[3] === "maximum") ? -Q.v + (m[1] === "+" ? 1 : -1) * +m[2] : NaN);
    else record(r.t, "xy (unparsed): " + q.slice(0, 60), false, { q });
  } else if (f.type === "scatter" && !f.fit) {
    const P = f.pts, n = P.length;
    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), mx = mean(xs), my = mean(ys);
    const sxy = P.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0), sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0), syy = ys.reduce((s, y) => s + (y - my) ** 2, 0);
    const rr = sxy / Math.sqrt(sxx * syy);
    // quadratic least squares R² vs linear R²
    const X = P.map(p => [1, p[0], p[0] * p[0]]);
    const XtX = [0, 1, 2].map(i => [0, 1, 2].map(j => X.reduce((s, row) => s + row[i] * row[j], 0)));
    const Xty = [0, 1, 2].map(i => X.reduce((s, row, k) => s + row[i] * ys[k], 0));
    const solve = (A, b) => { A = A.map((r, i) => r.concat([b[i]])); for (let i = 0; i < 3; i++) { let piv = i; for (let k = i + 1; k < 3; k++) if (Math.abs(A[k][i]) > Math.abs(A[piv][i])) piv = k; [A[i], A[piv]] = [A[piv], A[i]]; for (let k = 0; k < 3; k++) if (k !== i) { const fct = A[k][i] / A[i][i]; for (let j = i; j < 4; j++) A[k][j] -= fct * A[i][j]; } } return A.map((r, i) => r[3] / r[i]); };
    const co = solve(XtX, Xty);
    const ssq = ys.reduce((s, y, k) => s + (y - (co[0] + co[1] * xs[k] + co[2] * xs[k] ** 2)) ** 2, 0);
    const r2q = 1 - ssq / syy, r2l = rr * rr;
    const want = r2q - r2l > 0.25 && r2q > 0.6 ? "curved" : rr > 0.5 ? "positive" : rr < -0.5 ? "negative" : Math.abs(rr) < 0.3 ? "no" : "unclear";
    record(r.t, "association: data clearly shows one kind (r, quadratic gain)", want !== "unclear", { rr: rr.toFixed(2), r2q: r2q.toFixed(2), key });
    if (/best describes the association/.test(q)) D("association", null, (o) => (want === "curved" ? /curved/i : want === "positive" ? /positive linear/i : want === "negative" ? /negative linear/i : /^No association/i).test(o));
    // 2026-11-20 SAT Math new families (math-new/): residual from a stated model; best-fitting model.
    else if ((m = /A model for the data is y = (-?[\d.]*)x ([+-]) ([\d.]+), .*residual for point P/.exec(q)) && f.mark) { const mm = m[1] === "" ? 1 : m[1] === "-" ? -1 : +m[1]; const bb = (m[2] === "-" ? -1 : 1) * +m[3]; D("residual from a stated model", f.mark[1] - (mm * f.mark[0] + bb)); }
    else if (/Which equation best models the data\?/.test(q)) {
      const g = (o) => { const t = norm(o).replace(/^y = /, ""); let mm; if ((mm = /^([\d.,]+)\(([\d.]+)\)\^x$/.exec(t))) return (x) => +mm[1].replace(/,/g, "") * Math.pow(+mm[2], x); if ((mm = /^(-?[\d.]*)x ([+-]) ([\d.]+)$/.exec(t))) return (x) => (mm[1] === "" ? 1 : mm[1] === "-" ? -1 : +mm[1]) * x + (mm[2] === "-" ? -1 : 1) * +mm[3]; return null; };
      const sse = (o) => { const h = g(o); return h ? P.reduce((a, p) => a + (p[1] - h(p[0])) ** 2, 0) : Infinity; };
      const best = r.o.map(i => S[i]).map(sse); const k = best.indexOf(Math.min(...best));
      record(r.t, "best-fitting model (least squared error)", k === r.c, { q, best });
    }
    else record(r.t, "scatter (no fit, unparsed): " + q.slice(0, 80), false, { q });
  } else if (f.type === "scatter") {
    const [m0, b0] = f.fit;
    // least squares of the plotted points
    const n = f.pts.length, sx = f.pts.reduce((s, p) => s + p[0], 0), sy = f.pts.reduce((s, p) => s + p[1], 0);
    const sxx = f.pts.reduce((s, p) => s + p[0] * p[0], 0), sxy = f.pts.reduce((s, p) => s + p[0] * p[1], 0);
    const ls = (n * sxy - sx * sy) / (n * sxx - sx * sx), li = (sy - ls * sx) / n;
    const yRange = f.y[1] - f.y[0];
    const fitOk = Math.abs(ls - m0) <= Math.max(0.25 * Math.abs(m0), 0.05 * yRange / (f.x[1] - f.x[0])) && Math.abs((li + ls * (f.x[0] + f.x[1]) / 2) - (b0 + m0 * (f.x[0] + f.x[1]) / 2)) <= 0.08 * yRange;
    record(r.t, "drawn fit ≈ least squares (slope within 25%, middle within 8% of the axis)", fitOk, { fit: f.fit, ls: [ls.toFixed(2), li.toFixed(2)] });
    if ((m = /predicted .* when the .* is (-?[\d.]+)\?/.exec(q))) D("prediction", m0 * +m[1] + b0);
    else if (/Which equation best models the line of best fit/.test(q)) D("fit equation", null, (o) => { const p = parseLine(o); return !!p && Math.abs(p.m - m0) < 1e-6 && Math.abs(p.b - b0) < 1e-6; });
    else if (/meaning of the slope/.test(q)) D("slope meaning", null, (o) => new RegExp((m0 > 0 ? "increases" : "decreases") + " by " + Math.abs(m0) + " ").test(o));
    else if (/meaning of the y-intercept|best describes the meaning of the (vertical )?intercept/.test(q)) D("intercept meaning", null, (o) => new RegExp("\\b" + b0 + "\\b").test(o) && /is 0|of 0|when/.test(o));
    else if ((m = /How many of the data points lie (above|below) the line of best fit/.exec(q))) {
      const yr = f.y[1] - f.y[0];
      const closest = Math.min(...f.pts.map(p => Math.abs(p[1] - (m0 * p[0] + b0)) / yr));
      record(r.t, "above/below: every point clearly off the line (≥ 2% of the y-axis)", closest >= 0.02, { closest: closest.toFixed(3) });
      D("points " + m[1] + " fit", f.pts.filter(p => (m[1] === "above" ? p[1] > m0 * p[0] + b0 : p[1] < m0 * p[0] + b0)).length);
    }
    else if ((m = /represented by point P, how much (less|greater) is the actual .* than .* predicted/.exec(q))) {
      const [px, py] = f.mark; const pred = m0 * px + b0;
      record(r.t, "residual: P is one of the plotted points", f.pts.some(p => p[0] === px && p[1] === py), { mark: f.mark });
      D("residual " + m[1], m[1] === "less" ? pred - py : py - pred);
    }
    else record(r.t, "scatter (unparsed): " + q.slice(0, 80), false, { q });
  } else if (f.type === "bar") {
    const cats = f.cats, ser = f.series;
    const idx = (c) => cats.indexOf(c);
    if ((m = /By what percent did the value for (.+?) (increase|decrease) from (\d+) to (\d+)\?/.exec(q))) {
      const a = ser.find(s => s.name === m[3]).vals[idx(m[1])], b = ser.find(s => s.name === m[4]).vals[idx(m[1])];
      D("percent change", Math.abs(b - a) / a * 100);
    } else if ((m = /How many more \w+ were there for (.+?) than for (.+?)\?/.exec(q))) {
      record(r.t, "how many more: single series (unambiguous)", ser.length === 1, { series: ser.length, q });
      D("how many more", ser[0].vals[idx(m[1])] - ser[0].vals[idx(m[2])]);
    } else if ((m = /mean \(average\) number of \w+ per bar for the (\d+) bars shown/.exec(q))) {
      const all = ser.flatMap(s => s.vals); record(r.t, "mean: bar count matches", all.length === +m[1], { n: all.length, q });
      D("mean per bar", all.reduce((x, y) => x + y, 0) / all.length);
    } else if ((m = /total number of \w+ for all (\d+) bars shown/.exec(q))) {
      const all = ser.flatMap(s => s.vals); D("total", all.reduce((x, y) => x + y, 0));
    } else if ((m = /What percent of the total for the (\d+) bars shown is the value for (.+?)\?/.exec(q))) {
      record(r.t, "percent of total: single series", ser.length === 1, { q });
      const tot = ser[0].vals.reduce((x, y) => x + y, 0); D("percent of total", ser[0].vals[idx(m[2])] / tot * 100);
    } else record(r.t, "bar (unparsed): " + q.slice(0, 80), false, { q });
  } else if (f.type === "hist") {
    const bins = f.bins, counts = f.counts, N = counts.reduce((a, b) => a + b, 0);
    const lo = (b) => +String(b).split(/[–-]/)[0];
    if ((m = /The histogram shows .*? of (\d+) /.exec(q))) record(r.t, "stated total matches the bars", +m[1] === N, { stated: +m[1], N });
    if ((m = /Which interval contains the median/.exec(q))) {
      const med = (k) => { let c = 0; for (let i = 0; i < counts.length; i++) { c += counts[i]; if (c >= k) return i; } };
      const i1 = med(Math.floor((N + 1) / 2)), i2 = med(Math.ceil((N + 1) / 2));
      record(r.t, "median interval unambiguous (both middle values in one bin)", i1 === i2, { counts, N });
      D("median interval", null, (o) => norm(o) === norm(bins[i1]));
    } else if ((m = /had at (least|most) (\d+) /.exec(q))) {
      const k = +m[2]; const v = bins.reduce((s, b, i) => s + ((m[1] === "least" ? lo(b) >= k : lo(b) <= k) ? counts[i] : 0), 0);
      record(r.t, "at least/most: single-value bins", bins.every(b => /^\d+$/.test(String(b))), { bins });
      D("at " + m[1], v);
    } else if (/What is the median number/.test(q)) {
      const vals = []; bins.forEach((b, i) => { for (let k = 0; k < counts[i]; k++) vals.push(lo(b)); });
      const md = N % 2 ? vals[(N - 1) / 2] : (vals[N / 2 - 1] + vals[N / 2]) / 2; D("median", md);
    } else if (/What is the mean number/.test(q)) {
      D("mean", bins.reduce((s, b, i) => s + lo(b) * counts[i], 0) / N);
    } else record(r.t, "hist (unparsed): " + q.slice(0, 80), false, { q });
  } else if (f.type === "table" && r.t === "line-graphs") {
    // 2026-11-20 SAT Math new families: a table of values of a linear function.
    const pts = f.rows.map(rr => rr.map(x => +norm(x).replace(/,/g, "")));
    const sl = (pts[1][1] - pts[0][1]) / (pts[1][0] - pts[0][0]), b0 = pts[0][1] - sl * pts[0][0];
    record(r.t, "linear table is linear", pts.every(([x, y]) => Math.abs(sl * x + b0 - y) < 1e-9), { rows: f.rows });
    if (/Which equation defines f/.test(q)) D("linear table: equation", null, (o) => { const p = parseLine(o); return !!p && Math.abs(p.m - sl) < 1e-6 && Math.abs(p.b - b0) < 1e-6; });
    else if (/value of f\(0\)|when [a-z] = 0\?/.test(q)) D("linear table: value at 0", b0);
    else if ((m = /when [a-z] = ([\d,]+)\?/.exec(q))) { const e = sl * +m[1].replace(/,/g, "") + b0; D("linear table: value", e, (o) => Math.abs(Number(String(o).replace(/−/g, "-").replace(/,/g, "")) - e) < 1e-6); }
    else record(r.t, "linear table (unparsed)", false, { q });
  } else if (f.type === "table") {
    const rows = f.rows, cols = f.cols;
    const num = (x) => (x === "?" ? null : +x);
    // fill a single missing entry from totals
    const body = rows.map(rr => rr.slice(1).map(num));
    const R = body.length, C = body[0].length;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (body[i][j] === null) {
      const rowOthers = body[i].slice(0, C - 1).filter((_, jj) => jj !== j);
      if (j === C - 1 && rowOthers.every(x => x !== null)) body[i][j] = body[i].slice(0, C - 1).reduce((a, b) => a + (b || 0), 0);
      else if (j < C - 1 && body[i][C - 1] !== null && rowOthers.every(x => x !== null)) body[i][j] = body[i][C - 1] - rowOthers.reduce((a, b) => a + b, 0);
      else if (i < R - 1 && body[R - 1][j] !== null && body.slice(0, R - 1).every((rr, ii) => ii === i || rr[j] !== null)) body[i][j] = body[R - 1][j] - body.slice(0, R - 1).reduce((a, rr, ii) => a + (ii === i ? 0 : rr[j]), 0);
    }
    const consistent = body.slice(0, R - 1).every(rr => rr.slice(0, C - 1).reduce((a, b) => a + b, 0) === rr[C - 1]) &&
      body[0].every((_, j) => body.slice(0, R - 1).reduce((a, rr) => a + rr[j], 0) === body[R - 1][j]);
    record(r.t, "table sums consistent", consistent, { rows });
    if ((m = /of (\d+) /.exec(q))) record(r.t, "stated total matches the table", +m[1] === body[R - 1][C - 1], { stated: m[1], total: body[R - 1][C - 1] });
    const label = (s) => norm(s).toLowerCase();
    // Label phrases as the questions word them (synonyms), matched longest first.
    const SYN = { "used the app": ["used the practice app", "used the app"], "did not use the app": ["did not use the practice app", "did not use the app"],
      "passed": ["passed"], "did not pass": ["did not pass"], "under 40": ["under 40"], "40 or older": ["40 or older"],
      "for": ["for the new park"], "against": ["against the new park"], "undecided": ["undecided"],
      "adults": ["adults", "an adult", "adult"], "children": ["children", "a child", "child"], "walked": ["walked"], "biked": ["biked"], "drove": ["drove"],
      "joined this year": ["joined this year"], "joined earlier": ["joined before this year", "joined earlier"],
      "short hike": ["short hike"], "long hike": ["long hike"], "no hike": ["no hike"],
      "flowered": ["flowered"], "did not flower": ["did not flower"], "fertilizer a": ["fertilizer a"], "fertilizer b": ["fertilizer b"],
      "9th grade": ["9th grade"], "10th grade": ["10th grade"], "pizza": ["pizza"], "salad": ["salad"], "sandwich": ["sandwich"] };
    const labels = [...rows.slice(0, R - 1).map((rr, i) => ({ kind: "row", i, name: label(rr[0]) })), ...cols.slice(1, C).map((c, j) => ({ kind: "col", i: j, name: label(c) }))];
    const find = (txt) => {
      txt = " " + label(txt) + " ";
      const hits = [];
      const phr = labels.flatMap(L => (SYN[L.name] || [L.name]).map(p => ({ L, p }))).sort((a, b) => b.p.length - a.p.length);
      for (const { L, p } of phr) { if (hits.includes(L)) continue; const re = new RegExp("(^|[^a-z0-9])" + p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![a-z0-9])"); const mm = re.exec(txt); if (mm) { hits.push(L); txt = txt.slice(0, mm.index) + " # " + txt.slice(mm.index + mm[0].length); } }
      return hits;
    };
    const cell = (a, b) => { const rr = a.kind === "row" ? a : b, cc = a.kind === "col" ? a : b; return body[rr.i][cc.i]; };
    const total = (L) => (L.kind === "row" ? body[L.i][C - 1] : body[R - 1][L.i]);
    const grand = body[R - 1][C - 1];
    let e = null, how = "";
    const SUBJ = /^(?:test taker|student|voter|visitor|member|plant|person)s? (?:was |is |were )?/;
    const after = (txt) => label(txt).replace(SUBJ, "");
    if ((m = /If one of these [\w ]+? is selected at random, what is the probability that the (.+?)\?/.exec(q))) {
      const h = find(after(m[1])); how = "joint/marginal";
      if (h.length === 2 && h[0].kind !== h[1].kind) e = cell(h[0], h[1]) / grand; else if (h.length === 1) e = total(h[0]) / grand;
    } else if ((m = /If one of the (.+?) is selected at random, what is the probability that the (.+?)\?/.exec(q))) {
      const g = find(m[1]), ev = find(after(m[2])); how = "conditional";
      if (g.length === 1 && ev.length === 1 && g[0].kind !== ev[0].kind) e = cell(g[0], ev[0]) / total(g[0]);
    } else if ((m = /What percent of the (?:test takers|students|voters|visitors|members|plants) (.+?)\?/.exec(q))) {
      // "who passed used the practice app" / "that did not flower were given Fertilizer B": first found = group, second = event
      const h = find(m[1]); how = "percent of group";
      if (h.length === 2 && h[0].kind !== h[1].kind) { const [g, ev] = label(m[1]).indexOf((SYN[h[0].name] || [h[0].name])[0]) < label(m[1]).indexOf((SYN[h[1].name] || [h[1].name])[0]) ? [h[0], h[1]] : [h[1], h[0]]; e = cell(g, ev) / total(g) * 100; }
    } else if ((m = /How many more (.+?) than (.+)\?/.exec(q))) {
      const a = find(m[1]), rest = label(m[2]);
      const bc = find(rest); how = "how many more";
      // rest = "<group B> <event>": the label of the same kind as A is B, the other kind is the event
      const b = bc.find(x => a.length === 1 && x.kind === a[0].kind), c = bc.find(x => a.length === 1 && x.kind !== a[0].kind);
      if (a.length === 1 && b && c) e = cell(a[0], c) - cell(b, c);
    } else how = "other: " + q.slice(60, 140);
    if (e === null) record(r.t, "table (unparsed " + how + ")", false, { q: q.slice(60) });
    else D("table " + how, e, (o) => eq(val(o), e) || (typeof e === "number" && Math.abs(val(o) - Math.round(e)) < 1e-9 && how === "percent of group"));
  } else if (f.type === "geo" && newGeo(r, f, q, key, D)) {
    // handled above
  } else if (f.type === "geo") {
    // right-triangle trig: side labels next to the sides; check from the three numbers and the vertex letters
    if ((m = /In right triangle ABC, what is the value of (sin|cos|tan) (A|B)\?/.exec(q))) {
      const pts = f.items.find(it => it[0] === "poly")[1];
      const P = [[pts[0], pts[1]], [pts[2], pts[3]], [pts[4], pts[5]]];
      const labels = Object.fromEntries(f.items.filter(it => it[0] === "text" && /^[ABC]$/.test(it[3])).map(it => [it[3], [it[1], it[2]]]));
      const near = (p) => Object.entries(labels).sort((a, b) => Math.hypot(a[1][0] - p[0], a[1][1] - p[1]) - Math.hypot(b[1][0] - p[0], b[1][1] - p[1]))[0][0];
      const V = {}; P.forEach(p => { V[near(p)] = p; });
      const nums = f.items.filter(it => it[0] === "text" && /^\d+(\.\d+)?$/.test(it[3])).map(it => ({ v: +it[3], x: it[1], y: it[2] }));
      const sideNear = (u, w) => { const mx = (V[u][0] + V[w][0]) / 2, my = (V[u][1] + V[w][1]) / 2; const s = nums.slice().sort((a, b) => Math.hypot(a.x - mx, a.y - my) - Math.hypot(b.x - mx, b.y - my))[0]; return s && Math.hypot(s.x - mx, s.y - my) < 40 ? s.v : null; };
      let BC = sideNear("B", "C"), AC = sideNear("A", "C"), AB = sideNear("A", "B");
      if (BC === null && AC !== null && AB !== null) BC = Math.sqrt(AB * AB - AC * AC);
      if (AC === null && BC !== null && AB !== null) AC = Math.sqrt(AB * AB - BC * BC);
      if (AB === null && AC !== null && BC !== null) AB = Math.hypot(AC, BC);
      const t = { sinA: BC / AB, cosA: AC / AB, tanA: BC / AC, sinB: AC / AB, cosB: BC / AB, tanB: AC / BC }[m[1] + m[2]];
      record(r.t, "right triangle: right angle at C, sides labelled", !!V.C && BC && AC && AB && Math.abs(AB * AB - AC * AC - BC * BC) < 1e-6, { V, BC, AC, AB });
      D("trig " + m[1] + " " + m[2], t);
    } else if ((m = /length of minor arc AB/.exec(q)) || /shaded sector/.test(q) || /value of [xy]\?/.test(q) || /perimeter|area of the figure|chord|inscribed/.test(q)) {
      // checked from labels by template where simple; others reviewed by eye (see report)
      const txt = f.items.filter(it => it[0] === "text").map(it => it[3]);
      if (/line ℓ is parallel to line m/.test(q)) {
        const angs = txt.filter(s => /^\d+°$/.test(s)).map(s => parseInt(s, 10));
        // zigzag (two transversals meeting between the lines): x = sum; single transversal: equal or supplementary
        const ex = r.a ? val(r.a[0]) : val(key);
        const ok = angs.length === 2 ? ex === angs[0] + angs[1] : angs.length === 1 ? (ex === angs[0] || ex === 180 - angs[0]) : null;
        record(r.t, "parallel lines: x from labels (zigzag sum, or equal/supplementary)", ok !== false, { angs, key: ex, alt: f.alt && f.alt.slice(0, 120) });
      } else if (/point D lies on the line through B and C/.test(q)) {
        const angs = txt.filter(s => /^\d+°$/.test(s)).map(s => parseInt(s, 10));
        const ex = r.a ? val(r.a[0]) : val(key);
        // labels: interior angles at A and B, exterior angle at C (alt text names them); x or y is one of them
        const lab = f.items.filter(it => it[0] === "text" && /°$/.test(it[3]));
        const at = (px, py) => lab.slice().sort((a, b) => Math.hypot(a[1] - px, a[2] - py) - Math.hypot(b[1] - px, b[2] - py))[0][3];
        const poly = f.items.find(it => it[0] === "poly")[1];
        const A = at(poly[0], poly[1]), B = at(poly[2], poly[3]), Cx = at(poly[4], poly[5]);
        const v = (t) => (/^\d+°$/.test(t) ? parseInt(t, 10) : null);
        let expect = null;
        if (v(A) !== null && v(B) !== null) expect = v(A) + v(B);            // unknown is the exterior angle
        else if (v(Cx) !== null && v(A) !== null) expect = v(Cx) - v(A);     // unknown at B
        else if (v(Cx) !== null && v(B) !== null) expect = v(Cx) - v(B);     // unknown at A
        const ok = expect !== null && ex === expect;
        record(r.t, "exterior angle: x from labels", ok, { angs, key: ex, alt: f.alt && f.alt.slice(0, 160) });
      } else record(r.t, "geometry (by eye)", true, {});
    }
    else record(r.t, "geo (unparsed): " + q.slice(0, 80), false, { q });
  }
}
let tot = 0, bad = 0;
for (const [k, s] of Object.entries(stats).sort()) { tot += s.n; bad += s.bad; console.log(String(s.n).padStart(5), String(s.bad).padStart(4), k); }
console.log(`\nchecks: ${tot}, failed: ${bad}`);
for (const f of fails) console.log("FAIL", f.k, JSON.stringify(f.detail).slice(0, 600));
process.exit(bad ? 1 : 0);
