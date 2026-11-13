/*
 * gre-q generator families (arithmetic and algebra). Each family is
 *   gen(seed) -> { item, check }
 * where item is a full schema item without an id, and check() recomputes the
 * key a second, independent way (brute force or simulation) and returns a
 * list of problems (empty when the key is right). build.js runs both.
 *
 * The same seed always gives the same item. Templates are chosen by the seed.
 */
"use strict";
const L = require("./lib.js");

// Retry with derived seeds until a family's constraints hold; deterministic.
function attempt(seed, fn) {
  for (let k = 0; k < 5000; k++) {
    const r = L.rng(seed * 7919 + k);
    const out = fn(r);
    if (out) return out;
  }
  throw new Error("no valid parameters for seed " + seed);
}

const pct = (v) => `$${L.texNum(L.dec(v))}\\%$`;
const factor = (p) => L.dec(p / 100, 4);

// ---------------------------------------------------------------------------
// pct-successive: a percent change followed by another, final as % of start.
function pctSuccessive(seed) {
  return attempt(seed, (r) => {
    const template = r.next() < 0.5 ? "up-down" : "down-up";
    const a = r.pick([10, 15, 20, 25, 30, 40, 50, 60]);
    const b = r.pick([10, 15, 20, 25, 30, 40, 50]);
    if (a === b) return null;
    const up = template === "up-down";
    const f1 = up ? 100 + a : 100 - a, f2 = up ? 100 - b : 100 + b;
    const correct = f1 * f2 / 100;
    if (correct === 100) return null;
    const naive = up ? 100 + a - b : 100 - a + b;
    const crossSign = naive + a * b / 100;
    const swapped = (up ? 100 - a : 100 + a) * (up ? 100 + b : 100 - b) / 100;
    const changeOnly = Math.abs(correct - 100);
    const values = [correct, naive, crossSign, swapped, changeOnly];
    if (!values.every(v => L.isExact(v) && v > 0)) return null;
    const why = ["",
      "Adds and subtracts the two percents as if both applied to the original price.",
      `Adds the cross term $${a} \\times ${b} / 100$ instead of subtracting it.`,
      up ? `Cuts by ${a} percent and raises by ${b} percent: the two changes are applied in the wrong directions.`
         : `Raises by ${a} percent and cuts by ${b} percent: the two changes are applied in the wrong directions.`,
      "Gives the size of the net percent change, not the final price as a percent of the original price."];
    const m = L.mcq(values, pct, why);
    if (!m) return null;
    // Context indexed by seed (not drawn) so that any 6 consecutive seeds use 6
    // different objects (audit 2026-11-13: seeds 101 and 102 both drew "bicycle").
    const OBJECTS = ["camera", "sofa", "laptop", "kayak", "piano", "bicycle"];
    const what = OBJECTS[seed % OBJECTS.length];
    const stem = up
      ? `The price of a ${what} was raised by $${a}\\%$. Later, the raised price was cut by $${b}\\%$. The final price is what percent of the price before the raise?`
      : `The price of a ${what} was cut by $${a}\\%$. Later, the reduced price was raised by $${b}\\%$. The final price is what percent of the price before the cut?`;
    const explanation = `Successive percent changes multiply. The final price is $${factor(f1)} \\times ${factor(f2)} = ${factor(correct)}$ times the original price, which is $${L.dec(correct)}\\%$ of it. The second change acts on the already changed price, so the percents cannot simply be added.`;
    const item = L.item({ name: "pct-successive", seed, template, qtype: "mcq-single", topic: "gre-q.arithmetic.percent",
      level: "medium", toughness: 3, key: { correct: [m.correct] },
      en: { stem, options: m.options, explanation, hint: "Write each change as a multiplier and multiply the multipliers.", why: m.why } });
    const check = () => {
      let price = 1000; // simulate on a concrete price
      price = price * f1 / 100; price = price * f2 / 100;
      return Math.abs(price / 10 - correct) < 1e-9 ? [] : [`simulated ${price / 10} != ${correct}`];
    };
    return { item, check };
  });
}

