/*
 * Build-time generator for the SAT Prep question bank.
 * Runs offline via `node build-bank.js` and writes per-section data files
 * (data/reading.json, data/writing.json, data/math.json) that the browser
 * fetches lazily. The BROWSER never generates questions — it only reads them.
 */

const fs = require("fs");
const path = require("path");

// ── RNG helpers ─────────────────────────────────────────────

function seedRandom(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const rand = seedRandom(20260830); // deterministic build

function ri(min, max) { return Math.floor(rand() * (max - min + 1)) + min; }
function choose(arr) { return arr[Math.floor(rand() * arr.length)]; }
function nonzero(min, max) { let v; do { v = ri(min, max); } while (v === 0); return v; }
// Rounds away binary floating-point noise (44.8 − 40 = 4.799999999999997 → 4.8).
// Every value used here has at most a few decimal places, so 6 is plenty.
function dec(x) { return Math.round(x * 1e6) / 1e6; }
function signed(n) { return n >= 0 ? "+ " + n : "− " + Math.abs(n); }
function shuf(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeQ(question, correct, wrongs, explanation, topic) {
  const uniq = [];
  const seen = new Set([String(correct)]);
  for (const w of wrongs) {
    const s = String(w);
    if (!seen.has(s)) { seen.add(s); uniq.push(s); }
    if (uniq.length === 3) break;
  }
  let filler = 0;
  while (uniq.length < 3) {
    const alt = String((typeof correct === "number") ? correct + 100 + filler++ : correct + "*" + filler++);
    if (!seen.has(alt)) { seen.add(alt); uniq.push(alt); }
  }
  const opts = shuf([String(correct), ...uniq]);
  const idx = opts.indexOf(String(correct));
  return { question, options: opts, correct: idx, explanation, _topic: topic };
}

function fingerprint(q) { return q._topic + "|" + q.question + "|" + q.options.join(","); }

// ── Math generators ─────────────────────────────────────────

const G = {};

G.linear_equations = [
  // ax + b = c
  () => {
    const a = ri(2, 12);
    const x = nonzero(-9, 12);
    const b = nonzero(-15, 15);
    const c = a * x + b;
    return makeQ(
      `If  ${a}x ${signed(b)} = ${c},  what is the value of x?`,
      x,
      [x + 1, x - 1, -x, Math.round(c / a)],
      `Move ${b} to the right: ${a}x = ${c - b}. Divide by ${a}: x = ${x}.`,
      "linear-equations"
    );
  },
  // a(x + b) = c
  () => {
    const a = ri(2, 9);
    const x = nonzero(-8, 10);
    const b = nonzero(-8, 8);
    const c = a * (x + b);
    return makeQ(
      `Solve for x:   ${a}(x ${signed(b)}) = ${c}`,
      x,
      [x + 1, x + b, -x, x - 1],
      `Divide by ${a}: x ${signed(b)} = ${c / a}. So x = ${x}.`,
      "linear-equations"
    );
  },
  // ax + b = cx + d
  () => {
    const a = ri(3, 10);
    const c = ri(1, a - 1);
    const x = nonzero(-6, 9);
    const b = ri(-10, 10);
    const d = (a - c) * x + b;
    return makeQ(
      `Solve for x:   ${a}x ${signed(b)} = ${c}x ${signed(d)}`,
      x,
      [x + 1, x - 1, -x, x + 2],
      `Subtract ${c}x from both sides: ${a - c}x ${signed(b)} = ${d}. Then ${a - c}x = ${d - b}, so x = ${x}.`,
      "linear-equations"
    );
  },
  // x/a + b = c
  () => {
    const a = ri(2, 8);
    const x = a * nonzero(-6, 8);
    const b = ri(-10, 10);
    const c = x / a + b;
    return makeQ(
      `If  x/${a} ${signed(b)} = ${c},  what is x?`,
      x,
      [x + a, x - a, -x, x + 1],
      `Subtract ${b}: x/${a} = ${c - b}. Multiply by ${a}: x = ${x}.`,
      "linear-equations"
    );
  },
  // slope from two points
  () => {
    const x1 = ri(-5, 5);
    const y1 = ri(-8, 8);
    const dx = nonzero(1, 6);
    const m = nonzero(-4, 4);
    const x2 = x1 + dx;
    const y2 = y1 + m * dx;
    return makeQ(
      `A line passes through the points  (${x1}, ${y1})  and  (${x2}, ${y2}).  What is its slope?`,
      m,
      [-m, m + 1, m - 1, dx],
      `Slope = (${y2} − ${y1}) / (${x2} − ${x1}) = ${y2 - y1}/${dx} = ${m}.`,
      "linear-equations"
    );
  },
  // y-intercept from Ax + By = C
  () => {
    const A = nonzero(2, 8);
    const B = nonzero(2, 8);
    const b0 = ri(-8, 8);
    const C = B * b0;
    return makeQ(
      `The equation of a line is  ${A}x ${signed(B)}y = ${C}.  What is its y-intercept?`,
      b0,
      [-b0, b0 + 1, b0 - 1, C],
      `Set x = 0: ${B}y = ${C}, so y = ${b0}.`,
      "linear-equations"
    );
  },
  // ax - b = c
  () => {
    const a = ri(2, 9);
    const x = nonzero(-8, 10);
    const b = ri(1, 15);
    const c = a * x - b;
    return makeQ(
      `If  ${a}x − ${b} = ${c},  what is x?`,
      x,
      [x + 1, x - 1, -x, c / a],
      `Add ${b}: ${a}x = ${c + b}. Divide by ${a}: x = ${x}.`,
      "linear-equations"
    );
  },
  // Line perpendicular through origin
  () => {
    const m = choose([2, 3, 4, 5, -2, -3, -4]);
    const perp = -1 / m;
    const perpStr = m > 0 ? `y = −x/${m}` : `y = x/${-m}`;
    const wrongs = [`y = ${m}x`, `y = ${-m}x`, `y = x/${m}`];
    return makeQ(
      `Line ℓ has slope ${m}. What is the equation of the line through the origin perpendicular to ℓ?`,
      perpStr,
      wrongs,
      `Perpendicular slope = −1/${m}. Through (0,0): ${perpStr}.`,
      "linear-equations"
    );
  },
];

G.geometry = [
  // Rectangle area
  () => {
    const l = ri(4, 25);
    const w = ri(3, 20);
    const area = l * w;
    return makeQ(
      `A rectangle has length ${l} and width ${w}. What is its area?`,
      area,
      [area + l, 2 * (l + w), l + w, area - w],
      `Area = length × width = ${l} × ${w} = ${area}.`,
      "geometry"
    );
  },
  // Rectangle perimeter
  () => {
    const l = ri(4, 25);
    const w = ri(3, 20);
    const p = 2 * (l + w);
    return makeQ(
      `A rectangle has length ${l} and width ${w}. What is its perimeter?`,
      p,
      [l * w, l + w, p + 2, p - 2],
      `Perimeter = 2(length + width) = 2(${l} + ${w}) = ${p}.`,
      "geometry"
    );
  },
  // Square perimeter from side
  () => {
    const s = ri(3, 25);
    return makeQ(
      `A square has side length ${s}. What is its perimeter?`,
      4 * s,
      [s * s, 2 * s, 4 * s + 2, s * s + 4],
      `Perimeter = 4 × side = 4 × ${s} = ${4 * s}.`,
      "geometry"
    );
  },
  // Square area from perimeter
  () => {
    const s = ri(3, 20);
    const p = 4 * s;
    return makeQ(
      `A square has perimeter ${p}. What is its area?`,
      s * s,
      [p / 2, p, s * 2, s * s + s],
      `Side = ${p}/4 = ${s}. Area = ${s}² = ${s * s}.`,
      "geometry"
    );
  },
  // Triangle area (even base)
  () => {
    const b = 2 * ri(2, 15);
    const h = ri(3, 20);
    const area = b * h / 2;
    return makeQ(
      `A triangle has base ${b} and height ${h}. What is its area?`,
      area,
      [b * h, area + b, b + h, area - 1],
      `Area = ½ × base × height = ½ × ${b} × ${h} = ${area}.`,
      "geometry"
    );
  },
  // Third angle of triangle
  () => {
    const a = ri(20, 80);
    const b = ri(20, 80);
    if (a + b >= 180) return null;
    const c = 180 - a - b;
    return makeQ(
      `A triangle has two angles measuring ${a}° and ${b}°. What is the third angle?`,
      c + "°",
      [(180 - a) + "°", (180 - b) + "°", (a + b) + "°", (c + 10) + "°"],
      `Sum of interior angles = 180°. Third = 180 − ${a} − ${b} = ${c}°.`,
      "geometry"
    );
  },
  // Circle area from radius (in π)
  () => {
    const r = ri(2, 12);
    return makeQ(
      `A circle has radius ${r}. What is its area, in terms of π?`,
      `${r * r}π`,
      [`${2 * r}π`, `${r}π`, `${4 * r}π`, `${r * r + r}π`],
      `Area = πr² = π × ${r}² = ${r * r}π.`,
      "geometry"
    );
  },
  // Circle circumference from radius
  () => {
    const r = ri(2, 15);
    return makeQ(
      `A circle has radius ${r}. What is its circumference, in terms of π?`,
      `${2 * r}π`,
      [`${r * r}π`, `${r}π`, `${4 * r}π`, `${r + 2}π`],
      `Circumference = 2πr = ${2 * r}π.`,
      "geometry"
    );
  },
  // Pythagorean (triples)
  () => {
    const triples = [
      [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25],
      [6, 8, 10], [9, 12, 15], [10, 24, 26], [12, 16, 20], [15, 20, 25],
    ];
    const [a, b, c] = choose(triples);
    return makeQ(
      `A right triangle has legs of length ${a} and ${b}. What is the length of the hypotenuse?`,
      c,
      [a + b, c + 1, c - 1, a * b],
      `Pythagorean theorem: ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}. Hypotenuse = √${c * c} = ${c}.`,
      "geometry"
    );
  },
  // Complementary
  () => {
    const a = ri(10, 85);
    return makeQ(
      `Two angles are complementary. If one measures ${a}°, what is the other?`,
      (90 - a) + "°",
      [(180 - a) + "°", a + "°", (90 + a) + "°", (100 - a) + "°"],
      `Complementary angles sum to 90°: 90 − ${a} = ${90 - a}°.`,
      "geometry"
    );
  },
  // Supplementary
  () => {
    const a = ri(20, 170);
    return makeQ(
      `Two angles are supplementary. If one measures ${a}°, what is the other?`,
      (180 - a) + "°",
      [(90 - a) + "°", a + "°", (360 - a) + "°", (200 - a) + "°"],
      `Supplementary angles sum to 180°: 180 − ${a} = ${180 - a}°.`,
      "geometry"
    );
  },
  // Cube volume from side
  () => {
    const s = ri(2, 12);
    return makeQ(
      `A cube has side length ${s}. What is its volume?`,
      s * s * s,
      [s * s, 6 * s * s, 4 * s, s * s * s + s],
      `Volume = s³ = ${s}³ = ${s * s * s}.`,
      "geometry"
    );
  },
  // Cube surface area from side
  () => {
    const s = ri(2, 10);
    return makeQ(
      `A cube has side length ${s}. What is its total surface area?`,
      6 * s * s,
      [s * s * s, s * s, 4 * s * s, 6 * s],
      `Surface area = 6s² = 6 × ${s}² = ${6 * s * s}.`,
      "geometry"
    );
  },
];

G.percentages = [
  // X% of Y
  () => {
    const pcts = [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80];
    const ys = [40, 50, 60, 80, 100, 120, 150, 160, 200, 240, 250, 300, 400, 500];
    const p = choose(pcts);
    const y = choose(ys);
    const ans = p * y / 100;
    return makeQ(
      `What is ${p}% of ${y}?`,
      ans,
      [ans + y / 10, ans - y / 20, p + y, y - p],
      `${p}% of ${y} = ${p / 100} × ${y} = ${ans}.`,
      "percentages"
    );
  },
  // A is what % of B
  () => {
    const b = choose([50, 100, 200, 250, 400, 500, 800]);
    const p = choose([10, 20, 25, 30, 40, 50, 60, 75, 80]);
    const a = b * p / 100;
    return makeQ(
      `${a} is what percent of ${b}?`,
      p + "%",
      [(p + 5) + "%", (p - 5) + "%", (100 - p) + "%", (p * 2) + "%"],
      `${a} / ${b} = ${p / 100} = ${p}%.`,
      "percentages"
    );
  },
  // Percent increase
  () => {
    const old = choose([40, 50, 60, 80, 100, 120, 160, 200]);
    const p = choose([10, 20, 25, 30, 40, 50, 75, 100]);
    const now = old * (100 + p) / 100;
    return makeQ(
      `A value increases from ${old} to ${now}. What is the percent increase?`,
      p + "%",
      // makeQ keeps the first three distinct wrong answers; the last one covers p = 10 from 100.
      [(p + 10) + "%", (p - 5) + "%", (p * 2) + "%", dec(now - old) + "%", (100 + p) + "%"],
      `Increase = ${dec(now - old)}. Percent = ${dec(now - old)}/${old} × 100 = ${p}%.`,
      "percentages"
    );
  },
  // Percent decrease
  () => {
    const old = choose([80, 100, 120, 150, 200, 250, 400]);
    const p = choose([10, 15, 20, 25, 30, 40, 50]);
    const now = old * (100 - p) / 100;
    return makeQ(
      `A value decreases from ${old} to ${now}. What is the percent decrease?`,
      p + "%",
      [(p + 5) + "%", (p - 5) + "%", (100 - p) + "%", (now) + "%"],
      `Decrease = ${dec(old - now)}. Percent = ${dec(old - now)}/${old} × 100 = ${p}%.`,
      "percentages"
    );
  },
  // Sale discount
  () => {
    const price = choose([20, 40, 50, 60, 80, 100, 120, 150, 200, 250, 400]);
    const d = choose([10, 15, 20, 25, 30, 40, 50]);
    const sale = price * (100 - d) / 100;
    return makeQ(
      `A $${price} item is on sale for ${d}% off. What is the sale price, in dollars?`,
      sale,
      [d, price - d, dec(sale + 5), dec(sale + 10)],
      `Discount = ${d / 100} × ${price} = ${price * d / 100}. Sale = ${price} − ${price * d / 100} = ${sale}.`,
      "percentages"
    );
  },
  // Sales tax
  () => {
    const price = choose([40, 50, 80, 100, 120, 200]);
    const t = choose([5, 6, 8, 10, 12]);
    const total = price * (100 + t) / 100;
    return makeQ(
      `An item costs $${price} before tax. If the tax rate is ${t}%, what is the total cost, in dollars?`,
      total,
      [t, price + t, dec(total + 1), dec(total - 1)],
      `Tax = ${t / 100} × ${price} = ${price * t / 100}. Total = ${price} + ${price * t / 100} = ${total}.`,
      "percentages"
    );
  },
  // Compound 2 years
  () => {
    const P = choose([1000, 2000, 5000, 10000, 20000]);
    const r = choose([5, 10, 20]);
    const yrs = 2;
    // Integer arithmetic first and one division last, so values print exactly (1.21, not 1.2100000000000002).
    const factor = Math.pow(100 + r, yrs) / Math.pow(100, yrs);
    const final = P * Math.pow(100 + r, yrs) / Math.pow(100, yrs);
    return makeQ(
      `An investment of $${P} grows by ${r}% each year. What is its value after ${yrs} years, in dollars?`,
      final,
      [P * (100 + r * yrs) / 100, P + r, dec(final + 100), dec(final - 100)],
      `Value = ${P} × (1 + ${r}/100)^${yrs} = ${P} × ${factor} = ${final}.`,
      "percentages"
    );
  },
];

G.functions = [
  // Linear f(x)
  () => {
    const a = nonzero(-6, 8);
    const b = ri(-10, 10);
    const x = ri(-6, 8);
    const fx = a * x + b;
    return makeQ(
      `If  f(x) = ${a}x ${signed(b)},  what is  f(${x})?`,
      fx,
      [fx + 1, fx - 1, a + b + x, a * (x + b)],
      `f(${x}) = ${a}(${x}) ${signed(b)} = ${a * x} ${signed(b)} = ${fx}.`,
      "functions"
    );
  },
  // Quadratic f(x)
  () => {
    const a = choose([1, 2, 3]);
    const b = ri(-5, 5);
    const x = ri(-5, 5);
    const fx = a * x * x + b;
    return makeQ(
      `If  g(x) = ${a === 1 ? "" : a}x² ${signed(b)},  what is  g(${x})?`,
      fx,
      [fx + 1, fx - 1, a * (x + b), 2 * x + b],
      `g(${x}) = ${a}·(${x})² ${signed(b)} = ${a * x * x} ${signed(b)} = ${fx}.`,
      "functions"
    );
  },
  // Solve f(x) = k for linear
  () => {
    const a = nonzero(2, 6);
    const b = ri(-8, 8);
    const x = ri(-8, 10);
    const k = a * x + b;
    return makeQ(
      `If  f(x) = ${a}x ${signed(b)}  and  f(a) = ${k},  what is a?`,
      x,
      [x + 1, x - 1, k, -x],
      `${a}a ${signed(b)} = ${k} → ${a}a = ${k - b} → a = ${x}.`,
      "functions"
    );
  },
  // Composition f(g(x))
  () => {
    const a = ri(2, 4);
    const g = 2;
    const x = ri(1, 4);
    const gx = g * x;
    const fgx = a * gx * gx + 1;
    return makeQ(
      `If  f(x) = ${a}x² + 1  and  g(x) = 2x,  what is  f(g(${x}))?`,
      fgx,
      [fgx + 1, fgx - 1, a * x * x + 1, 2 * (a * x * x + 1)],
      `g(${x}) = 2(${x}) = ${gx}. f(${gx}) = ${a}·${gx}² + 1 = ${a * gx * gx + 1}.`,
      "functions"
    );
  },
  // Absolute value function
  () => {
    const c = ri(2, 12);
    const x = ri(-10, 10);
    const fx = Math.abs(x - c);
    return makeQ(
      `If  f(x) = |x − ${c}|,  what is  f(${x})?`,
      fx,
      [fx + 1, x - c, fx - 1, -(x - c) + 1],
      `f(${x}) = |${x} − ${c}| = |${x - c}| = ${fx}.`,
      "functions"
    );
  },
];

G.quadratics = [
  // Factor x² + bx + c with two integer roots
  () => {
    const p = nonzero(-9, 9);
    let q = nonzero(-9, 9);
    while (q === p) q = nonzero(-9, 9);
    const b = -(p + q);
    const c = p * q;
    const [lo, hi] = p < q ? [p, q] : [q, p];
    const bStr = b === 0 ? "" : (b > 0 ? " + " + b + "x" : " − " + Math.abs(b) + "x");
    const cStr = c === 0 ? "" : (c > 0 ? " + " + c : " − " + Math.abs(c));
    return makeQ(
      `Solve:   x²${bStr}${cStr} = 0`,
      `x = ${lo} or x = ${hi}`,
      [
        `x = ${-lo} or x = ${-hi}`,
        `x = ${lo + 1} or x = ${hi + 1}`,
        `x = ${lo} or x = ${-hi}`,
      ],
      `Factor: (x − ${p})(x − ${q}) = 0. Solutions: x = ${p} or x = ${q}.`,
      "quadratics"
    );
  },
  // Vertex of x² + bx + c
  () => {
    const p = ri(-4, 4);
    const q = ri(-4, 4);
    const b = -(p + q);
    const c = p * q;
    const vx = -b / 2;
    const vy = vx * vx + b * vx + c;
    return makeQ(
      `What is the vertex of the parabola  y = x² ${signed(b)}x ${signed(c)}?`,
      `(${vx}, ${vy})`,
      [
        `(${-vx}, ${vy})`,
        `(${vx}, ${-vy})`,
        `(${vx + 1}, ${vy})`,
      ],
      `Vertex x = −b/(2a) = ${-b}/2 = ${vx}. Then y = ${vx}² ${signed(b)}·${vx} ${signed(c)} = ${vy}.`,
      "quadratics"
    );
  },
  // Sum of roots
  () => {
    const a = choose([1, 2, 3]);
    const p = ri(-6, 6);
    const q = ri(-6, 6);
    const b = -a * (p + q);
    const c = a * p * q;
    const bStr = b === 0 ? "" : (b > 0 ? " + " + b + "x" : " − " + Math.abs(b) + "x");
    const cStr = c === 0 ? "" : (c > 0 ? " + " + c : " − " + Math.abs(c));
    return makeQ(
      `What is the sum of the roots of  ${a === 1 ? "" : a}x²${bStr}${cStr} = 0?`,
      p + q,
      [p + q + 1, -(p + q), p * q, b],
      `Sum of roots = −b/a = ${-b}/${a} = ${p + q}.`,
      "quadratics"
    );
  },
  // x² = k
  () => {
    const k = choose([4, 9, 16, 25, 36, 49, 64, 81, 100]);
    const r = Math.sqrt(k);
    return makeQ(
      `Solve:  x² = ${k}`,
      `x = ${r} or x = ${-r}`,
      [`x = ${r} only`, `x = ${-r} only`, `x = ${k / 2}`],
      `Both ${r} and ${-r} square to ${k}.`,
      "quadratics"
    );
  },
];

G.systems = [
  // 2x2 substitution-friendly system
  () => {
    const x = nonzero(-6, 8);
    const y = nonzero(-6, 8);
    const a = ri(2, 5);
    const b = ri(1, 4);
    const c = ri(1, 4);
    const d = ri(1, 4);
    const e1 = a * x + b * y;
    const e2 = c * x - d * y;
    return makeQ(
      `Solve the system:   ${a}x ${signed(b)}y = ${e1}   and   ${c}x − ${d}y = ${e2}`,
      `x = ${x}, y = ${y}`,
      [
        `x = ${y}, y = ${x}`,
        `x = ${x + 1}, y = ${y}`,
        `x = ${-x}, y = ${-y}`,
      ],
      `Solving the system by elimination or substitution gives x = ${x} and y = ${y}.`,
      "systems"
    );
  },
  // Sum and difference
  () => {
    const x = ri(5, 30);
    const y = ri(1, x - 1);
    return makeQ(
      `The sum of two numbers is ${x + y} and their difference is ${x - y}. What is the larger number?`,
      x,
      [y, x + 1, x - 1, x + y],
      `Let the numbers be L and S. L + S = ${x + y}, L − S = ${x - y}. Add: 2L = ${2 * x}, so L = ${x}.`,
      "systems"
    );
  },
];

G.probability = [
  // Die roll
  () => {
    const type = choose(["even", "odd", "greater than 3", "less than 4", "prime"]);
    let count;
    if (type === "even") count = 3;
    else if (type === "odd") count = 3;
    else if (type === "greater than 3") count = 3;
    else if (type === "less than 4") count = 3;
    else count = 3; // primes: 2, 3, 5
    return makeQ(
      `A fair six-sided die is rolled once. What is the probability of rolling a number ${type}?`,
      "1/2",
      ["1/3", "1/6", "2/3", "1/4"],
      `Favorable outcomes / total = ${count}/6 = 1/2.`,
      "probability"
    );
  },
  // Marbles
  () => {
    const r = ri(2, 9);
    const bl = ri(2, 9);
    const total = r + bl;
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    const g = gcd(r, total);
    const simplified = `${r / g}/${total / g}`;
    const bg = gcd(bl, total);
    return makeQ(
      `A bag contains ${r} red and ${bl} blue marbles. What is the probability of drawing a red marble at random?`,
      simplified,
      [`${bl / bg}/${total / bg}`, `${r}/${bl}`, "1/2", `${r}/${total + 1}`],
      `Favorable / total = ${r}/${total} = ${simplified}.`,
      "probability"
    );
  },
  // Coin flips
  () => {
    const n = choose([2, 3]);
    const ans = n === 2 ? "1/4" : "1/8";
    return makeQ(
      `A fair coin is flipped ${n} times. What is the probability that all flips come up heads?`,
      ans,
      [n === 2 ? "1/2" : "1/2", n === 2 ? "1/3" : "1/4", n === 2 ? "1/8" : "1/16"],
      `Each flip is 1/2 independently. Probability = (1/2)^${n} = ${ans}.`,
      "probability"
    );
  },
  // Card draw
  () => {
    const t = choose([
      { name: "a heart", ans: "1/4", explain: "13 hearts out of 52." },
      { name: "a face card (J, Q, or K)", ans: "3/13", explain: "12 face cards out of 52 = 3/13." },
      { name: "a red card", ans: "1/2", explain: "26 red cards out of 52." },
      { name: "an ace", ans: "1/13", explain: "4 aces out of 52 = 1/13." },
    ]);
    return makeQ(
      `A card is drawn at random from a standard 52-card deck. What is the probability of drawing ${t.name}?`,
      t.ans,
      ["1/13", "1/4", "3/13", "1/2"].filter(a => a !== t.ans),
      t.explain,
      "probability"
    );
  },
];

G.exponents = [
  // Multiply same base
  () => {
    const base = choose([2, 3, 5, 7]);
    const a = ri(2, 7);
    const b = ri(2, 7);
    return makeQ(
      `Simplify:  ${base}^${a} · ${base}^${b}`,
      `${base}^${a + b}`,
      [`${base}^${a * b}`, `${base * 2}^${a + b}`, `${base}^${a - b}`],
      `Multiplying powers of the same base: add exponents. ${base}^(${a} + ${b}) = ${base}^${a + b}.`,
      "exponents"
    );
  },
  // Divide same base
  () => {
    const base = choose([2, 3, 5, "x", "y"]);
    const a = ri(5, 12);
    const b = ri(2, 4);
    return makeQ(
      `Simplify:  ${base}^${a} / ${base}^${b}`,
      `${base}^${a - b}`,
      // Dividing the exponents is the classic slip; when that isn't a whole number, multiplying them is used instead.
      [`${base}^${a + b}`, a % b === 0 ? `${base}^${a / b}` : `${base}^${a * b}`, `${base}^${b - a}`],
      `Dividing powers of the same base: subtract exponents. ${base}^(${a} − ${b}) = ${base}^${a - b}.`,
      "exponents"
    );
  },
  // Power of power
  () => {
    const base = choose(["x", "y", "a", "z"]);
    const a = ri(2, 6);
    const b = ri(2, 6);
    return makeQ(
      `Simplify:  (${base}^${a})^${b}`,
      `${base}^${a * b}`,
      [`${base}^${a + b}`, `${base}^${a - b}`, `${b}${base}^${a}`],
      `Power of a power: multiply exponents. ${base}^(${a} × ${b}) = ${base}^${a * b}.`,
      "exponents"
    );
  },
  // Solve b^x = value
  () => {
    const base = choose([2, 3, 5]);
    const x = ri(2, 5);
    const value = Math.pow(base, x);
    return makeQ(
      `Solve for x:  ${base}^x = ${value}`,
      x,
      [x + 1, x - 1, value, base * x],
      `${value} = ${base}^${x}, so x = ${x}.`,
      "exponents"
    );
  },
  // Zero exponent
  () => {
    const base = choose([2, 3, 5, 7, 10, 15]);
    return makeQ(
      `What is  ${base}^0 + 1?`,
      2,
      [1, base, base + 1, 0],
      `Any nonzero base to the 0 is 1: 1 + 1 = 2.`,
      "exponents"
    );
  },
];

G.statistics = [
  // Mean (integer)
  () => {
    const n = 5;
    const mean = ri(5, 25);
    const nums = [];
    let sum = 0;
    for (let i = 0; i < n - 1; i++) {
      const v = ri(1, 2 * mean);
      nums.push(v);
      sum += v;
    }
    nums.push(mean * n - sum);
    if (nums[n - 1] < 1 || nums[n - 1] > 50) return null;
    return makeQ(
      `What is the mean of the numbers  ${nums.join(", ")}?`,
      mean,
      [mean + 1, mean - 1, sum, Math.max(...nums)],
      `Sum = ${nums.reduce((a, b) => a + b, 0)}. Mean = sum / ${n} = ${mean}.`,
      "statistics"
    );
  },
  // Median odd count
  () => {
    const nums = [];
    for (let i = 0; i < 5; i++) nums.push(ri(1, 40));
    const sorted = nums.slice().sort((a, b) => a - b);
    return makeQ(
      `What is the median of the numbers  ${nums.join(", ")}?`,
      sorted[2],
      [sorted[0], sorted[4], nums[0], sorted[1]],
      `Sort ascending: ${sorted.join(", ")}. Middle value = ${sorted[2]}.`,
      "statistics"
    );
  },
  // Range
  () => {
    const nums = [];
    for (let i = 0; i < 6; i++) nums.push(ri(1, 50));
    const max = Math.max(...nums);
    const min = Math.min(...nums);
    return makeQ(
      `What is the range of the numbers  ${nums.join(", ")}?`,
      max - min,
      [max, min, max + min, max - min + 1],
      `Range = max − min = ${max} − ${min} = ${max - min}.`,
      "statistics"
    );
  },
  // Mode
  () => {
    const mode = ri(1, 15);
    let others = [];
    while (others.length < 4) {
      const v = ri(1, 30);
      if (v !== mode && !others.includes(v)) others.push(v);
    }
    const nums = shuf([mode, mode, mode, ...others.slice(0, 4)]);
    return makeQ(
      `What is the mode of the data set  {${nums.join(", ")}}?`,
      mode,
      [others[0], others[1], others[2], nums[0]],
      `The mode is the most frequent value. ${mode} appears three times.`,
      "statistics"
    );
  },
];

G.algebra = [
  // Combine like terms
  () => {
    const a = ri(2, 12);
    const b = ri(2, 12);
    const c = ri(1, 10);
    const d = ri(1, 10);
    return makeQ(
      `Simplify:  ${a}x + ${b}y + ${c}x + ${d}y`,
      `${a + c}x + ${b + d}y`,
      [`${a * c}x + ${b * d}y`, `${a + c + 1}x + ${b + d}y`, `${a + c}x + ${b}y`],
      `Combine like terms: (${a} + ${c})x + (${b} + ${d})y = ${a + c}x + ${b + d}y.`,
      "algebra"
    );
  },
  // Distribute and combine
  () => {
    const a = ri(2, 9);
    const b = ri(1, 9);
    const c = ri(1, 9);
    return makeQ(
      `Expand and simplify:  ${a}(x + ${b}) − ${c}x`,
      `${a - c}x + ${a * b}`,
      [`${a - c}x + ${b}`, `${a + c}x + ${a * b}`, `${a}x + ${a * b - c}`],
      `Distribute: ${a}x + ${a * b} − ${c}x = (${a} − ${c})x + ${a * b} = ${a - c}x + ${a * b}.`,
      "algebra"
    );
  },
  // Multiply monomials
  () => {
    const a = ri(2, 9);
    const b = ri(2, 9);
    const m = ri(1, 4);
    const n = ri(1, 4);
    return makeQ(
      `Simplify:  (${a}x^${m})(${b}x^${n})`,
      `${a * b}x^${m + n}`,
      [`${a + b}x^${m + n}`, `${a * b}x^${m * n}`, `${a * b}x^${m - n}`],
      `Multiply coefficients (${a}×${b} = ${a * b}) and add exponents (${m}+${n} = ${m + n}).`,
      "algebra"
    );
  },
  // FOIL
  () => {
    const a = nonzero(-6, 6);
    const b = nonzero(-6, 6);
    const bStr = a >= 0 ? "+ " + a : "− " + Math.abs(a);
    const cStr = b >= 0 ? "+ " + b : "− " + Math.abs(b);
    const bSum = a + b;
    const cProd = a * b;
    const midStr = bSum === 0 ? "" : (bSum > 0 ? " + " + bSum + "x" : " − " + Math.abs(bSum) + "x");
    const endStr = cProd > 0 ? " + " + cProd : (cProd < 0 ? " − " + Math.abs(cProd) : "");
    return makeQ(
      `Expand:  (x ${bStr})(x ${cStr})`,
      `x²${midStr}${endStr}`,
      [
        `x² + ${bSum + 1}x + ${cProd}`,
        `x² + ${cProd}`,
        `x² + ${a * b}x + ${a + b}`,
      ],
      `FOIL: x·x + x·(${b}) + (${a})·x + (${a})(${b}) = x² + ${bSum}x + ${cProd}.`,
      "algebra"
    );
  },
];

G.ratios = [
  // Ratio with total
  () => {
    const r = ri(2, 6);
    let s = ri(2, 6);
    while (s === r) s = ri(2, 6);
    const k = ri(3, 12);
    const total = (r + s) * k;
    const smaller = Math.min(r, s) * k;
    return makeQ(
      `Two quantities are in the ratio ${r} : ${s}. If the total is ${total}, what is the smaller quantity?`,
      smaller,
      [Math.max(r, s) * k, total - smaller, r + s, r * s],
      `Total parts = ${r + s}. Each part = ${total}/${r + s} = ${k}. Smaller = ${Math.min(r, s)} × ${k} = ${smaller}.`,
      "ratios"
    );
  },
  // Ratio with additive constraint
  () => {
    const a = ri(2, 5);
    const b = ri(a + 1, 8);
    const k = ri(3, 10);
    const diff = (b - a) * k;
    const total = (a + b) * k;
    return makeQ(
      `Two quantities are in the ratio ${a} : ${b}. If the larger exceeds the smaller by ${diff}, what is the total?`,
      total,
      [diff * 2, a + b, k, total + 10],
      `Difference in parts = ${b - a}, so each part = ${diff}/${b - a} = ${k}. Total = (${a} + ${b}) × ${k} = ${total}.`,
      "ratios"
    );
  },
  // Unit rate
  () => {
    const price = choose([6, 12, 15, 18, 24, 30, 36]);
    const qty = choose([2, 3, 4, 6]);
    if (price % qty !== 0) return null;
    const per = price / qty;
    const qty2 = qty * 2;
    const price2 = per * qty2;
    return makeQ(
      `If ${qty} pounds of apples cost $${price}, what is the cost of ${qty2} pounds at the same rate?`,
      "$" + price2,
      ["$" + (price + qty2), "$" + per, "$" + (price2 + 1), "$" + (price2 - 1)],
      `Rate = $${price}/${qty} = $${per} per pound. Cost of ${qty2} lb = ${qty2} × $${per} = $${price2}.`,
      "ratios"
    );
  },
];

G.arithmetic = [
  // Order of ops
  () => {
    const a = ri(2, 12);
    const b = ri(2, 9);
    const c = ri(2, 9);
    const d = ri(1, 8);
    const ans = (a + b) * c - d;
    return makeQ(
      `Evaluate:  (${a} + ${b}) × ${c} − ${d}`,
      ans,
      [a + b * c - d, (a + b) * c + d, ans + 1, a + b + c - d],
      `Parentheses first: ${a} + ${b} = ${a + b}. Multiply: × ${c} = ${(a + b) * c}. Subtract ${d}: ${ans}.`,
      "arithmetic"
    );
  },
  // Order with multiplication first
  () => {
    const a = ri(5, 30);
    const b = ri(2, 8);
    const c = ri(2, 8);
    const ans = a - b * c;
    return makeQ(
      `Evaluate:  ${a} − ${b} × ${c}`,
      ans,
      [(a - b) * c, a * b - c, ans + 1, ans - 1],
      `Multiply before subtracting: ${b} × ${c} = ${b * c}. Then ${a} − ${b * c} = ${ans}.`,
      "arithmetic"
    );
  },
  // Absolute value sum
  () => {
    const a = -ri(3, 20);
    const b = ri(3, 20);
    return makeQ(
      `What is  |${a}| + |${b}|?`,
      Math.abs(a) + Math.abs(b),
      [a + b, Math.abs(a - b), a - b, -(Math.abs(a) + Math.abs(b))],
      `|${a}| = ${Math.abs(a)}, |${b}| = ${b}. Sum = ${Math.abs(a) + b}.`,
      "arithmetic"
    );
  },
  // Signed multiplication
  () => {
    const a = nonzero(-9, 9);
    const b = nonzero(-9, 9);
    const c = nonzero(-9, 9);
    const ans = a * b + c;
    return makeQ(
      `Evaluate:  (${a})(${b}) + (${c})`,
      ans,
      [a * b - c, a * (b + c), ans + 1, ans - 1],
      `${a} × ${b} = ${a * b}. Then ${a * b} + (${c}) = ${ans}.`,
      "arithmetic"
    );
  },
];

G.numbers = [
  // GCF
  () => {
    const g = ri(2, 12);
    const m = ri(2, 8);
    let n = ri(2, 8);
    while (n === m) n = ri(2, 8);
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    // ensure gcd(m, n) = 1 so gcd(g*m, g*n) = g
    if (gcd(m, n) !== 1) return null;
    return makeQ(
      `What is the greatest common factor (GCF) of ${g * m} and ${g * n}?`,
      g,
      [g * 2, m * n, m + n, g + 1],
      `Divide both by their common factors: gcd(${g * m}, ${g * n}) = ${g}.`,
      "numbers"
    );
  },
  // LCM (coprime)
  () => {
    const primes = [2, 3, 5, 7, 11];
    const a = choose(primes);
    let b = choose(primes);
    while (b === a) b = choose(primes);
    return makeQ(
      `What is the least common multiple (LCM) of ${a} and ${b}?`,
      a * b,
      [a + b, Math.abs(a - b), a * b + 1, a * b - 1],
      `Since ${a} and ${b} are coprime, LCM = ${a} × ${b} = ${a * b}.`,
      "numbers"
    );
  },
  // Prime check
  () => {
    const primes = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
    const composites = [15, 21, 25, 27, 33, 35, 39, 45, 49, 51];
    const p = choose(primes);
    const cs = shuf(composites).slice(0, 3);
    const opts = shuf([String(p), ...cs.map(String)]);
    return {
      question: `Which of the following is a prime number?`,
      options: opts,
      correct: opts.indexOf(String(p)),
      explanation: `${p} has no factors other than 1 and itself.`,
      _topic: "numbers",
    };
  },
];

// ── Writing generators ──────────────────────────────────────

const NAMES = ["Ana", "Ben", "Carla", "Devon", "Eli", "Farah", "Gabe", "Hana", "Iris", "Jamal", "Kai", "Lena", "Maya", "Nia", "Omar", "Priya", "Quinn", "Rafi", "Sasha", "Tomas", "Uma", "Vik", "Wren", "Yui", "Zane",
  "Aiden", "Brianna", "Caleb", "Diya", "Ethan", "Fatima", "Grace", "Hiro", "Ines", "Jonah", "Keiko", "Liam", "Mara", "Noah", "Olga", "Pablo", "Reza", "Sofia", "Theo", "Valentina",
  "Amir", "Bianca", "Chidi", "Dara", "Elena", "Felix", "Ginny", "Hassan", "Isla", "Jax", "Kavya", "Leo", "Mina", "Nadir", "Opal", "Petra", "Rowan", "Simone", "Tariq", "Vera",
  "Aisha", "Boaz", "Camille", "Dax", "Esme", "Freya", "Gideon", "Halima", "Ivo", "Jaya", "Kenji", "Lior", "Malia", "Nikolai", "Odessa", "Paulo", "Ravi", "Selin", "Tobias", "Winnie"];
const VERBS_PL = ["run", "swim", "practice", "study", "rehearse", "train", "work", "compete", "perform", "travel", "volunteer", "paint", "code", "write", "garden", "cook", "sculpt", "debate", "sketch", "build"];
const NOUNS_S = ["book", "essay", "letter", "recipe", "manuscript", "diagram", "proposal", "report",
  "article", "blueprint", "contract", "poem", "sketch", "thesis", "memo", "novel", "speech", "portfolio", "budget", "itinerary",
  "song", "painting", "screenplay", "petition", "invoice", "resume", "syllabus", "brochure", "journal", "script",
  "photograph", "map", "schedule", "outline", "review", "advertisement", "pamphlet", "presentation", "spreadsheet", "translation",
  "melody", "sculpture", "costume", "design", "invention", "prototype", "algorithm", "experiment", "questionnaire", "anthology"];
const NOUNS_P = ["students", "engineers", "athletes", "musicians", "researchers", "volunteers", "artists",
  "teachers", "scientists", "doctors", "lawyers", "architects", "chefs", "dancers", "photographers", "writers",
  "coaches", "nurses", "farmers", "pilots", "electricians", "surgeons", "librarians", "sculptors", "journalists",
  "programmers", "historians", "economists", "biologists", "chemists", "linguists", "actors", "directors", "editors",
  "carpenters", "plumbers", "accountants", "analysts", "consultants", "interns", "apprentices", "technicians", "curators",
  "translators", "composers", "illustrators", "referees", "paramedics", "firefighters", "diplomats"];
const PROFESSIONS_S = ["engineer", "scientist", "teacher", "architect", "chef", "dancer", "photographer", "writer",
  "coach", "nurse", "farmer", "pilot", "surgeon", "librarian", "sculptor", "journalist", "programmer", "historian",
  "economist", "biologist", "linguist", "actor", "director", "editor", "carpenter", "accountant", "analyst",
  "consultant", "curator", "translator", "composer", "illustrator", "diplomat", "researcher", "volunteer", "artist"];
const PLACES = ["the library", "the laboratory", "the workshop", "the studio", "the conference hall", "the clinic",
  "the courthouse", "the observatory", "the greenhouse", "the newsroom", "the theater", "the warehouse", "the campsite",
  "the harbor", "the orchard", "the classroom", "the gallery", "the archive", "the marketplace", "the rehearsal space"];
const TRANSITIONS = [
  { word: "However", meaning: "contrast" },
  { word: "Therefore", meaning: "cause-effect" },
  { word: "In addition", meaning: "addition" },
  { word: "Meanwhile", meaning: "time" },
  { word: "Instead", meaning: "contrast" },
  { word: "Nevertheless", meaning: "contrast" },
  { word: "Consequently", meaning: "cause-effect" },
  { word: "As a result", meaning: "cause-effect" },
  { word: "Furthermore", meaning: "addition" },
  { word: "Moreover", meaning: "addition" },
  { word: "Similarly", meaning: "addition" },
  { word: "Subsequently", meaning: "time" },
  { word: "Afterward", meaning: "time" },
  { word: "On the other hand", meaning: "contrast" },
  { word: "In contrast", meaning: "contrast" },
  { word: "Thus", meaning: "cause-effect" },
  { word: "Hence", meaning: "cause-effect" },
];

G.grammar = [
  // Subject-verb with intervening phrase
  () => {
    const noun = choose(NOUNS_S);
    const other = choose(NOUNS_P);
    return makeQ(
      `Choose the correct verb:\n\n"The ${noun}, along with the ${other}, ___ on the shelf."`,
      "is",
      ["are", "were", "have"],
      `The subject is "the ${noun}" (singular). "Along with the ${other}" is a prepositional phrase and doesn't change agreement.`,
      "grammar"
    );
  },
  // Every / each = singular
  () => {
    const noun = choose(NOUNS_P);
    return makeQ(
      `Choose the correct verb:\n\n"Every one of the ${noun} ___ prepared for the meeting."`,
      "was",
      ["were", "are", "have"],
      `"Every one" is grammatically singular, so use "was."`,
      "grammar"
    );
  },
  // Pronoun case after preposition
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Choose the correct pronoun:\n\n"The prize was awarded to ${p} and ___."`,
      "me",
      ["I", "myself", "mine"],
      `After the preposition "to," use the object pronoun "me."`,
      "grammar"
    );
  },
  // Their vs there vs they're
  () => {
    const n = choose(NOUNS_P);
    return makeQ(
      `Choose the correct word:\n\n"The ${n} finished ___ project on time."`,
      "their",
      ["there", "they're", "theirs"],
      `"Their" is the possessive pronoun. "There" = place; "They're" = they are.`,
      "grammar"
    );
  },
  // Its vs it's
  () => {
    const n = choose(["dog", "cat", "bird", "hamster"]);
    return makeQ(
      `Choose the correct word:\n\n"The ${n} wagged ___ tail happily."`,
      "its",
      ["it's", "its'", "his"],
      `"Its" (no apostrophe) is the possessive form. "It's" always means "it is."`,
      "grammar"
    );
  },
  // Who vs whom
  () => {
    return makeQ(
      `Choose the correct word:\n\n"To ___ should the letter be sent?"`,
      "whom",
      ["who", "whose", "who's"],
      `"Whom" is the object of the preposition "to." Rule of thumb: if you can substitute "him/her," use "whom."`,
      "grammar"
    );
  },
  // Fewer vs less
  () => {
    return makeQ(
      `Choose the correct word:\n\n"There are ___ students in the class this year than last year."`,
      "fewer",
      ["less", "least", "lesser"],
      `"Fewer" is for countable nouns (students). "Less" is for uncountable nouns (water, time).`,
      "grammar"
    );
  },
  // Effect vs affect
  () => {
    return makeQ(
      `Choose the correct word:\n\n"The new policy will ___ every department."`,
      "affect",
      ["effect", "affects", "affected"],
      `"Affect" is usually the verb (to influence). "Effect" is usually the noun (a result).`,
      "grammar"
    );
  },
  // Neither/nor agreement
  () => {
    const p1 = choose(NAMES);
    const p2 = choose(NAMES.filter(n => n !== p1));
    return makeQ(
      `Choose the correct verb:\n\n"Neither ${p1} nor ${p2} ___ available on Thursday."`,
      "is",
      ["are", "were", "have been"],
      `With "neither...nor," the verb agrees with the nearer subject (${p2}, singular), so use "is."`,
      "grammar"
    );
  },
  // Comparative than
  () => {
    const p = choose(NAMES);
    const n = choose(NOUNS_S);
    return makeQ(
      `Choose the correct word:\n\n"${p}'s ${n} is more detailed ___ mine."`,
      "than",
      ["then", "that", "as"],
      `"Than" introduces a comparison. "Then" refers to time or sequence.`,
      "grammar"
    );
  },
  // Lay vs lie
  () => {
    return makeQ(
      `Choose the correct word:\n\n"After the long hike, she decided to ___ down and rest."`,
      "lie",
      ["lay", "lied", "layed"],
      `"Lie" (lie, lay, lain) means to recline and takes no object. "Lay" (lay, laid, laid) means to put something down and needs an object.`,
      "grammar"
    );
  },
  // Accept vs except
  () => {
    const n = choose(NOUNS_P);
    return makeQ(
      `Choose the correct word:\n\n"Every one of the ${n} attended the ceremony ___ one, who was sick."`,
      "except",
      ["accept", "excepting", "accepting"],
      `"Except" means "excluding." "Accept" means "to receive or agree to."`,
      "grammar"
    );
  },
  // Who's vs whose
  () => {
    const n = choose(NOUNS_S);
    return makeQ(
      `Choose the correct word:\n\n"The author ___ ${n} won the award will speak tonight."`,
      "whose",
      ["who's", "who is", "whom's"],
      `"Whose" is the possessive form. "Who's" always means "who is" or "who has."`,
      "grammar"
    );
  },
  // Could have vs could of
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Choose the correctly written sentence.`,
      `${p} could have finished earlier if the printer had worked.`,
      [
        `${p} could of finished earlier if the printer had worked.`,
        `${p} could have finish earlier if the printer had worked.`,
        `${p} could had finished earlier if the printer had worked.`,
      ],
      `"Could have" (not "could of") is the correct modal construction — "of" is never a helping verb.`,
      "grammar"
    );
  },
  // Between vs among
  () => {
    const n = ri(3, 7);
    const grp = choose(NOUNS_P);
    return makeQ(
      `Choose the correct word:\n\n"The prize money was divided ___ the ${n} ${grp} on the winning team."`,
      "among",
      ["between", "amongst each", "betwixt"],
      `"Among" is used for three or more; "between" is reserved for exactly two.`,
      "grammar"
    );
  },
  // Subject-verb with "one of the"
  () => {
    const n = choose(NOUNS_P);
    return makeQ(
      `Choose the correct verb:\n\n"One of the ${n} ___ responsible for locking up."`,
      "is",
      ["are", "were", "have been"],
      `The subject is "one" (singular), not "${n}." "Of the ${n}" is a prepositional phrase.`,
      "grammar"
    );
  },
  // Good vs well
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Choose the correct word:\n\n"${p} performed ___ on the final exam."`,
      "well",
      ["good", "gooder", "best"],
      `"Well" is the adverb form used to describe how an action is performed. "Good" is an adjective describing a noun.`,
      "grammar"
    );
  },
];

G.punctuation = [
  // Introductory phrase comma
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Which sentence is punctuated correctly?`,
      `After finishing the report, ${p} left the office.`,
      [
        `After finishing the report ${p} left the office.`,
        `After, finishing the report, ${p} left the office.`,
        `After finishing, the report ${p} left the office.`,
      ],
      `An introductory phrase is followed by a comma before the main clause.`,
      "punctuation"
    );
  },
  // Semicolon between independent clauses
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Which sentence uses the semicolon correctly?`,
      `${p} was tired; she finished the assignment anyway.`,
      [
        `${p} was tired; because she finished the assignment.`,
        `${p} was tired; and she finished the assignment.`,
        `${p}, was tired; she finished the assignment.`,
      ],
      `A semicolon joins two independent clauses. Both sides of the semicolon must be complete sentences.`,
      "punctuation"
    );
  },
  // Colon after independent clause
  () => {
    return makeQ(
      `Which sentence uses the colon correctly?`,
      `The recipe requires three ingredients: flour, sugar, and butter.`,
      [
        `The recipe requires: flour, sugar, and butter.`,
        `The recipe: requires flour, sugar, and butter.`,
        `The recipe requires three, ingredients: flour, sugar, and butter.`,
      ],
      `A colon follows a complete independent clause and can introduce a list.`,
      "punctuation"
    );
  },
  // Apostrophe plural possessive
  () => {
    const n = choose(["witnesses", "employees", "teachers", "students", "athletes"]);
    return makeQ(
      `Which sentence uses the apostrophe correctly?`,
      `The ${n}' testimony was consistent.`,
      [
        `The ${n} testimony's was consistent.`,
        `The ${n.slice(0, -1)}'s testimony was consistent.`,
        `The ${n}s' testimony was consistent.`,
      ],
      `A plural noun ending in -s takes the apostrophe after the s.`,
      "punctuation"
    );
  },
  // Comma in a list
  () => {
    return makeQ(
      `Which sentence is properly punctuated?`,
      `My favorite subjects are math, science, and history.`,
      [
        `My favorite subjects are, math, science, and history.`,
        `My favorite subjects are math science, and history.`,
        `My favorite subjects are: math science and history.`,
      ],
      `Items in a list are separated by commas; no comma is needed after "are."`,
      "punctuation"
    );
  },
  // Nonessential appositive commas
  () => {
    const p = choose(NAMES);
    const prof = choose(PROFESSIONS_S);
    return makeQ(
      `Which sentence is punctuated correctly?`,
      `${p}, a talented ${prof}, agreed to lead the workshop.`,
      [
        `${p} a talented ${prof}, agreed to lead the workshop.`,
        `${p}, a talented ${prof} agreed to lead the workshop.`,
        `${p} a talented ${prof} agreed, to lead the workshop.`,
      ],
      `A nonessential appositive ("a talented ${prof}") is set off by a comma on both sides.`,
      "punctuation"
    );
  },
  // Parenthetical dashes
  () => {
    const n = choose(NOUNS_S);
    return makeQ(
      `Which sentence uses dashes correctly?`,
      `The final draft — the one she'd rewritten three times — finally felt right.`,
      [
        `The final draft — the one she'd rewritten three times, finally felt right.`,
        `The final draft, the one she'd rewritten three times — finally felt right.`,
        `The final draft — the one she'd rewritten three times finally felt right.`,
      ],
      `A parenthetical remark set off by dashes needs a dash on both sides, matching the ${n} of the sentence's structure.`,
      "punctuation"
    );
  },
  // Quotation mark placement with punctuation
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Which sentence punctuates the quotation correctly?`,
      `${p} said, "The meeting starts at noon."`,
      [
        `${p} said, "The meeting starts at noon".`,
        `${p} said "The meeting starts at noon."`,
        `${p} said, "The meeting starts at noon,"`,
      ],
      `In American English, commas and periods go inside the closing quotation mark.`,
      "punctuation"
    );
  },
  // Singular possessive apostrophe
  () => {
    const p = choose(NAMES);
    const n = choose(NOUNS_S);
    return makeQ(
      `Which sentence uses the apostrophe correctly?`,
      `${p}'s ${n} was returned with detailed comments.`,
      [
        `${p}s' ${n} was returned with detailed comments.`,
        `${p}s ${n} was returned with detailed comments.`,
        `${p}'s' ${n} was returned with detailed comments.`,
      ],
      `A singular noun (${p}) takes 's to show possession.`,
      "punctuation"
    );
  },
  // Comma splice fix
  () => {
    const p = choose(NAMES);
    const v = choose(VERBS_PL);
    return makeQ(
      `Which choice corrects the comma splice?\n\n"${p} likes to ${v} every morning, it helps her focus."`,
      `${p} likes to ${v} every morning; it helps her focus.`,
      [
        `${p} likes to ${v} every morning, it helps her focus.`,
        `${p} likes to ${v} every morning it helps her focus.`,
        `${p} likes to ${v} every morning, and, it helps her focus.`,
      ],
      `Two independent clauses joined only by a comma is a comma splice. Use a semicolon, a period, or a coordinating conjunction.`,
      "punctuation"
    );
  },
  // Comma before coordinating conjunction joining two independent clauses
  () => {
    const p1 = choose(NAMES);
    const p2 = choose(NAMES.filter(n => n !== p1));
    return makeQ(
      `Which sentence is punctuated correctly?`,
      `${p1} finished the proposal early, and ${p2} reviewed it that afternoon.`,
      [
        `${p1} finished the proposal early and, ${p2} reviewed it that afternoon.`,
        `${p1} finished the proposal early ${p2} reviewed it that afternoon.`,
        `${p1} finished the proposal early, and, ${p2} reviewed it that afternoon.`,
      ],
      `When "and" joins two independent clauses, the comma goes before "and," not after it.`,
      "punctuation"
    );
  },
];

