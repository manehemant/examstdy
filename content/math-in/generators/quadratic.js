/*
 * Generators for math-in.quadratic-equations (template v1).
 *
 *   quad-sum-squares   mcq-single  alpha^2 + beta^2 for ax^2 + bx + c = 0 (template v2)
 *   quad-cube-sum      numeric     alpha^3 + beta^3 for x^2 - sx + p = 0
 *   quad-equal-roots-k numeric     sum of squares of the k giving equal roots
 *   quad-shift-roots   mcq-single  equation whose roots are alpha + h, beta + h (template v2)
 *
 * Each make(seed) draws parameters from the seeded RNG until the constraints
 * hold (distinct options, real roots where the stem needs them), then returns
 * the item parts plus `check` for verify.py.
 */
"use strict";
const { makeRng, frac, fval, feq, ftex, fstr, poly, par, allDistinct, drawTargets, pickDistractors, strictness } = require("./lib");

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
    template: "v3",
    // v3 (rev 3): no numerator the odd one out by its remainder mod 2 or 4, nothing
    // readable from the stem, and the difference-hub rule at chance.
    // v2 (rev 2 of its items): three distractors from eight named slips, chosen so the
    // key's sorted rank is drawn uniformly and no value relation (double, AP, sum)
    // marks it (v1 keyed the smallest or the third value every time).
    make(seed) {
      const R = makeRng(seed);
      const targets = drawTargets(R); // the key's ranks by value and by distance from the mean
      for (let tries = 0; ; tries++) {
        if (strictness(tries, 4) < 2) return null; // never build at the loose levels (seeds in spec.json are unaffected)
        const a = R.pick([2, 3, 4, 5]), b = R.intNot(-12, 12, [0]), c = R.intNot(-12, 12, [0]); // wide enough for variety under the v3 rules
        if (b * b - 4 * a * c <= 0) continue; // real, distinct roots
        if (Math.abs(b) % a === 0 && Math.abs(c) % a === 0) continue; // keep it a genuine fraction step
        const key = frac(b * b - 2 * a * c, a * a);
        const s = frac(-b, a), p = frac(c, a);
        const stem = `If $\\alpha$ and $\\beta$ are the roots of $${poly([a, b, c])} = 0$, what is the value of $\\alpha^2 + \\beta^2$?`;
        const picked = pickDistractors(R, key, [
          { f: frac(b * b + 2 * a * c, a * a), why: "This adds $2\\alpha\\beta$ instead of subtracting it: $(\\alpha+\\beta)^2 = \\alpha^2 + \\beta^2 + 2\\alpha\\beta$." },
          { f: frac(b * b - a * c, a * a), why: "This subtracts $\\alpha\\beta$ once; the identity needs $2\\alpha\\beta$." },
          { f: frac(b * b - 2 * c, a), why: `This takes $(\\alpha+\\beta)^2$ as $\\tfrac{b^2}{a} = \\tfrac{${b * b}}{${a}}$ instead of $\\tfrac{b^2}{a^2} = \\tfrac{${b * b}}{${a * a}}$.` },
          { f: frac(b * b - 2 * c, a * a), why: `This takes $\\alpha\\beta = ${c}$; the product of the roots is $\\tfrac{c}{a} = ${ftex(p, "\\tfrac")}$.` },
          { f: frac(b * b, a * a), why: "This is $(\\alpha+\\beta)^2$ alone; it still contains $2\\alpha\\beta$, which has to be subtracted." },
          { f: frac(b * b - 4 * a * c, a * a), why: "This subtracts $4\\alpha\\beta$, which gives $(\\alpha-\\beta)^2$, not $\\alpha^2 + \\beta^2$." },
          { f: frac(-b - 2 * c, a), why: `This uses $\\alpha + \\beta = ${ftex(s, "\\tfrac")}$ without squaring it; the identity is $\\alpha^2 + \\beta^2 = (\\alpha+\\beta)^2 - 2\\alpha\\beta$.` },
          { f: frac(c * c + 2 * a * b, a * a), why: "This swaps the two formulas, taking $\\alpha + \\beta = \\tfrac{c}{a}$ and $\\alpha\\beta = -\\tfrac{b}{a}$; in fact $\\alpha + \\beta = -\\tfrac{b}{a}$ and $\\alpha\\beta = \\tfrac{c}{a}$." },
        ], targets, strictness(tries, 4), { stem, denShape: true, rules: "v3" });
        if (!picked) continue;
        const o = numericOptions(picked);
        return {
          stem,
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
    template: "v3",
    // v3 (rev 3): |p| = |h| is skipped; there the key is the stem with the sign of x
    // flipped (the fix 2 blind solve: a mirror option, the key half the time).
    // v2 (rev 2 of its items): the options are the four combinations of two x-coefficients
    // (the right new sum, and the sum shifted the wrong way) and two constant terms (the
    // right new product, and the product for the wrong shift). Each option shares one
    // coefficient with exactly one other, so no shared coefficient singles out the key
    // (v1: the key and the dropped-h^2 distractor shared the x-coefficient, and the key
    // had the larger constant term every time).
    make(seed) {
      const R = makeRng(seed);
      for (;;) {
        const p = R.intNot(-7, 7, [0]), q = R.intNot(-9, 9, [0]), h = R.pick([1, 2, 3, -1, -2, -3]);
        if (Math.abs(p) === Math.abs(h)) continue; // an option would mirror the stem
        const eq = (b, c) => `$${poly([1, b, c])} = 0$`;
        const B = p - 2 * h, C = h * h - p * h + q;   // new sum -p + 2h, new product q - ph + h^2
        const Bw = p + 2 * h, Cw = h * h + p * h + q; // the same for roots alpha - h, beta - h
        const key = [B, C], d1 = [Bw, Cw], d2 = [B, Cw], d3 = [Bw, C];
        const all = [key, d1, d2, d3];
        if (!allDistinct(all)) continue;
        if (all.some(([b, c]) => b === 0 || c === 0)) continue; // keep the four options parallel in form
        const hs = h > 0 ? `x + ${h}` : `x - ${-h}`;
        const sh = h > 0 ? `+ ${h}` : `- ${-h}`;   // the shift as written after alpha
        const un = h > 0 ? `- ${h}` : `+ ${-h}`;   // the opposite shift
        const hc = Math.abs(h) === 1 ? "" : Math.abs(h);   // |h| as a coefficient
        const opts = R.shuffle([
          { t: eq(...key), c: key, why: "", key: true },
          { t: eq(...d1), c: d1, why: `This substitutes $${hs}$ for $x$, which gives an equation with roots $\\alpha ${un}$ and $\\beta ${un}$.` },
          { t: eq(...d2), c: d2, why: `The $x$-coefficient is right, but the constant term is $(\\alpha ${un})(\\beta ${un}) = ${Cw}$, the product for the opposite shift. With $\\alpha + \\beta = ${-p}$, $(\\alpha ${sh})(\\beta ${sh}) = \\alpha\\beta ${h > 0 ? "+" : "-"} ${hc}(\\alpha+\\beta) + ${h * h} = ${C}$.` },
          { t: eq(...d3), c: d3, why: `The constant term is right, but the $x$-coefficient comes from $(\\alpha ${un}) + (\\beta ${un}) = ${-p - 2 * h}$, the sum for the opposite shift. The new roots add up to $(\\alpha+\\beta) ${h > 0 ? "+" : "-"} ${Math.abs(2 * h)} = ${-p + 2 * h}$.` },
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

// Each make(seed) can take a few thousand parameter draws; the validator's two sweeps
// (cue-rank and cue-structure) ask for the same seeds, so results are kept per process.
for (const f of Object.values(module.exports.FAMILIES)) {
  const make = f.make, cache = new Map();
  f.make = (seed, template) => {
    const k = seed + "/" + (template || f.template || "");
    if (!cache.has(k)) cache.set(k, template === undefined ? make(seed) : make(seed, template));
    return cache.get(k);
  };
}