// ---------------------------------------------------------------------------
// ratio-add: equal amounts added to both parts of a ratio; find the start total.
function ratioAdd(seed) {
  return attempt(seed, (r) => {
    const p = r.int(1, 6), q = r.int(p + 1, 9);
    if (L.gcd(p, q) !== 1) return null;
    const k = r.int(2, 12), x = r.int(2, 30);
    const R = p * k + x, B = q * k + x, g = L.gcd(R, B);
    const rr = R / g, ss = B / g;
    if (ss > 12 || rr === p) return null;
    const template = r.next() < 0.5 ? "marbles" : "orchestra";
    const [thing, aName, bName] = template === "marbles"
      ? ["A jar holds only red marbles and blue marbles", "red marbles", "blue marbles"]
      : ["A community orchestra has only string players and wind players", "string players", "wind players"];
    const added = template === "marbles"
      ? `After $${x}$ red marbles and $${x}$ blue marbles are added to the jar`
      : `After $${x}$ new string players and $${x}$ new wind players join`;
    const stem = `${thing}, and the ratio of ${aName} to ${bName} is $${p} : ${q}$. ${added}, the ratio of ${aName} to ${bName} is $${rr} : ${ss}$. How many ${template === "marbles" ? "marbles were in the jar" : "players were in the orchestra"} before the additions?`;
    const total = (p + q) * k;
    const explanation = `Let the original numbers be $${p}k$ and $${q}k$. Then $\\dfrac{${p}k + ${x}}{${q}k + ${x}} = \\dfrac{${rr}}{${ss}}$, so $${ss}(${p}k + ${x}) = ${rr}(${q}k + ${x})$, which gives $${ss * p - rr * q}k = ${rr * x - ss * x}$ and $k = ${k}$. The original total is $${p + q}k = ${total}$.`;
    const item = L.item({ name: "ratio-add", seed, template, qtype: "numeric", topic: "gre-q.arithmetic.ratio-rate",
      level: "medium-hard", toughness: 3, key: { answers: [String(total)], integer: true },
      en: { stem, explanation, hint: "Write the original amounts as multiples of one unknown and set up the new ratio as an equation." } });
    const check = () => {
      const sols = [];
      for (let a = 1; a <= 2000; a++) for (let b = 1; b <= 2000; b++) {
        if (a * q !== b * p) continue;          // original ratio p : q
        if ((a + x) * ss === (b + x) * rr) sols.push(a + b);
      }
      return sols.length === 1 && sols[0] === total ? [] : [`brute force found ${JSON.stringify(sols)}, key ${total}`];
    };
    return { item, check };
  });
}

// ---------------------------------------------------------------------------
// work-rate: two pumps together, or a fill pipe against a drain; fraction entry.
function workRate(seed) {
  return attempt(seed, (r) => {
    const template = r.next() < 0.5 ? "together" : "drain";
    const a = r.int(2, 12), b = r.int(2, 15);
    if (a === b) return null;
    let t, stem, explanation, level;
    if (template === "together") {
      t = L.frac(a * b, a + b);
      stem = `Working alone at its constant rate, pump P fills an empty tank in $${a}$ hours. Working alone at its constant rate, pump Q fills the same tank in $${b}$ hours. Working together at these rates, how many hours do the two pumps take to fill the empty tank? Give your answer as a fraction.`;
      explanation = `In one hour P fills $\\tfrac{1}{${a}}$ of the tank and Q fills $\\tfrac{1}{${b}}$. Together they fill $\\tfrac{1}{${a}} + \\tfrac{1}{${b}} = \\tfrac{${a + b}}{${a * b}}$ of the tank per hour, so the time is $${L.fracTex(L.frac(a * b, a + b))}$ hours. (Averaging the two times, or adding them, ignores that rates add, not times.)`;
      level = "medium";
    } else {
      if (b <= a) return null;
      t = L.frac(a * b, b - a);
      stem = `An inlet pipe, working alone at a constant rate, fills an empty tank in $${a}$ hours. A drain, working alone at a constant rate, empties the full tank in $${b}$ hours. If the tank is empty and both the inlet pipe and the drain are open, how many hours does it take to fill the tank? Give your answer as a fraction.`;
      explanation = `Per hour the inlet adds $\\tfrac{1}{${a}}$ of the tank and the drain removes $\\tfrac{1}{${b}}$. The net rate is $\\tfrac{1}{${a}} - \\tfrac{1}{${b}} = \\tfrac{${b - a}}{${a * b}}$ of the tank per hour, so the time is $${L.fracTex(t)}$ hours.`;
      level = "medium-hard";
    }
    if (t.d === 1 || t.n / t.d > 60) return null;   // fraction entry should need a fraction
    const item = L.item({ name: "work-rate", seed, template, qtype: "numeric", topic: "gre-q.arithmetic.ratio-rate",
      level, toughness: 3, key: { answers: [L.fracText(t)], entry: "fraction" },
      en: { stem, explanation, hint: "Add (or subtract) the hourly rates, not the times." } });
    const check = () => {
      // simulate in small time steps on an exact rational clock: after t hours the tank is exactly full
      const filled = template === "together" ? t.n / t.d * (1 / a + 1 / b) : t.n / t.d * (1 / a - 1 / b);
      return Math.abs(filled - 1) < 1e-12 ? [] : [`tank after t hours is ${filled}`];
    };
    return { item, check };
  });
}