const WORD_CHOICE_POSITIVE = [
  { correct: "meticulous", wrongs: ["sloppy", "hasty", "clumsy"], hint: "careful, precise" },
  { correct: "candid", wrongs: ["evasive", "vague", "deceptive"], hint: "direct and honest" },
  { correct: "prudent", wrongs: ["reckless", "impulsive", "careless"], hint: "cautious" },
  { correct: "cordial", wrongs: ["hostile", "rude", "cold"], hint: "warm and friendly" },
  { correct: "profound", wrongs: ["superficial", "shallow", "vague"], hint: "deep" },
  { correct: "diligent", wrongs: ["lazy", "careless", "indifferent"], hint: "hardworking" },
  { correct: "resourceful", wrongs: ["helpless", "dependent", "inept"], hint: "good at solving problems" },
  { correct: "tenacious", wrongs: ["quitting", "apathetic", "passive"], hint: "persistent" },
  { correct: "astute", wrongs: ["oblivious", "naive", "gullible"], hint: "sharp and perceptive" },
  { correct: "eloquent", wrongs: ["tongue-tied", "incoherent", "mumbling"], hint: "well-spoken" },
  { correct: "versatile", wrongs: ["limited", "rigid", "one-dimensional"], hint: "adaptable" },
  { correct: "gracious", wrongs: ["rude", "curt", "dismissive"], hint: "kind and courteous" },
  { correct: "innovative", wrongs: ["outdated", "conventional", "derivative"], hint: "original and inventive" },
  { correct: "conscientious", wrongs: ["negligent", "careless", "reckless"], hint: "thorough and principled" },
  { correct: "amiable", wrongs: ["hostile", "surly", "abrasive"], hint: "friendly" },
  { correct: "judicious", wrongs: ["rash", "reckless", "hasty"], hint: "showing good judgment" },
  { correct: "steadfast", wrongs: ["fickle", "wavering", "unreliable"], hint: "loyal and unwavering" },
  { correct: "perceptive", wrongs: ["oblivious", "clueless", "inattentive"], hint: "quick to notice things" },
  { correct: "unassuming", wrongs: ["arrogant", "boastful", "pompous"], hint: "modest" },
  { correct: "pragmatic", wrongs: ["idealistic", "impractical", "unrealistic"], hint: "practical" },
];
const WORD_CHOICE_NEGATIVE = [
  { correct: "monotonous", wrongs: ["engaging", "captivating", "vibrant"] },
  { correct: "belligerent", wrongs: ["peaceful", "friendly", "amicable"] },
  { correct: "trivial", wrongs: ["profound", "significant", "important"] },
  { correct: "arduous", wrongs: ["effortless", "easy", "simple"] },
  { correct: "erratic", wrongs: ["consistent", "steady", "predictable"] },
  { correct: "superfluous", wrongs: ["essential", "necessary", "vital"] },
  { correct: "obstinate", wrongs: ["flexible", "agreeable", "accommodating"] },
  { correct: "tedious", wrongs: ["exciting", "thrilling", "riveting"] },
  { correct: "pretentious", wrongs: ["modest", "humble", "unassuming"] },
  { correct: "callous", wrongs: ["compassionate", "sympathetic", "caring"] },
  { correct: "frivolous", wrongs: ["serious", "substantial", "weighty"] },
  { correct: "impulsive", wrongs: ["deliberate", "cautious", "methodical"] },
  { correct: "abrasive", wrongs: ["gentle", "pleasant", "soothing"] },
  { correct: "lethargic", wrongs: ["energetic", "lively", "spirited"] },
  { correct: "duplicitous", wrongs: ["honest", "forthright", "sincere"] },
];
const WORD_CHOICE_FORMS = [
  { correct: "objective", wrongs: ["objectively", "objection", "an objective"], noun: "criteria" },
  { correct: "unanimous", wrongs: ["unanimously", "unanimity", "a unanimous"], noun: "criteria" },
  { correct: "comprehensive", wrongs: ["comprehensively", "comprehension", "a comprehensive"], noun: "data" },
  { correct: "rigorous", wrongs: ["rigorously", "rigor", "a rigorous"], noun: "standards" },
  { correct: "consistent", wrongs: ["consistently", "consistency", "a consistent"], noun: "results" },
  { correct: "definitive", wrongs: ["definitively", "definition", "a definitive"], noun: "findings" },
];

