/*
 * Generators for math-in.quadratic-equations (template v1).
 *
 *   quad-sum-squares   mcq-single  alpha^2 + beta^2 for ax^2 + bx + c = 0
 *   quad-cube-sum      numeric     alpha^3 + beta^3 for x^2 - sx + p = 0
 *   quad-equal-roots-k numeric     sum of squares of the k giving equal roots
 *   quad-shift-roots   mcq-single  equation whose roots are alpha + h, beta + h
 *
 * Each make(seed) draws parameters from the seeded RNG until the constraints
 * hold (distinct options, real roots where the stem needs them), then returns
 * the item parts plus `check` for verify.py.
 */
"use strict";
const { makeRng, frac, fval, feq, ftex, fstr, poly, par, allDistinct } = require("./lib");

// Numeric options: [{ f, why, key }] -> sorted ascending; returns options, why, correct.
function numericOptions(list) {
  const sorted = list.slice().sort((a, b) => fval(a.f) - fval(b.f));
  return {
    options: sorted.map((o) => `$${ftex(o.f)}$`),
    why: sorted.map((o) => (o.key ? "" : o.why)),
    correct: [sorted.findIndex((o) => o.key)],
    values: sorted.map((o) => fstr(o.f)),
  };
}

const FAMILIES = {
  "quad-sum-squares": {
    topic: "math-in.quadratic-equations.roots-coefficients",
    qtype: "mcq-single",
    make(seed) {
      const R = makeRng(seed);
      for (;;) {
        const a = R.pick([2, 3, 4]), b = R.intNot(-9, 9, [0]), c = R.intNot(-9, 9, [0]);
        if (b * b - 4 * a * c <= 0) continue; // real, distinct roots
        if (Math.abs(b) % a === 0 && Math.abs(c) % a === 0) continue; // keep it a genuine fraction step
        const key = frac(b * b - 2 * a * c, a * a);
        const d1 = frac(b * b + 2 * a * c, a * a);
        const d2 = frac(b * b - a * c, a * a);
        const d3 = frac(b * b - 2 * c, a);
        if (!allDistinct([key, d1, d2, d3], fstr)) continue;
        const s = frac(-b, a), p = frac(c, a);
        const o = numericOptions([
          { f: key, key: true },
          { f: d1, why: "This adds $2\\alpha\\beta$ instead of subtracting it: $(\\alpha+\\beta)^2 = \\alpha^2 + \\beta^2 + 2\\alpha\\beta$." },
          { f: d2, why: "This subtracts $\\alpha\\beta$ once; the identity needs $2\\alpha\\beta$." },
          { f: d3, why: `This takes $(\\alpha+\\beta)^2$ as $\\tfrac{b^2}{a} = \\tfrac{${b * b}}{${a}}$ instead of $\\tfrac{b^2}{a^2}$.` },
        ]);
        return {
          stem: `If $\\alpha$ and $\\beta$ are the roots of $${poly([a, b, c])} = 0$, what is the value of $\\alpha^2 + \\beta^2$?`,
          options: o.options, why: o.why, correct: o.correct,
          explanation: `From the coefficients, $\\alpha + \\beta = -\\tfrac{b}{a} = ${ftex(s, "\\tfrac")}$ and $\\alpha\\beta = \\tfrac{c}{a} = ${ftex(p, "\\tfrac")}$. Then $\\alpha^2 + \\beta^2 = (\\alpha+\\beta)^2 - 2\\alpha\\beta = \\tfrac{${b * b}}{${a * a}} - 2\\left(${ftex(p, "\\tfrac")}\\right) = ${ftex(key, "\\tfrac")}$.`,
          hint: "Write $\\alpha^2 + \\beta^2$ in terms of $\\alpha + \\beta$ and $\\alpha\\beta$.",
          check: { params: { a, b, c }, optionValues: o.values },
        };
      }
    },
  },

  "quad-cube-sum": {
    topic: "math-in.quadratic-equations.roots-coefficients",
    qtype: "numeric",
    make(seed) {
      const R = makeRng(seed);
      for (;;) {
        const s = R.int(2, 7), p = R.intNot(-6, 6, [0]);
        if (s * s - 4 * p === 0) continue;
        const ans = s ** 3 - 3 * p * s;
        if (ans <= 0 || ans > 999) continue;
        return {
          stem: `Let $\\alpha$ and $\\beta$ be the roots of $${poly([1, -s, p])} = 0$. What is the value of $\\alpha^3 + \\beta^3$?`,
          answers: [String(ans)],
          explanation: `Here $\\alpha + \\beta = ${s}$ and $\\alpha\\beta = ${p}$. Using $\\alpha^3 + \\beta^3 = (\\alpha+\\beta)^3 - 3\\alpha\\beta(\\alpha+\\beta)$: $${s}^3 - 3(${p})(${s}) = ${s ** 3} ${3 * p * s < 0 ? "+" : "-"} ${Math.abs(3 * p * s)} = ${ans}$.`,
          hint: "Expand $(\\alpha + \\beta)^3$ and remove the mixed terms.",
          check: { params: { s, p }, answer: String(ans) },
        };
      }
    },
  },

  "quad-equal-roots-k": {
    topic: "math-in.quadratic-equations.roots",
    qtype: "numeric",
    make(seed) {
      const R = makeRng(seed);
      for (;;) {
        const k1 = R.intNot(-6, 9, [0]), k2 = R.intNot(-6, 9, [0]);
        if (k1 === k2) continue;
        const A = k1 + k2, B = -k1 * k2; // equal roots <=> k^2 - A k - B = 0
        if (A === 0 || B === 0) continue;
        const ans = k1 * k1 + k2 * k2;
        const lin = poly([A, B], "k"); // A k + B
        return {
          // the constant term A k + B written as signed terms: "x^2 - 2kx - 6k - 5", not "+ (-6k - 5)"
          stem: `The equation $x^2 - 2kx ${A < 0 ? "-" : "+"} ${Math.abs(A) === 1 ? "" : Math.abs(A)}k ${B < 0 ? "-" : "+"} ${Math.abs(B)} = 0$, where $k$ is real, has equal roots. What is the sum of the squares of all the values of $k$ for which this happens?`,
          answers: [String(ans)],
          explanation: `Equal roots need the discriminant to vanish: $4k^2 - 4(${lin}) = 0$, that is $${poly([1, -A, -B], "k")} = 0$, so $k = ${Math.min(k1, k2)}$ or $k = ${Math.max(k1, k2)}$. The sum of their squares is $${par(Math.min(k1, k2))}^2 + ${par(Math.max(k1, k2))}^2 = ${ans}$. (Equivalently $(k_1+k_2)^2 - 2k_1k_2 = ${A * A} ${-2 * k1 * k2 < 0 ? "-" : "+"} ${Math.abs(2 * k1 * k2)} = ${ans}$.)`,
          hint: "Set the discriminant to zero and treat the result as a quadratic in $k$.",
          check: { params: { A, B }, answer: String(ans) },
        };
      }
    },
  },

  "quad-shift-roots": {
    topic: "math-in.quadratic-equations.roots-coefficients",
    qtype: "mcq-single",
    make(seed) {
      const R = makeRng(seed);
      for (;;) {
        const p = R.intNot(-7, 7, [0]), q = R.intNot(-9, 9, [0]), h = R.pick([1, 2, 3, -1, -2, -3]);
        const eq = (b, c) => `$${poly([1, b, c])} = 0$`;
        const key = [p - 2 * h, h * h - p * h + q];
        const d1 = [p + 2 * h, h * h + p * h + q];   // substituted x + h instead of x - h
        const d2 = [p - 2 * h, q - p * h];           // dropped h^2 from the product
        const d3 = [-(p + 2 * h), q + p * h + h * h]; // took alpha + beta = p (sign slip)
        const all = [key, d1, d2, d3];
        if (!allDistinct(all)) continue;
        if (all.some(([b, c]) => b === 0 || c === 0)) continue; // keep the four options parallel in form
        const hs = h > 0 ? `x + ${h}` : `x - ${-h}`;
        const sh = h > 0 ? `+ ${h}` : `- ${-h}`;   // the shift as written after alpha
        const un = h > 0 ? `- ${h}` : `+ ${-h}`;   // the opposite shift
        const opts = R.shuffle([
          { t: eq(...key), c: key, why: "", key: true },
          { t: eq(...d1), c: d1, why: `This substitutes $${hs}$ for $x$, which gives an equation with roots $\\alpha ${un}$ and $\\beta ${un}$.` },
          { t: eq(...d2), c: d2, why: `The product $(\\alpha ${sh})(\\beta ${sh})$ also contains the constant term $${h * h}$; this option leaves it out.` },
          { t: eq(...d3), c: d3, why: `This takes $\\alpha + \\beta = ${p}$; the sum of the roots of $x^2 + bx + c = 0$ is $-b$.` },
        ]);
        const shift = h > 0 ? `+ ${h}` : `- ${-h}`;
        const back = h > 0 ? `x - ${h}` : `x + ${-h}`;
        return {
          stem: `If $\\alpha$ and $\\beta$ are the roots of $${poly([1, p, q])} = 0$, which equation has roots $\\alpha ${shift}$ and $\\beta ${shift}$?`,
          options: opts.map((o) => o.t), why: opts.map((o) => o.why), correct: [opts.findIndex((o) => o.key)],
          explanation: `If $y = x ${shift}$ where $x$ is a root of the given equation, then $x = y ${h > 0 ? "-" : "+"} ${Math.abs(h)}$. Substituting, $(${back.replace("x", "y")})^2 ${p < 0 ? "-" : "+"} ${Math.abs(p) === 1 ? "" : Math.abs(p)}(${back.replace("x", "y")}) ${q < 0 ? "-" : "+"} ${Math.abs(q)} = 0$, which expands to $${poly([1, key[0], key[1]], "y")} = 0$. Check: the sum of the new roots is $(\\alpha+\\beta) ${h > 0 ? "+" : "-"} ${Math.abs(2 * h)} = ${-p + 2 * h}$ and their product is $\\alpha\\beta ${h > 0 ? "+" : "-"} ${Math.abs(h) === 1 ? "" : Math.abs(h)}(\\alpha+\\beta) + ${h * h} = ${key[1]}$.`,
          hint: "Replace $x$ by the expression that undoes the shift, or use the new sum and product of roots.",
          check: { params: { p, q, h }, optionCoeffs: opts.map((o) => o.c) },
        };
      }
    },
  },
};

module.exports = { chapter: "quadratic-equations", FAMILIES };