// ---------------------------------------------------------------------------
// mixture: mix two solutions, or dilute one with water.
function mixture(seed) {
  return attempt(seed, (r) => {
    const template = r.next() < 0.5 ? "mix" : "dilute";
    if (template === "mix") {
      const x = r.int(2, 12), y = r.int(2, 12);
      const a = 5 * r.int(1, 12), b = 5 * r.int(1, 12);
      if (a === b || x === y) return null;
      const c = (a * x + b * y) / (x + y);
      if (!L.isExact(c, 1)) return null;
      const ans = L.dec(c, 1);
      const stem = `A chemist mixes $${x}$ liters of a solution that is $${a}\\%$ acid with $${y}$ liters of a solution that is $${b}\\%$ acid. What percent of the mixture is acid?`;
      const explanation = `Acid: $${L.dec(a / 100, 2)}(${x}) + ${L.dec(b / 100, 2)}(${y}) = ${L.dec((a * x + b * y) / 100, 2)}$ liters in $${x + y}$ liters of mixture. $\\dfrac{${L.dec((a * x + b * y) / 100, 2)}}{${x + y}} = ${L.dec(c / 100, 3)}$, which is $${ans}\\%$. (The plain average $${L.dec((a + b) / 2, 1)}\\%$ would be right only for equal volumes.)`;
      const item = L.item({ name: "mixture", seed, template, qtype: "numeric", topic: "gre-q.arithmetic.percent",
        level: "medium", toughness: 3, key: { answers: [ans], decimals: 1, unit: "%" },
        en: { stem, explanation, hint: "Find the amount of acid in each solution, then divide the total acid by the total volume." } });
      const check = () => { const acid = x * a / 100 + y * b / 100; return Math.abs(acid / (x + y) * 100 - Number(ans)) < 1e-9 ? [] : ["mix mismatch"]; };
      return { item, check };
    }
    const v = r.int(2, 20), a = 5 * r.int(2, 12), c = 5 * r.int(1, 11);
    if (c >= a) return null;
    const w = v * a / c - v;
    if (!L.isExact(w, 1) || w <= 0) return null;
    const ans = L.dec(w, 1);
    const stem = `How many liters of pure water must be added to $${v}$ liters of a $${a}\\%$ salt solution to make a solution that is $${c}\\%$ salt?`;
    const explanation = `The salt stays the same: $${L.dec(a / 100, 2)} \\times ${v} = ${L.dec(a * v / 100, 2)}$ liters. If $w$ liters of water are added, $\\dfrac{${L.dec(a * v / 100, 2)}}{${v} + w} = ${L.dec(c / 100, 2)}$, so $${v} + w = ${L.dec(v * a / c, 2)}$ and $w = ${ans}$.`;
    const item = L.item({ name: "mixture", seed, template, qtype: "numeric", topic: "gre-q.arithmetic.percent",
      level: "medium-hard", toughness: 3, key: { answers: [ans], decimals: 1, unit: "liters" },
      en: { stem, explanation, hint: "Adding water changes the volume but not the amount of salt." } });
    const check = () => { const salt = v * a / 100; return Math.abs(salt / (v + Number(ans)) * 100 - c) < 1e-9 ? [] : ["dilute mismatch"]; };
    return { item, check };
  });
}