G.word_choice = [
  // Formal register in blank, positive connotation, with varying subject/context
  () => {
    const pick = choose(WORD_CHOICE_POSITIVE);
    const prof = choose(PROFESSIONS_S);
    const n = choose(NOUNS_S);
    const templates = [
      `Her ___ approach to ${n} writing earned her the respect of her colleagues.`,
      `The ${prof}'s ___ methods impressed everyone at ${choose(PLACES)}.`,
      `His ___ handling of the ${n} set a new standard for the team.`,
      `Colleagues praised the ${prof} for a ___ attitude toward every new ${n}.`,
    ];
    const sentence = choose(templates);
    return makeQ(
      `Choose the best word:\n\n"${sentence.replace("___", "___")}"`,
      pick.correct,
      pick.wrongs,
      `The blank calls for a positive quality (${pick.hint}) — that's "${pick.correct}."`,
      "word-choice"
    );
  },
  // Negative connotation
  () => {
    const pick = choose(WORD_CHOICE_NEGATIVE);
    const n = choose(NOUNS_S);
    const prof = choose(PROFESSIONS_S);
    const templates = [
      `The lecture was so ___ that even the most attentive students grew drowsy.`,
      `Critics called the ${n} ___ and quickly lost interest.`,
      `The ${prof}'s ___ manner made the meeting uncomfortable for everyone.`,
      `Reviewers found the new ${n} disappointingly ___.`,
    ];
    const sentence = choose(templates);
    return makeQ(
      `Choose the word that best fits:\n\n"${sentence}"`,
      pick.correct,
      pick.wrongs,
      `The rest of the sentence signals a negative judgment; only "${pick.correct}" fits that tone.`,
      "word-choice"
    );
  },
  // Precise vocabulary / correct part of speech
  () => {
    const pick = choose(WORD_CHOICE_FORMS);
    return makeQ(
      `Choose the correct word:\n\n"The committee's decision was based on ___ ${pick.noun}."`,
      pick.correct,
      pick.wrongs,
      `"${pick.noun[0].toUpperCase() + pick.noun.slice(1)}" needs an adjective right before it — the correct form is "${pick.correct}."`,
      "word-choice"
    );
  },
  // Choosing the more precise of two near-synonyms
  () => {
    const pairs = [
      { sentence: "The scientist wanted to ___ their hypothesis before publishing.", correct: "verify", wrongs: ["guess", "hope", "assume"] },
      { sentence: "The negotiators hoped to ___ a compromise before the deadline.", correct: "reach", wrongs: ["dream", "wish", "imagine"] },
      { sentence: "The editor asked the writer to ___ the article's central claim.", correct: "clarify", wrongs: ["muddle", "confuse", "obscure"] },
      { sentence: "The engineer worked to ___ the design flaw before production began.", correct: "resolve", wrongs: ["ignore", "worsen", "postpone"] },
      { sentence: "The coach wanted the team to ___ its strategy after the loss.", correct: "reassess", wrongs: ["forget", "abandon", "repeat"] },
      { sentence: "The historian tried to ___ the events leading up to the treaty.", correct: "reconstruct", wrongs: ["erase", "invent", "dismiss"] },
    ];
    const pick = choose(pairs);
    return makeQ(
      `Choose the best word:\n\n"${pick.sentence}"`,
      pick.correct,
      pick.wrongs,
      `The sentence calls for a precise, active verb — "${pick.correct}" fits the context; the others don't make logical sense here.`,
      "word-choice"
    );
  },
];

const GERUNDS = ["hiking", "biking", "sketching", "swimming", "running", "painting", "reading", "cooking", "climbing", "writing", "dancing", "coding", "gardening", "fishing", "sailing", "camping", "rowing", "skating", "juggling", "singing"];

G.structure = [
  // Parallel structure
  () => {
    const verbs = shuf(GERUNDS).slice(0, 3);
    return makeQ(
      `Which sentence maintains parallel structure?`,
      `The trip involved ${verbs[0]}, ${verbs[1]}, and ${verbs[2]}.`,
      [
        `The trip involved ${verbs[0]}, ${verbs[1]}, and to ${verbs[2].replace(/ing$/, "")}.`,
        `The trip involved to ${verbs[0].replace(/ing$/, "")}, ${verbs[1]}, and ${verbs[2]}.`,
        `The trip involved ${verbs[0].replace(/ing$/, "s")}, ${verbs[1]}, and ${verbs[2]}.`,
      ],
      `Parallel structure requires all list items to share the same grammatical form.`,
      "structure"
    );
  },
  // Combining sentences
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Which choice best combines the sentences?\n\n"${p} enjoys running. She practices every morning."`,
      `${p}, who enjoys running, practices every morning.`,
      [
        `${p} enjoys running she practices every morning.`,
        `${p} enjoys running; because she practices every morning.`,
        `${p} enjoys running, and she practices every morning, too.`,
      ],
      `A relative clause is the cleanest way to combine the two ideas without losing meaning.`,
      "structure"
    );
  },
  // Dangling modifier
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Which sentence fixes the dangling modifier?\n\n"Rushing to catch the train, ${p}'s bag fell open."`,
      `Rushing to catch the train, ${p} felt their bag fall open.`,
      [
        `${p}'s bag rushed to catch the train and fell open.`,
        `Rushing to catch the train, the bag of ${p} fell open.`,
        `The bag of ${p} rushing to catch the train fell open.`,
      ],
      `A bag can't rush — the modifier must attach to a person (${p}).`,
      "structure"
    );
  },
  // Transitions
  () => {
    const t = choose(TRANSITIONS.filter(x => x.meaning === "contrast"));
    const p = choose(NAMES);
    return makeQ(
      `Which transition best fits?\n\n"${p} studied for hours. ___, she still felt unprepared for the test."`,
      t.word,
      shuf(TRANSITIONS.filter(x => x.meaning !== "contrast").map(x => x.word)).slice(0, 3),
      `The two clauses contrast, so a contrastive transition ("${t.word}") is right.`,
      "structure"
    );
  },
  // Cause-effect transitions
  () => {
    const t = choose(TRANSITIONS.filter(x => x.meaning === "cause-effect"));
    const p = choose(NAMES);
    const n = choose(NOUNS_S);
    return makeQ(
      `Which transition best fits?\n\n"${p} missed the deadline for the ${n}. ___, the project was delayed by a week."`,
      t.word,
      shuf(TRANSITIONS.filter(x => x.meaning !== "cause-effect").map(x => x.word)).slice(0, 3),
      `The second clause is a direct consequence of the first, so a cause-effect transition ("${t.word}") is right.`,
      "structure"
    );
  },
  // Misplaced modifier
  () => {
    const p = choose(NAMES);
    const n = choose(NOUNS_S);
    return makeQ(
      `Which sentence correctly places the modifier?`,
      `Written entirely in one weekend, the ${n} surprised everyone who read it.`,
      [
        `The ${n} surprised everyone who read it, written entirely in one weekend, ${p} said.`,
        `Written entirely in one weekend, everyone who read the ${n} was surprised.`,
        `Surprising everyone who read it, the ${n} was written entirely, in one weekend.`,
      ],
      `The introductory modifier ("Written entirely in one weekend") must be immediately followed by the noun it describes — the ${n}.`,
      "structure"
    );
  },
  // Subordination vs. run-on
  () => {
    const p = choose(NAMES);
    const v = choose(VERBS_PL);
    return makeQ(
      `Which choice best combines the sentences?\n\n"${p} wanted to ${v} every day. The weather rarely cooperated."`,
      `Although ${p} wanted to ${v} every day, the weather rarely cooperated.`,
      [
        `${p} wanted to ${v} every day the weather rarely cooperated.`,
        `${p} wanted to ${v} every day, the weather rarely cooperated.`,
        `${p} wanted to ${v} every day, but, the weather rarely cooperated.`,
      ],
      `Subordinating one clause with "Although" cleanly shows the contrast without creating a run-on or comma splice.`,
      "structure"
    );
  },
  // Faulty comparison
  () => {
    const p1 = choose(NAMES);
    const p2 = choose(NAMES.filter(n => n !== p1));
    const n = choose(NOUNS_S);
    return makeQ(
      `Which sentence makes a logical comparison?`,
      `${p1}'s ${n} was more detailed than ${p2}'s.`,
      [
        `${p1}'s ${n} was more detailed than ${p2}.`,
        `${p1}'s ${n} was more detailed than ${p2}'s ${n} were.`,
        `${p1}'s ${n} were more detailed than ${p2}.`,
      ],
      `The comparison must be between two like things — ${p1}'s ${n} and ${p2}'s (${n}), not ${p1}'s ${n} and ${p2} as a person.`,
      "structure"
    );
  },
];