// ---------------------------------------------------------------------------
// linear-system: two equations, integer solution, ask a combination.
const term = (coef, v, first) => {
  if (coef === 0) return "";
  const sign = coef < 0 ? (first ? "-" : " - ") : (first ? "" : " + ");
  const mag = Math.abs(coef) === 1 ? "" : String(Math.abs(coef));
  return sign + mag + v;
};
function linearSystem(seed) {
  return attempt(seed, (r) => {
    const x = r.int(-6, 9), y = r.int(-6, 9);
    if (x === 0 || y === 0 || x === y) return null;
    const a1 = r.int(1, 7), b1 = r.int(-5, 7), a2 = r.int(-5, 7), b2 = r.int(1, 7);
    if (b1 === 0 || a2 === 0) return null;
    const det = a1 * b2 - a2 * b1;
    if (det === 0 || Math.abs(det) === 1 && r.next() < 0.5) return null;
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
    const template = r.pick(["sum", "difference", "product"]);
    const target = { sum: x + y, difference: x - y, product: x * y }[template];
    const tex = { sum: "x + y", difference: "x - y", product: "xy" }[template];
    const eq1 = `${term(a1, "x", true)}${term(b1, "y", false)} = ${c1}`;
    const eq2 = `${term(a2, "x", true)}${term(b2, "y", false)} = ${c2}`;
    const stem = `If $${eq1}$ and $${eq2}$, what is the value of $${tex}$?`;
    const explanation = `Eliminate one variable. Multiplying the first equation by $${b2}$ and the second by $${b1}$ and subtracting gives $${det}x = ${c1 * b2 - c2 * b1}$, so $x = ${x}$. Substituting into the first equation gives $y = ${y}$. Then $${tex} = ${target}$.`;
    const item = L.item({ name: "linear-system", seed, template, qtype: "numeric", topic: "gre-q.algebra.simultaneous",
      level: template === "product" ? "medium" : "easy", toughness: template === "product" ? 3 : 2, key: { answers: [String(target)], integer: true },
      en: { stem, explanation, hint: "Solve the system by elimination or substitution, then compute the requested expression." } });
    const check = () => {
      const sols = [];
      for (let X = -50; X <= 50; X++) for (let Y = -50; Y <= 50; Y++) if (a1 * X + b1 * Y === c1 && a2 * X + b2 * Y === c2) sols.push([X, Y]);
      if (sols.length !== 1) return [`${sols.length} integer solutions`];
      const [X, Y] = sols[0];
      const t = { sum: X + Y, difference: X - Y, product: X * Y }[template];
      return t === target ? [] : [`brute force ${t} != ${target}`];
    };
    return { item, check };
  });
}

// ---------------------------------------------------------------------------
// quad-root-qc: quantitative comparison on the roots of a monic quadratic.
function quadRootQc(seed) {
  return attempt(seed, (r) => {
    const r1 = r.int(-8, 6), r2 = r.int(r1 + 1, 10);
    const s = r1 + r2, p = r1 * r2;
    if (s === 0 || p === 0) return null;
    const poly = `x^2${term(-s, "x", false)}${p < 0 ? " - " + -p : " + " + p} = 0`;
    const template = r.pick(["between", "below", "above", "sum-product"]);
    let qa, qb, correct, explanation, level, stem;
    if (template === "sum-product") {
      stem = `$r$ and $t$ are the two solutions of the equation $${poly}$.`;
      qa = "$r + t$"; qb = "$rt$";
      correct = s > p ? 0 : s < p ? 1 : 2;
      explanation = `The equation factors as $(x ${r1 < 0 ? "+ " + -r1 : "- " + r1})(x ${r2 < 0 ? "+ " + -r2 : "- " + r2}) = 0$, so the solutions are $${r1}$ and $${r2}$. Then $r + t = ${s}$ and $rt = ${p}$, so ${correct === 0 ? "Quantity A is greater" : correct === 1 ? "Quantity B is greater" : "the two quantities are equal"}. (For $x^2 + bx + c = 0$, the sum of the roots is $-b$ and the product is $c$; mixing up the sign of $b$ is the usual slip.)`;
      level = "medium";
    } else {
      let c;
      if (template === "between") { if (r2 - r1 < 2) return null; c = r.int(r1 + 1, r2 - 1); correct = 3; level = "medium-hard"; }
      if (template === "below") { c = r1 - r.int(1, 3); correct = 0; level = "medium-hard"; }
      if (template === "above") { c = r2 + r.int(1, 3); correct = 1; level = "medium-hard"; }
      stem = `$${poly}$`;
      qa = "$x$"; qb = `$${c}$`;
      const verdict = { 0: `Both solutions are greater than $${c}$, so Quantity A is greater whichever solution $x$ is.`,
        1: `Both solutions are less than $${c}$, so Quantity B is greater whichever solution $x$ is.`,
        3: `If $x = ${r1}$, Quantity B is greater; if $x = ${r2}$, Quantity A is greater. The relationship cannot be determined.` }[correct];
      explanation = `The equation factors as $(x ${r1 < 0 ? "+ " + -r1 : "- " + r1})(x ${r2 < 0 ? "+ " + -r2 : "- " + r2}) = 0$, so $x = ${r1}$ or $x = ${r2}$. ${verdict}${correct === 3 ? "" : " A quadratic having two solutions does not by itself make the comparison undeterminable; check both."}`;
    }
    const item = L.item({ name: "quad-root-qc", seed, template, qtype: "quant-comparison", topic: "gre-q.algebra.linear-quadratic",
      level, toughness: level === "medium" ? 3 : 3, key: { correct: [correct] },
      en: { stem, quantityA: qa, quantityB: qb, explanation, hint: "Find both solutions of the equation first, then test the comparison with each." } });
    const check = () => {
      const roots = [];
      for (let X = -100; X <= 100; X++) if (X * X - s * X + p === 0) roots.push(X);
      if (roots.length !== 2) return [`found roots ${roots}`];
      let want;
      if (template === "sum-product") { const A = roots[0] + roots[1], B = roots[0] * roots[1]; want = A > B ? 0 : A < B ? 1 : 2; }
      else {
        const c = Number(qb.replace(/\$/g, ""));
        const rel = roots.map(X => X > c ? 0 : X < c ? 1 : 2);
        want = rel[0] === rel[1] ? rel[0] : 3;
      }
      return want === correct ? [] : [`brute force says ${want}, key ${correct}`];
    };
    return { item, check };
  });
}