G.style = [
  // Wordiness
  () => {
    return makeQ(
      `Which choice is the most concise?`,
      `Because it was raining, we postponed the game.`,
      [
        `Due to the fact that it was raining, we postponed the game.`,
        `Owing to the fact that it was raining, we decided to postpone the game.`,
        `On account of the rain, we made the decision to postpone the game.`,
      ],
      `"Because" is direct and short. Wordy stand-ins like "due to the fact that" pad the sentence.`,
      "style"
    );
  },
  // Redundancy
  () => {
    const rs = ["two twins", "return back", "final outcome", "end result", "past history"];
    const pick = choose(rs);
    return makeQ(
      `Which phrase contains redundancy?`,
      pick,
      shuf(rs.filter(x => x !== pick)).slice(0, 3),
      `${pick} says the same thing twice.`,
      "style"
    );
  },
  // Passive to active
  () => {
    const p = choose(NAMES);
    const n = choose(NOUNS_S);
    return makeQ(
      `Which sentence is most concise?`,
      `${p} wrote the ${n}.`,
      [
        `The ${n} was written by ${p}.`,
        `The ${n}, which was written, was by ${p}.`,
        `It was ${p} who was the writer of the ${n}.`,
      ],
      `Active voice ("${p} wrote the ${n}") is more direct than passive ("was written by").`,
      "style"
    );
  },
  // Nominalization (turning verbs into wordy noun phrases)
  () => {
    const p = choose(NAMES);
    const pairs = [
      { concise: "decided", wordy: "made the decision" },
      { concise: "concluded", wordy: "came to the conclusion" },
      { concise: "recommended", wordy: "made a recommendation" },
      { concise: "analyzed", wordy: "conducted an analysis of" },
      { concise: "suggested", wordy: "put forward a suggestion" },
      { concise: "discovered", wordy: "made a discovery about" },
    ];
    const pick = choose(pairs);
    const obj = choose(NOUNS_S);
    return makeQ(
      `Which choice is the most concise?`,
      `${p} ${pick.concise} the ${obj} needed revisions.`,
      [
        `${p} ${pick.wordy} that the ${obj} needed revisions.`,
        `${p} was of the opinion, after some thought, that the ${obj} needed revisions.`,
        `It was ${p} who ${pick.wordy} regarding the ${obj} needing revisions.`,
      ],
      `A single strong verb ("${pick.concise}") replaces the wordy phrase "${pick.wordy}."`,
      "style"
    );
  },
  // Double negative / redundant qualifier
  () => {
    return makeQ(
      `Which sentence avoids a double negative?`,
      `She hardly ever misses practice.`,
      [
        `She hardly never misses practice.`,
        `She doesn't hardly ever miss practice.`,
        `She hardly ever doesn't miss practice.`,
      ],
      `"Hardly" already carries negative force; pairing it with another negative ("never," "doesn't") creates a double negative.`,
      "style"
    );
  },
  // Redundant intensifiers / clichés
  () => {
    const cliches = ["at this point in time", "in this day and age", "each and every one", "first and foremost", "true facts", "unexpected surprise"];
    const pick = choose(cliches);
    return makeQ(
      `Which phrase is redundant and should be trimmed?`,
      pick,
      shuf(cliches.filter(x => x !== pick)).slice(0, 3),
      `"${pick}" repeats an idea that a single word already conveys.`,
      "style"
    );
  },
  // Concision: cutting unnecessary clauses
  () => {
    const n = choose(NOUNS_S);
    const p = choose(NAMES);
    return makeQ(
      `Which sentence is the most concise version?`,
      `${p} revised the ${n} quickly.`,
      [
        `${p} revised the ${n} in a quick and rapid manner.`,
        `${p} revised the ${n}, and the revision was done quickly.`,
        `${p} did a quick revision of the ${n} in a short amount of time.`,
      ],
      `The shortest version keeps the meaning without repeating "quick" or padding the sentence.`,
      "style"
    );
  },
];

// ── Reading generators ──────────────────────────────────────

const READING_PASSAGES = [
  // Each passage: { text, questions: [{ q, options, correct, explanation, topic }] }
  {
    text: "The gray wolf, once nearly eradicated from the American West, has staged a remarkable return over the past three decades. Reintroduced to Yellowstone in the 1990s, wolves have reshaped the park's ecology in unexpected ways. Elk herds, no longer able to graze without watching for predators, moved out of exposed river valleys. As young willow and aspen trees grew back, so did beaver populations. Even the shape of certain streams changed. Ecologists sometimes call this a \"trophic cascade\" — a chain reaction that runs down through the food web.",
    questions: [
      { q: "The passage's central idea is that", options: ["gray wolves are dangerous to humans", "reintroducing wolves has had wide, ripple effects on Yellowstone's ecosystem", "beavers have been eliminated from Yellowstone", "wolves only affect elk populations"], correct: 1, e: "The passage traces effects from wolves → elk → trees → beavers → streams, framing this as a chain reaction.", t: "main-idea" },
      { q: "As used in the passage, \"cascade\" most nearly means", options: ["waterfall", "chain reaction", "argument", "type of tree"], correct: 1, e: "The passage defines the term in context as \"a chain reaction that runs down through the food web.\"", t: "vocabulary" },
    ]
  },
  {
    text: "The bicycle, when it appeared in the late nineteenth century, was more than a novelty. For many women, it was the first form of independent transportation. Riding a bicycle required practical clothing, which slowly reshaped fashion; it also let women travel unchaperoned, which slowly reshaped social norms. Suffrage leader Susan B. Anthony went so far as to call the bicycle a machine that had done \"more to emancipate women than anything else in the world.\"",
    questions: [
      { q: "The passage most strongly suggests that the bicycle", options: ["was more expensive than most women could afford", "contributed to broader social change beyond transportation", "was primarily marketed to men", "was rejected by suffragists"], correct: 1, e: "The passage highlights effects on clothing, mobility, and independence, culminating in Anthony's strong statement.", t: "inference" },
      { q: "The purpose of the Susan B. Anthony quotation is to", options: ["provide a technical description of the bicycle", "underscore how significant the bicycle was for women's independence", "criticize early bicycle designs", "explain why bicycles were expensive"], correct: 1, e: "The quotation caps the passage with strong first-hand testimony reinforcing the central claim.", t: "purpose" },
    ]
  },
  {
    text: "Neel had rehearsed the speech twice in front of the mirror and once in the shower, and still, standing at the podium, he could feel the words trying to leave him. He looked at his notecards. They said, in his own handwriting: \"just say what you mean.\" He hadn't remembered writing it.",
    questions: [
      { q: "The passage most strongly suggests that Neel is", options: ["confident and prepared", "nervous but grounded by a note to himself", "angry at the audience", "unfamiliar with the material"], correct: 1, e: "He's rehearsed and nervous — but the note he doesn't recall writing acts as a small anchor.", t: "inference" },
      { q: "The tone of the passage can best be described as", options: ["quietly sympathetic", "sarcastic", "sarcastic and dismissive", "angry"], correct: 0, e: "The narrator treats Neel's nervousness with care and understanding; nothing here is mocking.", t: "tone" },
    ]
  },
  {
    text: "For most of the twentieth century, scientists believed that the adult human brain was essentially fixed — that after childhood, neurons could no longer form new connections in significant numbers. Beginning in the 1990s, that view began to shift. New studies showed that the adult brain remains \"plastic,\" continuing to rewire itself in response to learning, injury, and even physical exercise. The old picture of the brain as a machine that hardened with age has been largely retired.",
    questions: [
      { q: "The passage's main idea is that scientific understanding of the adult brain has", options: ["remained unchanged for a century", "shifted from viewing it as fixed to viewing it as plastic", "become less rigorous", "focused mainly on childhood development"], correct: 1, e: "The passage sets up the older view, then explicitly says the view has \"largely retired.\"", t: "main-idea" },
      { q: "In context, \"plastic\" most nearly means", options: ["made from polymer", "capable of being reshaped", "fragile", "inexpensive"], correct: 1, e: "The passage explains: \"continuing to rewire itself.\" That's reshapability.", t: "vocabulary" },
    ]
  },
  {
    text: "The oldest known written recipes come from Mesopotamia, on clay tablets about four thousand years old. They describe stews and grain dishes with a precision that surprises modern historians. The scribes list ingredients, quantities, and cooking methods in a way that would be at home in a contemporary cookbook. What has changed most, perhaps, is not the food itself but the assumption that a recipe is something worth writing down.",
    questions: [
      { q: "The passage most strongly suggests that ancient Mesopotamian recipes are", options: ["simpler than modern recipes", "surprisingly similar in form to modern recipes", "impossible to interpret today", "primarily religious in purpose"], correct: 1, e: "The passage stresses how the scribes' format \"would be at home in a contemporary cookbook.\"", t: "inference" },
      { q: "The final sentence primarily functions to", options: ["restate the previous sentence in different words", "argue that ancient food was tastier", "shift the passage's focus from the recipes themselves to what recipes mean", "describe modern grocery stores"], correct: 2, e: "The final sentence pivots to a broader observation about the cultural role of recipes.", t: "purpose" },
    ]
  },
  {
    text: "\"Are you sure?\" Marlee asked for the third time, her voice thinner than she wanted it to be. Across the counter, her aunt did not look up from the ledger. She simply tapped it once, twice, without answering. That, Marlee had learned over years of visits, was the closest her aunt ever came to yes.",
    questions: [
      { q: "The passage's central insight is that Marlee's aunt", options: ["is impatient with Marlee", "communicates through gesture rather than words", "does not care about Marlee", "is angry at Marlee"], correct: 1, e: "The passage explicitly says the taps are how her aunt \"comes closest to yes.\"", t: "main-idea" },
      { q: "The description of Marlee's voice as \"thinner than she wanted it to be\" suggests that Marlee is", options: ["confident and firm", "nervous or uncertain", "angry", "amused"], correct: 1, e: "\"Thinner than she wanted\" implies the voice betrays nerves she was trying to hide.", t: "inference" },
    ]
  },
  {
    text: "The invention of the printing press in fifteenth-century Europe did not immediately unleash a wave of new authors. For decades after Gutenberg's Bible, printers mostly reproduced texts that already existed — religious works, classical Greek and Roman writings, and popular songbooks. What changed was not what was written but how many copies could exist. The revolution, in other words, was one of distribution before it was one of composition.",
    questions: [
      { q: "The passage's main claim about the printing press is that", options: ["it discouraged the writing of new books", "its early impact was to multiply existing texts rather than create new ones", "it was invented by a religious order", "it displaced older forms of writing overnight"], correct: 1, e: "The passage argues the immediate effect was distribution of existing texts, not new composition.", t: "main-idea" },
      { q: "As used in the passage, \"composition\" most nearly means", options: ["photographic layout", "the act of writing new works", "musical arrangement", "arithmetic"], correct: 1, e: "In context, \"composition\" is contrasted with \"distribution\" — it's about creating new works.", t: "vocabulary" },
    ]
  },
  {
    text: "The city's night sky, once crowded with stars, had gradually emptied over Rafi's lifetime. He remembered his grandfather pointing out constellations from their balcony when Rafi was eight; now, when Rafi looked up at the same balcony, most of those stars were washed out by streetlight. He had begun to drive an hour into the countryside on new-moon weekends, not to escape the city, exactly, but to visit something that had once come free.",
    questions: [
      { q: "The passage most strongly implies that Rafi drives to the countryside because", options: ["he dislikes his apartment", "the city has lost something he values", "he needs exercise", "the countryside is quieter"], correct: 1, e: "The passage frames the drive as a way to recover a view (the stars) once available at home.", t: "inference" },
      { q: "The tone of the passage is best described as", options: ["nostalgic and quiet", "furious", "boastful", "clinical"], correct: 0, e: "Descriptions of childhood memory and gentle loss produce a nostalgic, quiet mood.", t: "tone" },
    ]
  },
  {
    text: "Some economists argue that the true measure of a country's wealth is not its stockpile of resources but the productivity of its people. On this view, a nation with poor soil but well-educated workers may prosper, while one with abundant minerals but few schools may not. The paradox, they suggest, is that human capital — the knowledge, skills, and habits of a population — often matters more than the natural kind.",
    questions: [
      { q: "The passage's main argument is that", options: ["natural resources are the primary driver of national wealth", "human capital can matter more than natural resources for national prosperity", "poor countries always have poor soil", "education is unrelated to economic outcomes"], correct: 1, e: "The passage explicitly asserts human capital \"often matters more than the natural kind.\"", t: "main-idea" },
      { q: "As used in the passage, \"capital\" most nearly means", options: ["a national capital city", "a form of resource or asset", "punishment", "an uppercase letter"], correct: 1, e: "In economics, \"capital\" is a productive asset — the passage uses it in that sense (natural vs. human).", t: "vocabulary" },
    ]
  },
  {
    text: "Studies of teenagers' sleep patterns have consistently shown that adolescents' natural body clocks shift later during puberty. Left to their own devices, most teens fall asleep around midnight and would rather rise around nine. Schools, however, often begin at 7:30 or 8:00. Some researchers argue that this mismatch — biology against schedule — helps explain the chronic sleep deprivation reported by high-school students across the country.",
    questions: [
      { q: "The main claim of the passage is that", options: ["teenagers should sleep more than adults", "the biological sleep schedule of teens conflicts with typical school start times", "school times have improved in recent years", "sleep does not affect student performance"], correct: 1, e: "The passage frames the problem as a mismatch between teen biology and school schedule.", t: "main-idea" },
      { q: "The passage most strongly suggests that later school start times would", options: ["worsen student performance", "align better with adolescent biology", "have no measurable effect", "shift teen bedtimes earlier"], correct: 1, e: "If the mismatch drives sleep deprivation, aligning school with biology would reduce it.", t: "inference" },
    ]
  },
  {
    text: "Nadia set down the phone and looked at the ceiling for a long time. The news wasn't bad exactly — no one was hurt, nothing was lost. But something about the tone in her sister's voice had reminded her of years she preferred not to think about. She would call back, she decided, tomorrow. She always did.",
    questions: [
      { q: "The passage suggests that Nadia's reaction is prompted by", options: ["a family emergency", "the specific words her sister used", "an emotional undertone that recalls old memories", "the length of the call"], correct: 2, e: "The passage says nothing bad happened; it's the \"tone\" that stirs old feelings.", t: "inference" },
      { q: "The tone of the final two sentences is best described as", options: ["decisive and hopeful", "quiet, resigned, and familiar", "angry", "playful"], correct: 1, e: "\"She would call back, she decided, tomorrow. She always did.\" — a resigned, patterned response.", t: "tone" },
    ]
  },
  {
    text: "For centuries, mapmakers left the interior of continents mostly blank. What a mapmaker did not know, tradition held, should not be invented. The blank spaces bothered ambitious explorers, of course, but they also protected readers of maps: to see a blank was to know exactly what one did not know. When later mapmakers filled the blanks with guessed rivers and mountains, they arguably made the maps less honest even as they made them more complete.",
    questions: [
      { q: "The passage most strongly implies that early blank spaces on maps", options: ["reflected mapmakers' laziness", "honestly communicated what was unknown", "encouraged people to stay home", "were considered decorative"], correct: 1, e: "The passage praises blanks as honest signals of the mapmaker's ignorance.", t: "inference" },
      { q: "The final sentence primarily functions to", options: ["restate the opening tradition", "introduce a paradox about later, more \"complete\" maps", "argue that all maps should be blank", "describe modern satellite imagery"], correct: 1, e: "The last sentence flips the assumption: filling in the map may have decreased honesty.", t: "purpose" },
    ]
  },
  {
    text: "The word \"algorithm\" reaches modern English through a long detour. It descends from the name of the ninth-century Persian mathematician al-Khwārizmī, whose treatise on Hindu-Arabic numerals was translated into Latin and circulated across medieval Europe. The scholars who cited him began referring to any step-by-step arithmetic method as \"algorism.\" Over the centuries, the spelling shifted, the meaning broadened, and the connection to a specific person was almost entirely forgotten.",
    questions: [
      { q: "The passage's central point is that the word \"algorithm\"", options: ["was invented in the twentieth century", "originally referred to a computer program", "has an origin traceable to a specific historical figure whose name was gradually lost", "has always meant what it means today"], correct: 2, e: "The passage traces the word from al-Khwārizmī's name to today, noting the personal origin is now forgotten.", t: "main-idea" },
      { q: "As used in the passage, \"detour\" most nearly means", options: ["a road closure", "an indirect path", "a mathematical proof", "a scholarly footnote"], correct: 1, e: "In context, \"long detour\" describes the word's winding history — an indirect path.", t: "vocabulary" },
    ]
  },
];

// ── Procedural reading-passage generators ──────────────────
// Same philosophy as the math generators above: each "shape" is a mad-libs
// template where every slot comes from a controlled word bank, so the
// question's correct answer can always be derived from the exact slots
// used to build the passage (never from outside facts).

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ---- Shape A: "change over time" (informational, cause → effect) ----

const SHAPE_A_SUBJECTS = [
  "the gray wolf", "the bicycle", "urban gardening", "the electric car", "the printing press",
  "coral reef restoration", "curbside recycling", "remote work", "the violin", "the humble potato",
  "commercial air travel", "the public library", "the smartphone", "beekeeping", "solar power",
  "long-distance running", "the handwritten letter", "tabletop gaming", "the concept of zero", "vaccination",
  "the magnetic compass", "jazz music", "the telescope", "the urban park movement", "the sewing machine",
  "volunteer firefighting", "the subway system", "coffee cultivation", "the graphic novel", "the piano",
  "wind energy", "the modern calendar", "sign language", "competitive chess", "the refrigerator",
  "origami", "the stethoscope", "podcasting", "skateboarding", "quilting",
  "the telephone", "urban beekeeping", "3D printing", "the metric system", "street photography",
  "the accordion", "the night market", "community theater", "kayaking", "the typewriter",
  "public mural art", "greenhouse farming", "the ukulele", "the farmers' market", "the escalator",
  "tidal-pool research", "amateur radio", "the sundial", "hot-air ballooning", "the pocket calculator",
];
const SHAPE_A_OLD_STATES = [
  "seen as a niche curiosity", "dismissed by most experts", "nearly forgotten", "considered impractical",
  "limited to a small community of enthusiasts", "viewed as outdated", "rarely discussed outside specialist circles",
  "treated as a minor hobby", "overlooked by mainstream institutions", "regarded with skepticism",
  "confined to a handful of cities", "seen as a relic of an earlier era", "underfunded and understudied",
  "known only to a small circle of practitioners", "considered a passing trend", "largely ignored by policymakers",
  "viewed as a luxury rather than a necessity", "restricted mostly to rural areas", "seen as too costly to matter",
  "treated as a footnote in most textbooks",
];
const SHAPE_A_TIMEFRAMES = [
  "three decades", "generation", "fifty years", "twenty years", "half a century",
  "fifteen years", "decade", "forty years", "two generations", "ten years",
];
const SHAPE_A_EVENTS = [
  "A handful of early advocates refused to let the idea die.", "New research began to challenge the old assumptions.",
  "A change in technology suddenly made it far more accessible.", "A shift in public attitudes opened the door to wider adoption.",
  "Funding that was once scarce began to flow toward it.", "A new generation of practitioners approached it with fresh energy.",
  "Word spread quickly once a handful of visible success stories emerged.", "Falling costs made it available to far more people.",
  "A prominent public figure drew unexpected attention to it.", "Improved tools removed many of the old practical barriers.",
  "A grassroots community built momentum from the ground up.", "Institutions that once ignored it began to invest seriously.",
  "A crisis elsewhere pushed people to reconsider its value.", "Better documentation made it easier for newcomers to learn.",
  "International interest surged after a few widely reported successes.",
];
const SHAPE_A_EFFECTS = [
  "participation grew far beyond what early supporters expected", "it began appearing in places once thought unlikely",
  "a new generation of specialists entered the field", "related industries adapted to keep pace",
  "public perception shifted from skepticism to enthusiasm", "demand outpaced what existing infrastructure could support",
  "schools began offering formal instruction in it", "smaller, informal communities coalesced into larger networks",
  "funding that once went elsewhere was redirected toward it", "it started to influence fields that seemed unrelated at first",
  "costs continued to fall as scale increased", "researchers began publishing studies specifically about it",
  "a wave of new organizations formed around it", "policy debates began to reference it directly",
  "media coverage expanded from occasional mentions to regular attention",
];
const SHAPE_A_EXPERTS = ["researchers", "historians", "economists", "sociologists", "analysts", "specialists in the field", "longtime observers", "journalists who cover the topic"];
const SHAPE_A_TERMS = [
  { term: "network effect", def: "a situation in which something becomes more valuable as more people use it" },
  { term: "tipping point", def: "the moment when a gradual change suddenly becomes rapid and widespread" },
  { term: "virtuous cycle", def: "a self-reinforcing loop in which one improvement causes another" },
  { term: "quiet revolution", def: "a major change that happens gradually and without dramatic announcement" },
  { term: "second wave", def: "a later surge of interest that follows an initial, smaller period of growth" },
  { term: "long tail", def: "a large cumulative effect made up of many small, individually minor contributions" },
  { term: "slow burn", def: "a process that builds gradually rather than happening all at once" },
  { term: "ripple effect", def: "a chain of indirect consequences spreading outward from an initial change" },
  { term: "critical mass", def: "the minimum level of participation needed for growth to become self-sustaining" },
  { term: "cultural shift", def: "a broad change in shared attitudes or habits across a community" },
  { term: "feedback loop", def: "a cycle in which the results of a process influence the process itself" },
  { term: "compounding effect", def: "a change whose impact grows larger over time as it builds on itself" },
  { term: "grassroots surge", def: "a rise in support that begins with ordinary people rather than institutions" },
  { term: "market correction", def: "an adjustment that brings an imbalanced situation back into proportion" },
  { term: "generational shift", def: "a change in habits or attitudes driven by a younger group replacing an older one" },
  { term: "spillover effect", def: "an impact that spreads into an area beyond where a change originally occurred" },
  { term: "adoption curve", def: "the pattern by which a new practice spreads through a population over time" },
  { term: "momentum effect", def: "a tendency for a trend already underway to keep accelerating" },
  { term: "structural change", def: "a shift that alters the underlying system rather than a single surface detail" },
  { term: "diffusion pattern", def: "the way a practice or idea gradually spreads outward from its origin" },
];

function genShapeA() {
  const subject = choose(SHAPE_A_SUBJECTS);
  const oldState = choose(SHAPE_A_OLD_STATES);
  const timeframe = choose(SHAPE_A_TIMEFRAMES);
  const event = choose(SHAPE_A_EVENTS);
  const effect1 = choose(SHAPE_A_EFFECTS);
  const effect2 = choose(SHAPE_A_EFFECTS.filter(e => e !== effect1));
  const expert = choose(SHAPE_A_EXPERTS);
  const termPick = choose(SHAPE_A_TERMS);
  const otherTerms = shuf(SHAPE_A_TERMS.filter(t => t !== termPick)).slice(0, 3);

  const subjCap = cap(subject);
  const text = `${subjCap}, once ${oldState}, has undergone a notable change over the past ${timeframe}. ${event} As a result, ${effect1}. In turn, ${effect2}. Some ${expert} call this a "${termPick.term}" — ${termPick.def}.`;

  const questions = [
    {
      q: "The passage's central idea is that",
      correct: `${subjCap} has changed significantly, producing effects such as ${effect1} and ${effect2}.`,
      wrongs: [
        `${subjCap} has remained completely unchanged over the past ${timeframe}.`,
        `${subjCap} is no longer discussed or used by anyone.`,
        `${cap(expert)} unanimously reject the value of ${subject}.`,
      ],
      e: `The passage traces a change from "${oldState}" through a triggering event to two downstream effects — that arc is the main idea.`,
      t: "main-idea",
    },
    {
      q: `As used in the passage, "${termPick.term}" most nearly means`,
      correct: termPick.def,
      wrongs: otherTerms.map(t => t.def),
      e: `The passage defines the term directly in its final clause: "${termPick.def}."`,
      t: "vocabulary",
    },
    {
      q: "The final sentence primarily functions to",
      correct: "name and define the pattern the passage has just described",
      wrongs: [
        "introduce a completely new, unrelated topic",
        "contradict the claim made earlier in the passage",
        "provide a statistic that had not yet been mentioned",
      ],
      e: `The last sentence labels the chain of events with a term ("${termPick.term}") and immediately defines it.`,
      t: "purpose",
    },
    {
      q: `The passage most strongly suggests that ${subject}`,
      correct: "is now viewed very differently than it once was",
      wrongs: [
        "is at serious risk of disappearing entirely",
        "has changed less than most observers expected",
        "remains almost entirely unknown to the public",
      ],
      e: `Since the passage opens with "once ${oldState}" and then describes a real shift, it implies the current view differs sharply from the old one.`,
      t: "inference",
    },
  ];
  return { text, questions };
}

// ---- Shape B: narrative vignette (mood/tone driven) ----

const SHAPE_B_EMOTIONS = {
  nervous: {
    tone: "nervous but determined",
    inference: "is anxious but chooses to move forward anyway",
    openers: [
      { s: n => `${n} had rehearsed the presentation twice at home, and still felt unready.`, fact: "had rehearsed the presentation twice at home" },
      { s: n => `${n} kept checking the door, half hoping no one else would arrive.`, fact: "kept checking the door" },
      { s: n => `${n} smoothed the same wrinkle out of a jacket for the third time.`, fact: "smoothed a wrinkle out of a jacket three times" },
      { s: n => `${n} read over the notes one more time, though the words had stopped making sense.`, fact: "read over the notes one more time" },
      { s: n => `${n} stood just outside the room, listening to the voices inside.`, fact: "stood just outside the room listening" },
    ],
    middles: [
      "The room felt smaller than it had in rehearsal.",
      "Every small sound seemed louder than it should have been.",
      "There was still time to back out, technically.",
      "A part of the plan had already gone differently than expected.",
      "The clock on the wall seemed to move faster than usual.",
    ],
    closings: [
      { s: n => `Then, taking a breath, ${n} stepped forward anyway.`, fact: "stepped forward after taking a breath" },
      { s: n => `In the end, ${n} decided that showing up mattered more than being ready.`, fact: "decided that showing up mattered more than being ready" },
      { s: n => `${n} remembered that everyone in that room had once been new, too.`, fact: "remembered that everyone in the room had once been new" },
      { s: n => `A small note in ${n}'s own handwriting read simply, "begin."`, fact: "had written a note to themself that read \"begin\"" },
      { s: n => `${n} realized, a little late, that waiting wouldn't make it easier.`, fact: "realized that waiting would not make it easier" },
    ],
  },
  resigned: {
    tone: "quiet and resigned",
    inference: "has accepted something they would rather not have to",
    openers: [
      { s: n => `${n} set down the phone and looked at the ceiling for a long time.`, fact: "set down the phone and looked at the ceiling" },
      { s: n => `${n} had heard the same explanation before, almost word for word.`, fact: "had heard the same explanation before" },
      { s: n => `${n} folded the letter back along its original crease.`, fact: "folded the letter back along its crease" },
      { s: n => `${n} didn't argue this time, only nodded.`, fact: "didn't argue and only nodded" },
      { s: n => `${n} had already guessed the answer before it was said aloud.`, fact: "had already guessed the answer beforehand" },
    ],
    middles: [
      "Nothing about the news was truly surprising.",
      "It was the kind of moment that had happened before and would happen again.",
      "There was no use pretending otherwise.",
      "The familiar disappointment settled in quickly, without drama.",
      "Some things, it seemed, simply repeated themselves.",
    ],
    closings: [
      { s: n => `${n} would deal with it tomorrow, the way they always did.`, fact: "planned to deal with it tomorrow, as usual" },
      { s: n => `${n} put the kettle on and said nothing more about it.`, fact: "put the kettle on and said nothing more" },
      { s: n => `${n} had learned not to expect anything different.`, fact: "had learned not to expect anything different" },
      { s: n => `${n} closed the door quietly on the way out.`, fact: "closed the door quietly" },
      { s: n => `${n} decided, not for the first time, to let it go.`, fact: "decided to let it go, not for the first time" },
    ],
  },
  hopeful: {
    tone: "quietly hopeful",
    inference: "is cautiously optimistic about what comes next",
    openers: [
      { s: n => `${n} refreshed the page once more, though nothing had changed since the last time.`, fact: "kept refreshing the page" },
      { s: n => `${n} had already picked out what to wear for the interview, just in case.`, fact: "had picked out an outfit for the interview in advance" },
      { s: n => `${n} kept the good news to themself a little longer, savoring it.`, fact: "kept the good news to themself for a while" },
      { s: n => `${n} allowed themself, for the first time in weeks, to imagine it working out.`, fact: "allowed themself to imagine it working out" },
      { s: n => `${n} circled the date on the calendar twice.`, fact: "circled the date on the calendar twice" },
    ],
    middles: [
      "It felt reckless to hope, and they did it anyway.",
      "Small signs, taken together, seemed to point somewhere good.",
      "For once, the odds seemed to be shifting in their favor.",
      "They let themself picture the outcome they wanted, just briefly.",
      "There was a lightness in the room that hadn't been there before.",
    ],
    closings: [
      { s: n => `${n} allowed themself a small smile before catching it.`, fact: "allowed themself a small smile" },
      { s: n => `Whatever happened next, ${n} felt ready for it.`, fact: "felt ready for whatever happened next" },
      { s: n => `${n} texted a friend just to say things were looking up.`, fact: "texted a friend that things were looking up" },
      { s: n => `${n} let themself believe, just for the evening, that it would work out.`, fact: "let themself believe it would work out, at least for the evening" },
      { s: n => `${n} kept the window open, letting the evening in.`, fact: "kept the window open" },
    ],
  },
  proud: {
    tone: "quietly proud",
    inference: "feels genuine satisfaction in what they accomplished",
    openers: [
      { s: n => `${n} stepped back to look at the finished piece from across the room.`, fact: "stepped back to look at the finished piece" },
      { s: n => `${n} read the acceptance email twice before telling anyone.`, fact: "read the acceptance email twice" },
      { s: n => `${n} had worked on the project long after everyone else had gone home.`, fact: "worked on the project after everyone else had left" },
      { s: n => `${n} noticed, almost with surprise, how far the work had come.`, fact: "noticed how far the work had come" },
      { s: n => `${n} kept the finished draft open on the screen a little longer than necessary.`, fact: "kept the finished draft open longer than necessary" },
    ],
    middles: [
      "It had taken longer than expected, and it showed.",
      "No one had asked them to go this far, but they had anyway.",
      "The early drafts had been nothing like this.",
      "They thought, briefly, of every version that hadn't worked.",
      "It was the kind of satisfaction that didn't need an audience.",
    ],
    closings: [
      { s: n => `${n} allowed themself, quietly, to be a little proud.`, fact: "allowed themself to feel a little proud" },
      { s: n => `${n} saved a copy for themself before sending the rest along.`, fact: "saved a copy for themself before sending it along" },
      { s: n => `${n} didn't need anyone to say it was good; they already knew.`, fact: "already knew the work was good without being told" },
      { s: n => `${n} finally let themself sit down, the work finished.`, fact: "finally sat down once the work was finished" },
      { s: n => `${n} smiled at the screen, then closed the laptop for the night.`, fact: "smiled at the screen and closed the laptop" },
    ],
  },
  curious: {
    tone: "quietly curious",
    inference: "is drawn to investigate something they don't yet understand",
    openers: [
      { s: n => `${n} turned the strange object over in their hands, unsure what it was for.`, fact: "turned the object over in their hands" },
      { s: n => `${n} paused mid-step, noticing something they hadn't before.`, fact: "paused mid-step after noticing something" },
      { s: n => `${n} opened the old box out of habit, expecting nothing new.`, fact: "opened the old box out of habit" },
      { s: n => `${n} reread the strange line at the bottom of the page a second time.`, fact: "reread a strange line a second time" },
      { s: n => `${n} followed the sound down the hallway, unable to place it.`, fact: "followed an unfamiliar sound down the hallway" },
    ],
    middles: [
      "None of the usual explanations quite fit.",
      "The more they looked, the less obvious the answer seemed.",
      "It was a small thing, but it refused to leave their mind.",
      "They had walked past it a hundred times without noticing.",
      "Something about it didn't add up, and that was exactly the appeal.",
    ],
    closings: [
      { s: n => `${n} decided they wouldn't be able to let it go until they understood it.`, fact: "decided to keep investigating until they understood it" },
      { s: n => `${n} made a note to look into it further the next day.`, fact: "made a note to look into it the next day" },
      { s: n => `${n} smiled; a good question was its own kind of reward.`, fact: "smiled, treating the question itself as a reward" },
      { s: n => `${n} set it aside, already planning how they'd find the answer.`, fact: "set it aside while planning how to find the answer" },
      { s: n => `${n} realized they'd rather not know the answer immediately — the puzzle was too enjoyable.`, fact: "preferred not to know the answer immediately" },
    ],
  },
  relieved: {
    tone: "relieved",
    inference: "feels a weight lift after a period of worry",
    openers: [
      { s: n => `${n} read the results twice to make sure they hadn't misunderstood.`, fact: "read the results twice to be sure" },
      { s: n => `${n} let out a breath they hadn't realized they were holding.`, fact: "let out a breath they had been holding" },
      { s: n => `${n} sat down heavily, the tension finally leaving their shoulders.`, fact: "sat down as the tension left their shoulders" },
      { s: n => `${n} called a family member before doing anything else.`, fact: "called a family member right away" },
      { s: n => `${n} looked at the clock and realized the worst had passed.`, fact: "looked at the clock and realized the worst had passed" },
    ],
    middles: [
      "The days leading up to this had felt endless.",
      "They had prepared for the worse outcome without quite admitting it.",
      "It was strange how quickly the worry drained away.",
      "For the first time in days, their mind went quiet.",
      "The waiting, it turned out, had been the hardest part.",
    ],
    closings: [
      { s: n => `${n} finally allowed themself to laugh, a little too loudly.`, fact: "laughed, a little too loudly, once it was over" },
      { s: n => `${n} sent one short message: "It's okay. We're okay."`, fact: "sent a short message saying everything was okay" },
      { s: n => `${n} slept better that night than they had in a week.`, fact: "slept better that night than they had in a week" },
      { s: n => `${n} thanked everyone who had checked in, more than once.`, fact: "thanked everyone who had checked in" },
      { s: n => `${n} let themself stop bracing for bad news, at least for now.`, fact: "stopped bracing for bad news, at least for now" },
    ],
  },
  wistful: {
    tone: "wistful and nostalgic",
    inference: "feels a gentle sense of loss for something now changed",
    openers: [
      { s: n => `${n} found the old photograph tucked inside a book they hadn't opened in years.`, fact: "found an old photograph inside a book" },
      { s: n => `${n} passed the old building and, out of habit, slowed down.`, fact: "slowed down while passing the old building" },
      { s: n => `${n} recognized the song halfway through, before they could place why.`, fact: "recognized a song before placing why" },
      { s: n => `${n} kept the ticket stub long after the event was over.`, fact: "kept the ticket stub after the event ended" },
      { s: n => `${n} noticed the street had changed in ways they couldn't quite name.`, fact: "noticed the street had changed in ways they couldn't name" },
    ],
    middles: [
      "It wasn't sadness exactly, just the weight of time passing.",
      "Some things stayed exactly the same in memory, even as everything else moved on.",
      "They hadn't expected the feeling to still be there, all these years later.",
      "The details came back faster than they expected.",
      "It was strange how a small thing could hold so much.",
    ],
    closings: [
      { s: n => `${n} kept the photograph out a little longer before putting it away.`, fact: "kept the photograph out a little longer" },
      { s: n => `${n} smiled, in the quiet way people smile at things they've lost.`, fact: "smiled quietly at something they'd lost" },
      { s: n => `${n} decided, after a moment, that some things were worth remembering exactly as they were.`, fact: "decided some things were worth remembering as they were" },
      { s: n => `${n} closed the book gently and set it back on the shelf.`, fact: "closed the book gently and set it back on the shelf" },
      { s: n => `${n} let the memory sit for a while before moving on.`, fact: "let the memory sit for a while before moving on" },
    ],
  },
  embarrassed: {
    tone: "sheepish and self-conscious",
    inference: "feels embarrassed but is able to laugh at the situation",
    openers: [
      { s: n => `${n} realized, a beat too late, that everyone had heard what they'd said.`, fact: "realized everyone had heard what they said" },
      { s: n => `${n} felt their face go warm the moment they noticed the mistake.`, fact: "felt their face go warm after noticing the mistake" },
      { s: n => `${n} tried to quietly fix the error before anyone else noticed.`, fact: "tried to quietly fix the error" },
      { s: n => `${n} laughed it off, though their ears were still red.`, fact: "laughed it off while their ears were still red" },
      { s: n => `${n} replayed the moment in their head, wincing slightly.`, fact: "replayed the moment in their head, wincing" },
    ],
    middles: [
      "It was a small mistake, but it felt enormous in the moment.",
      "No one else seemed to think much of it, which somehow made it worse.",
      "They wished, briefly, for the floor to open up.",
      "It was the kind of thing they'd laugh about later — later, not yet.",
      "A few seconds passed before anyone said anything at all.",
    ],
    closings: [
      { s: n => `${n} decided the best response was to laugh along with everyone else.`, fact: "decided to laugh along with everyone else" },
      { s: n => `${n} shrugged it off, telling themself it would be forgotten by tomorrow.`, fact: "told themself it would be forgotten by tomorrow" },
      { s: n => `${n} found, to their surprise, that the moment passed quickly.`, fact: "found that the moment passed quickly" },
      { s: n => `${n} made a small joke at their own expense, and the tension broke.`, fact: "made a joke at their own expense" },
      { s: n => `${n} decided it wasn't worth dwelling on, and moved on.`, fact: "decided not to dwell on it" },
    ],
  },
};