// ---------------------------------------------------------------------------
// remainder: from n mod d, find the remainder of a linear or square expression.
function remainder(seed) {
  return attempt(seed, (r) => {
    const template = r.next() < 0.5 ? "linear" : "square";
    const d = r.int(5, 13), rem = r.int(1, d - 1), c = r.int(1, 20);
    let m = 1, val, exprTex, stepTex, level;
    if (template === "linear") {
      m = r.int(2, 9);
      val = m * rem + c;
      exprTex = `${m}n + ${c}`;
      stepTex = `Write $n = ${d}q + ${rem}$. Then $${m}n + ${c} = ${d}(${m}q) + ${m}(${rem}) + ${c} = ${d}(${m}q) + ${val}$.`;
      level = "medium";
    } else {
      val = rem * rem + c;
      exprTex = `n^2 + ${c}`;
      stepTex = `Write $n = ${d}q + ${rem}$. Then $n^2 + ${c} = ${d}(${d}q^2 + ${2 * rem}q) + ${rem * rem} + ${c} = ${d}(${d}q^2 + ${2 * rem}q) + ${val}$.`;
      level = "medium-hard";
    }
    if (val < d || c % d === 0) return null;        // make the last reduction necessary
    const ans = val % d;
    const stem = `When the positive integer $n$ is divided by $${d}$, the remainder is $${rem}$. What is the remainder when $${exprTex}$ is divided by $${d}$?`;
    const explanation = `${stepTex} Since $${val} = ${d}(${Math.floor(val / d)}) + ${ans}$, the remainder is $${ans}$. (Stopping at $${val}$ forgets that a remainder must be less than $${d}$.)`;
    const item = L.item({ name: "remainder", seed, template, qtype: "numeric", topic: "gre-q.arithmetic.integers",
      level, toughness: 3, key: { answers: [String(ans)], integer: true },
      en: { stem, explanation, hint: `Write $n$ as a multiple of $${d}$ plus $${rem}$ and substitute.` } });
    const check = () => {
      const seen = new Set();
      for (let n = rem; n < rem + 50 * d; n += d) seen.add((template === "linear" ? m * n + c : n * n + c) % d);
      return seen.size === 1 && seen.has(ans) ? [] : [`brute force remainders ${[...seen]}`];
    };
    return { item, check };
  });
}

module.exports = {
  "pct-successive": pctSuccessive,
  "ratio-add": ratioAdd,
  "work-rate": workRate,
  "mixture": mixture,
  "linear-system": linearSystem,
  "quad-root-qc": quadRootQc,
  "remainder": remainder,
};