function genShapeB() {
  const emotionKeys = Object.keys(SHAPE_B_EMOTIONS);
  const emotionKey = choose(emotionKeys);
  const data = SHAPE_B_EMOTIONS[emotionKey];
  const name = choose(NAMES);
  const openerIdx = ri(0, data.openers.length - 1);
  const opener = data.openers[openerIdx];
  const middle = choose(data.middles);
  const closing = choose(data.closings);

  const text = `${opener.s(name)} ${middle} ${closing.s(name)}`;

  const otherEmotionKeys = shuf(emotionKeys.filter(k => k !== emotionKey)).slice(0, 3);
  const otherOpeners = shuf(data.openers.filter((_, i) => i !== openerIdx)).slice(0, 3);

  const questions = [
    {
      q: "The tone of the passage is best described as",
      correct: data.tone,
      wrongs: otherEmotionKeys.map(k => SHAPE_B_EMOTIONS[k].tone),
      e: `The details in the passage — from the opening image to the closing action — consistently convey a ${data.tone} mood.`,
      t: "tone",
    },
    {
      q: `The passage most strongly suggests that ${name}`,
      correct: data.inference,
      wrongs: otherEmotionKeys.map(k => SHAPE_B_EMOTIONS[k].inference),
      e: `The passage's details support the idea that ${name} ${data.inference} — nothing in the text supports the other options.`,
      t: "inference",
    },
    {
      q: `According to the passage, ${name}`,
      correct: opener.fact,
      wrongs: otherOpeners.length >= 3 ? otherOpeners.map(o => o.fact) : otherOpeners.map(o => o.fact).concat(shuf(data.closings.filter(c => c !== closing)).slice(0, 3 - otherOpeners.length).map(c => c.fact)),
      e: `The passage states directly that ${name} ${opener.fact}.`,
      t: "detail",
    },
  ];
  return { text, questions };
}

// ---- Shape C: origin / definition (informational) ----

const SHAPE_C_ITEMS = [
  "the word \"quarantine\"", "the custom of shaking hands", "the modern umbrella", "the word \"salary\"",
  "the tradition of exchanging wedding rings", "the game of chess", "the word \"trivia\"", "the custom of tipping at restaurants",
  "the necktie", "the word \"clue\"", "the tradition of birthday candles", "the word \"sabotage\"",
  "daylight saving time", "the modern calendar", "the word \"disaster\"", "the tradition of the wedding toast",
  "the postage stamp", "the word \"nightmare\"", "the custom of applauding", "the word \"companion\"",
  "the tradition of New Year's resolutions", "the modern fork", "the word \"muscle\"", "the custom of saying \"bless you\"",
  "the tradition of graduation gowns", "the doorbell", "the word \"paper\"", "the midnight New Year countdown",
  "the word \"deadline\"", "the practice of writing a return address",
];
const SHAPE_C_ERAS = [
  "the fourteenth century", "ancient Rome", "early medieval Europe", "seventeenth-century England",
  "the early days of the telegraph", "the nineteenth century", "the years following the Industrial Revolution",
  "classical Greece", "the early twentieth century", "the age of sailing ships", "the court of a medieval king",
  "the earliest days of the postal service", "the years before written contracts were common", "the period just after a major war",
  "the first decades of the printing press",
];
const SHAPE_C_REASONS = [
  { s: "it solved a very practical problem of the time", fact: "it solved a practical problem" },
  { s: "officials needed a quick way to signal trust between strangers", fact: "officials needed a quick way to signal trust" },
  { s: "no better alternative yet existed", fact: "no better alternative existed yet" },
  { s: "it began as a private habit among a small group", fact: "it began as a private habit among a small group" },
  { s: "it was borrowed from an entirely different custom", fact: "it was borrowed from a different custom" },
  { s: "it started as a joke that outlived its origin", fact: "it started as a joke" },
  { s: "record-keepers needed a reliable shorthand", fact: "record-keepers needed a shorthand" },
  { s: "it was originally meant as a safety measure", fact: "it was originally a safety measure" },
  { s: "merchants needed a signal that strangers would understand", fact: "merchants needed a signal strangers would understand" },
  { s: "it began as a religious or ceremonial custom", fact: "it began as a religious custom" },
  { s: "sailors needed a reliable way to communicate across distance", fact: "sailors needed a way to communicate across distance" },
  { s: "it was first used to prevent a specific kind of fraud", fact: "it was used to prevent a kind of fraud" },
  { s: "it began as an accident that people found useful", fact: "it began as a useful accident" },
  { s: "nobles used it as a way to display status", fact: "nobles used it to display status" },
  { s: "it started out as a superstition", fact: "it started as a superstition" },
];
const SHAPE_C_VOCAB = [
  { word: "obscure", def: "unclear or hard to make out", wrongs: ["extremely popular", "financially valuable", "legally required"] },
  { word: "apparent", def: "clearly seen or understood", wrongs: ["completely hidden", "financially costly", "artificially created"] },
  { word: "residual", def: "remaining after most of something has gone", wrongs: ["entirely new", "officially banned", "widely advertised"] },
  { word: "elusive", def: "difficult to grasp or pin down", wrongs: ["easily found", "publicly documented", "financially rewarding"] },
  { word: "enduring", def: "lasting for a long time", wrongs: ["brief and temporary", "secretly maintained", "officially disputed"] },
  { word: "arbitrary", def: "based on random choice rather than reason", wrongs: ["carefully calculated", "legally mandated", "widely tested"] },
  { word: "vestigial", def: "a remnant of something that no longer serves its original purpose", wrongs: ["brand new", "highly functional", "officially certified"] },
  { word: "tenuous", def: "weak or barely holding together", wrongs: ["extremely strong", "publicly celebrated", "financially secure"] },
  { word: "incidental", def: "happening as a minor accompaniment to something else", wrongs: ["deliberately planned", "the main purpose", "strictly forbidden"] },
  { word: "nebulous", def: "vague or unclear in form", wrongs: ["precisely defined", "widely photographed", "legally binding"] },
];
const SHAPE_C_DEVELOPMENT_TEMPLATES = [
  n => `Over time, the original motive grew ${n} even as the custom itself spread.`,
  n => `The reasoning behind it slowly became ${n}, though the habit remained.`,
  n => `Few who kept it up could explain why; the original purpose had turned ${n}.`,
];
const SHAPE_C_REVEALS = [
  "What survives today, in other words, is the habit — not the reason that first produced it.",
  "Few people who follow the custom today could explain where it began.",
  "The practical need has vanished; the custom, oddly, has not.",
  "The habit outlived the very problem it was designed to solve.",
  "What began as a solution to a specific problem has become simply a tradition.",
];

function genShapeC() {
  const item = choose(SHAPE_C_ITEMS);
  const era = choose(SHAPE_C_ERAS);
  const reasonIdx = ri(0, SHAPE_C_REASONS.length - 1);
  const reason = SHAPE_C_REASONS[reasonIdx];
  const vocab = choose(SHAPE_C_VOCAB);
  const devTemplate = choose(SHAPE_C_DEVELOPMENT_TEMPLATES);
  const reveal = choose(SHAPE_C_REVEALS);

  const itemCap = cap(item);
  const s1 = `${itemCap} began, most historians agree, in ${era} — ${reason.s}.`;
  const s2 = devTemplate(vocab.word);
  const s3 = reveal;
  const text = `${s1} ${s2} ${s3}`;

  const otherReasons = shuf(SHAPE_C_REASONS.filter((_, i) => i !== reasonIdx)).slice(0, 3);

  const questions = [
    {
      q: "The passage's main point is that",
      correct: "the original reason behind many long-running customs is often forgotten even as the custom itself persists",
      wrongs: [
        "most customs disappear soon after they begin",
        "historians agree on precisely why every tradition started",
        `${itemCap} is a completely modern invention`,
      ],
      e: `The final two sentences make this point directly: the practical reason faded while the habit continued.`,
      t: "main-idea",
    },
    {
      q: `As used in the passage, "${vocab.word}" most nearly means`,
      correct: vocab.def,
      wrongs: vocab.wrongs,
      e: `In context, "${vocab.word}" describes how the original motive changed over time — that's "${vocab.def}."`,
      t: "vocabulary",
    },
    {
      q: `According to the passage, ${item} began because`,
      correct: reason.fact,
      wrongs: otherReasons.map(r => r.fact),
      e: `The passage states directly that ${reason.s}.`,
      t: "detail",
    },
  ];
  return { text, questions };
}

const READING_SHAPES = [genShapeA, genShapeA, genShapeB, genShapeB, genShapeC];

// ── Build ───────────────────────────────────────────────────

// Difficulty tag per template index in each generator array.
// Keeps this file the single source of truth for template difficulty.
const TEMPLATE_DIFFICULTY = {
  linear_equations: ["easy", "medium", "medium", "medium", "medium", "medium", "easy", "hard"],
  geometry:         ["easy", "easy", "easy", "medium", "easy", "easy", "easy", "easy", "medium", "easy", "easy", "medium", "medium"],
  percentages:      ["easy", "medium", "medium", "medium", "medium", "medium", "hard"],
  functions:        ["easy", "easy", "medium", "hard", "medium"],
  quadratics:       ["medium", "hard", "hard", "easy"],
  systems:          ["hard", "medium"],
  probability:      ["easy", "medium", "medium", "easy"],
  exponents:        ["easy", "easy", "easy", "medium", "easy"],
  statistics:       ["medium", "easy", "easy", "easy"],
  algebra:          ["easy", "medium", "medium", "hard"],
  ratios:           ["medium", "hard", "easy"],
  arithmetic:       ["medium", "easy", "easy", "easy"],
  numbers:          ["medium", "easy", "easy"],
  grammar:          ["medium", "medium", "easy", "easy", "easy", "hard", "medium", "medium"],
  punctuation:      ["easy", "medium", "medium", "medium", "easy"],
  word_choice:      ["medium", "medium", "hard"],
  structure:        ["hard", "medium", "hard", "medium"],
  style:            ["medium", "easy", "medium"],
};

// Wrap each generator so it stamps a _difficulty on every question it produces.
for (const key of Object.keys(TEMPLATE_DIFFICULTY)) {
  const gens = G[key];
  const diffs = TEMPLATE_DIFFICULTY[key];
  if (!gens) continue;
  for (let i = 0; i < gens.length; i++) {
    const orig = gens[i];
    const d = diffs[i] || "medium";
    gens[i] = () => { const q = orig(); if (q) q._difficulty = d; return q; };
  }
}

const TARGETS = {
  math: {
    "linear-equations": 950,
    "geometry": 850,
    "percentages": 700,
    "functions": 600,
    "quadratics": 550,
    "systems": 500,
    "probability": 450,
    "exponents": 600,
    "statistics": 600,
    "algebra": 600,
    "ratios": 500,
    "arithmetic": 600,
    "numbers": 350,
  },
  writing: {
    "grammar": 6250,
    "punctuation": 5000,
    "word-choice": 5000,
    "structure": 5000,
    "style": 3750,
  },
  reading: {
    "main-idea": 5000,
    "vocabulary": 5000,
    "inference": 5000,
    "detail": 3750,
    "purpose": 3750,
    "tone": 2500,
  },
};

const output = { reading: {}, writing: {}, math: {} };

function generateForTopic(section, topic, target, generators) {
  const bucket = [];
  const seen = new Set();
  let attempts = 0;
  const maxAttempts = target * 40;
  while (bucket.length < target && attempts < maxAttempts) {
    attempts++;
    const gen = generators[Math.floor(rand() * generators.length)];
    let q;
    try { q = gen(); } catch (e) { continue; }
    if (!q) continue;
    const fp = fingerprint(q);
    if (seen.has(fp)) continue;
    seen.add(fp);
    bucket.push(q);
  }
  return bucket;
}

const mathGenMap = {
  "linear-equations": G.linear_equations,
  "geometry": G.geometry,
  "percentages": G.percentages,
  "functions": G.functions,
  "quadratics": G.quadratics,
  "systems": G.systems,
  "probability": G.probability,
  "exponents": G.exponents,
  "statistics": G.statistics,
  "algebra": G.algebra,
  "ratios": G.ratios,
  "arithmetic": G.arithmetic,
  "numbers": G.numbers,
};

const writingGenMap = {
  "grammar": G.grammar,
  "punctuation": G.punctuation,
  "word-choice": G.word_choice,
  "structure": G.structure,
  "style": G.style,
};

for (const [topic, target] of Object.entries(TARGETS.math)) {
  output.math[topic] = generateForTopic("math", topic, target, mathGenMap[topic]);
}
for (const [topic, target] of Object.entries(TARGETS.writing)) {
  output.writing[topic] = generateForTopic("writing", topic, target, writingGenMap[topic]);
}

// Reading: emit hand-written passage questions first, then fill remaining
// topic targets with procedurally generated passages (same fingerprint-dedup
// approach as math/writing above).
const READING_TOPIC_DIFFICULTY = {
  "main-idea": "medium", "vocabulary": "medium", "inference": "hard",
  "purpose": "hard", "detail": "easy", "tone": "medium",
};
for (const topic of Object.keys(TARGETS.reading)) output.reading[topic] = [];

for (const passage of READING_PASSAGES) {
  for (const qq of passage.questions) {
    const q = {
      passage: passage.text, question: qq.q, options: qq.options, correct: qq.correct,
      explanation: qq.e, _topic: qq.t,
      _difficulty: qq.d || READING_TOPIC_DIFFICULTY[qq.t] || "medium",
    };
    if (!output.reading[qq.t]) output.reading[qq.t] = [];
    output.reading[qq.t].push(q);
  }
}

const readingSeenPassages = new Set();
const readingSeenQuestions = new Set();
function readingTargetsMet() {
  return Object.entries(TARGETS.reading).every(([topic, target]) => (output.reading[topic] || []).length >= target);
}
let readingAttempts = 0;
const maxReadingAttempts = Object.values(TARGETS.reading).reduce((a, b) => a + b, 0) * 30;
while (!readingTargetsMet() && readingAttempts < maxReadingAttempts) {
  readingAttempts++;
  const shapeFn = choose(READING_SHAPES);
  let passage;
  try { passage = shapeFn(); } catch (e) { continue; }
  if (!passage || readingSeenPassages.has(passage.text)) continue;
  readingSeenPassages.add(passage.text);
  for (const qq of passage.questions) {
    const topic = qq.t;
    if (!TARGETS.reading[topic]) continue;
    if ((output.reading[topic] || []).length >= TARGETS.reading[topic]) continue;
    const q = {
      passage: passage.text, question: qq.q,
      options: shuf([String(qq.correct), ...qq.wrongs.map(String)]),
      explanation: qq.e, _topic: topic,
      _difficulty: READING_TOPIC_DIFFICULTY[topic] || "medium",
    };
    q.correct = q.options.indexOf(String(qq.correct));
    const qfp = topic + "|" + qq.q + "|" + passage.text;
    if (readingSeenQuestions.has(qfp)) continue;
    readingSeenQuestions.add(qfp);
    output.reading[topic].push(q);
  }
}

// Report
let total = 0;
for (const section of Object.keys(output)) {
  console.log("\n[" + section.toUpperCase() + "]");
  for (const [topic, arr] of Object.entries(output[section])) {
    total += arr.length;
    console.log(`  ${topic.padEnd(20)}  ${arr.length}`);
  }
}
console.log("\nGENERATED TOTAL: " + total);

// ── Write per-section data files ────────────────────────────
//
// Output (all compact JSON, fetched lazily by the browser):
//   data/reading.json, data/writing.json, data/math.json
//     { format, section, count, passages: [text...], strings: [text...],
//       questions: [{ id, t, d?, p?, q, o, c, e, tip? }] }
//     t = topic, d = difficulty, p = index into passages, c = correct index,
//     q / e = index into strings for the question / explanation,
//     o = four indexes into strings for the options.
//   Passages and strings are de-duplicated tables: generated questions reuse a
//   small set of stems, explanations and options, which halves the raw size.
//   data/legacy/<section>.json   (frozen, written once; see LEGACY_COUNTS)
//   data/legacy/renames.json     ({ oldId: newId }, cumulative; see RENAMES below)
//   sw.js                        (DATA_VERSION line rewritten to a hash of the data)
//
// Order inside each section is exactly what the old bank.js merge produced:
// the hand-written questions.js entries first, then the generated questions
// topic by topic. Old index-based IDs ("math-1234") map onto that order.

const crypto = require("crypto");
const vm = require("vm");

const DATA_FORMAT = 1;
const DATA_DIR = path.join(__dirname, "data");
const LEGACY_DIR = path.join(DATA_DIR, "legacy");
const ID_PREFIX = { reading: "r", writing: "w", math: "m" };

// Section sizes of the last index-ID build (bank.js of 2026-09-17 + questions.js).
// The legacy map turns those old positional IDs into stable IDs, so it is only
// valid for that exact order: it is written once and never regenerated.
const LEGACY_COUNTS = { reading: 25029, writing: 25034, math: 7925 };

function loadHandWritten() {
  const ctx = {};
  vm.createContext(ctx);
  const src = fs.readFileSync(path.join(__dirname, "questions.js"), "utf8");
  vm.runInContext(src + "\n;this.QUESTIONS = QUESTIONS; this.QUESTION_TOPICS = QUESTION_TOPICS;", ctx);
  return { questions: ctx.QUESTIONS, topics: ctx.QUESTION_TOPICS };
}

const KNOWN_FIELDS = new Set(["passage", "question", "options", "correct", "explanation", "_topic", "_difficulty", "tip"]);

const FLOAT_NOISE = /\d\.\d{7,}/;

function validateQuestion(q, where) {
  for (const k of Object.keys(q)) {
    if (!KNOWN_FIELDS.has(k)) throw new Error(where + ": unknown field '" + k + "' (would be dropped)");
  }
  const o = q.options;
  const ok = Array.isArray(o) && o.length === 4 && new Set(o).size === 4 &&
    o.every(x => typeof x === "string" && x.trim() !== "") &&
    Number.isInteger(q.correct) && q.correct >= 0 && q.correct <= 3 &&
    typeof q.question === "string" && q.question.trim() !== "" &&
    typeof q.explanation === "string" && q.explanation.trim() !== "";
  if (!ok) throw new Error(where + ": invalid question " + JSON.stringify(q).slice(0, 200));
  // Floating-point noise such as "44.800000000000004" must be fixed in the generator (see dec()).
  const noisy = [q.question, q.explanation, q.passage || "", ...o].find(t => FLOAT_NOISE.test(t));
  if (noisy) throw new Error(where + ": floating-point artifact in " + JSON.stringify(noisy).slice(0, 160));
}

// Stable ID: section letter + 10 hex chars of a SHA-1 over the question's content.
// The full ordered option list is included because thousands of generated
// questions share the same stem and answer and differ only in their distractors.
function questionId(section, q) {
  const key = [section, q._topic || "", q.passage || "", q.question, q.options.join("\u0002"), q.correct].join("\u0001");
  return ID_PREFIX[section] + crypto.createHash("sha1").update(key).digest("hex").slice(0, 10);
}

// ── Renames: keep saved progress attached to questions whose text was fixed ──
// IDs hash the content, so fixing a question (e.g. "44.800000000000004" -> "44.8")
// gives it a new ID. Before a section file is overwritten, the previous build is
// compared position by position (generation is seeded, so positions line up).
// Where the old and new question at a position are the same question apart from
// the fix (same topic and passage, same stem and keyed answer once number noise
// is rounded away), oldId -> newId is added to data/legacy/renames.json. The
// browser applies it to saved weak spots and seen lists. The file is cumulative
// (chains are collapsed) and sorted, so rebuilding without changes leaves it
// byte-identical.
const RENAMES_FILE = path.join(LEGACY_DIR, "renames.json");

function loadRenames() {
  try {
    const raw = JSON.parse(fs.readFileSync(RENAMES_FILE, "utf8"));
    return raw && raw.ids && typeof raw.ids === "object" ? raw.ids : {};
  } catch (_) { return {}; }
}

function addRename(renames, from, to) {
  for (const k of Object.keys(renames)) if (renames[k] === from) renames[k] = to;
  renames[from] = to;
  for (const k of Object.keys(renames)) if (renames[k] === k) delete renames[k];
}

function denoise(text) {
  return String(text).replace(/\d+\.\d{7,}/g, m => String(Math.round(parseFloat(m) * 1e6) / 1e6));
}

function sameQuestionApartFromFix(a, b) {
  return a.topic === b.topic && (a.passage || "") === (b.passage || "") &&
    denoise(a.question) === denoise(b.question) &&
    denoise(a.options[a.correct]) === denoise(b.options[b.correct]);
}

// Previous build of a section, expanded to { id, topic, passage, question, options, correct }.
function loadPreviousSection(section) {
  let raw;
  try { raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, section + ".json"), "utf8")); } catch (_) { return null; }
  if (!raw || !Array.isArray(raw.questions)) return null;
  return raw.questions.map(r => ({
    id: r.id, topic: r.t || null, passage: r.p !== undefined ? raw.passages[r.p] : undefined,
    question: raw.strings[r.q], options: r.o.map(i => raw.strings[i]), correct: r.c,
  }));
}

const handWritten = loadHandWritten();
fs.mkdirSync(LEGACY_DIR, { recursive: true });
const renames = loadRenames();

const dataHash = crypto.createHash("sha1");
let grandTotal = 0;
console.log("\n[DATA FILES]");

for (const section of Object.keys(output)) {
  const hw = (handWritten.questions[section] || []).map((q, i) => {
    const topic = (handWritten.topics[section] || [])[i];
    return topic ? { ...q, _topic: topic } : { ...q };
  });
  const generated = [];
  for (const [topic, arr] of Object.entries(output[section])) {
    for (const q of arr) generated.push({ ...q, _topic: q._topic || topic });
  }
  const merged = hw.concat(generated);

  const passages = [];
  const passageIndex = new Map();
  const strings = [];
  const stringIndex = new Map();
  const intern = (text) => {
    if (!stringIndex.has(text)) { stringIndex.set(text, strings.length); strings.push(text); }
    return stringIndex.get(text);
  };
  const seenIds = new Map();
  const rows = merged.map((q, i) => {
    validateQuestion(q, section + "[" + i + "]");
    const id = questionId(section, q);
    if (seenIds.has(id)) {
      throw new Error("ID collision in " + section + ": " + id + " at positions " + seenIds.get(id) + " and " + i);
    }
    seenIds.set(id, i);
    const row = { id };
    if (q._topic) row.t = q._topic;
    if (q._difficulty) row.d = q._difficulty;
    if (q.passage) {
      if (!passageIndex.has(q.passage)) { passageIndex.set(q.passage, passages.length); passages.push(q.passage); }
      row.p = passageIndex.get(q.passage);
    }
    row.q = intern(q.question);
    row.o = q.options.map(intern);
    row.c = q.correct;
    row.e = intern(q.explanation);
    if (q.tip) row.tip = q.tip;
    return row;
  });

  // Compare with the previous build before overwriting it (see RENAMES above).
  const previous = loadPreviousSection(section);
  if (previous && previous.length === rows.length) {
    let renamed = 0, changed = 0;
    previous.forEach((old, i) => {
      if (old.id === rows[i].id) return;
      changed++;
      const q = merged[i];
      if (sameQuestionApartFromFix(old, { topic: q._topic || null, passage: q.passage, question: q.question, options: q.options, correct: q.correct })) {
        addRename(renames, old.id, rows[i].id);
        renamed++;
      } else if (changed - renamed <= 5) {
        console.warn(`  NOTE: ${section}[${i}] changed (${old.id} -> ${rows[i].id}) and is not a pure fix; saved progress on it is dropped.`);
      }
    });
    if (changed) console.log(`  ${section}: ${changed} questions changed since the previous build, ${renamed} recorded as renames`);
  } else if (previous) {
    console.warn(`  NOTE: ${section} has ${rows.length} questions vs ${previous.length} before; positions don't line up, so no renames recorded.`);
  }

  const json = JSON.stringify({ format: DATA_FORMAT, section, count: rows.length, passages, strings, questions: rows });
  const file = path.join(DATA_DIR, section + ".json");
  fs.writeFileSync(file, json);
  dataHash.update(json);
  grandTotal += rows.length;
  const gz = require("zlib").gzipSync(json).length;
  console.log(`  ${(section + ".json").padEnd(14)} ${String(rows.length).padStart(6)} questions  ${String(passages.length).padStart(5)} passages  ${String(strings.length).padStart(6)} strings  ` +
    `${(json.length / 1048576).toFixed(2)} MB  (gzip ${(gz / 1048576).toFixed(2)} MB)`);

  // Frozen legacy map: old positional index -> stable ID.
  const legacyFile = path.join(LEGACY_DIR, section + ".json");
  if (fs.existsSync(legacyFile)) {
    dataHash.update(fs.readFileSync(legacyFile));
  } else if (rows.length === LEGACY_COUNTS[section]) {
    const legacy = JSON.stringify({ format: 1, section, ids: rows.map(r => r.id) });
    fs.writeFileSync(legacyFile, legacy);
    dataHash.update(legacy);
    console.log(`  wrote legacy/${section}.json (${rows.length} old index IDs)`);
  } else {
    console.warn(`  WARNING: legacy/${section}.json is missing and the section no longer has the legacy size ` +
      `(${rows.length} vs ${LEGACY_COUNTS[section]}); NOT regenerating it. Restore it from git.`);
  }
}
console.log("\nTOTAL (hand-written + generated): " + grandTotal);

const sortedRenames = {};
for (const k of Object.keys(renames).sort()) sortedRenames[k] = renames[k];
const renamesJson = JSON.stringify({ format: 1, ids: sortedRenames });
fs.writeFileSync(RENAMES_FILE, renamesJson);
dataHash.update(renamesJson);
console.log("legacy/renames.json: " + Object.keys(sortedRenames).length + " renamed IDs");

// Stamp the data version into the service worker so a new build makes
// installed copies fetch fresh data (new cache name) on the next visit.
const dataVersion = dataHash.digest("hex").slice(0, 12);
const swFile = path.join(__dirname, "sw.js");
if (fs.existsSync(swFile)) {
  const sw = fs.readFileSync(swFile, "utf8");
  const re = /const DATA_VERSION = "[^"]*";/;
  if (!re.test(sw)) throw new Error("sw.js has no DATA_VERSION line to update");
  fs.writeFileSync(swFile, sw.replace(re, `const DATA_VERSION = "${dataVersion}";`));
  console.log("sw.js DATA_VERSION = " + dataVersion);
} else {
  console.warn("sw.js not found; DATA_VERSION not stamped");
}
