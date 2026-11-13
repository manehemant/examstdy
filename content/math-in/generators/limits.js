/*
 * Generators for math-in.limits-continuity (template v1).
 *
 *   lim-factor        mcq-single  0/0 rational limit by factorising
 *   lim-trig          numeric     (1 - cos px) / (x sin qx) as x -> 0
 *   lim-one-inf       mcq-single  ((x + a)/(x + b))^(cx) as x -> infinity (template v2)
 *   diff-piecewise-ab numeric     a + b making a quadratic/linear piecewise f differentiable
 *   lim-sqrt-diff     mcq-single  sqrt(x^2+px+c) - sqrt(x^2+qx+d) as x -> infinity
 */
"use strict";
const { makeRng, frac, fval, ftex, fstr, poly, par, allDistinct } = require("./lib");

// Options in ascending order (STYLE.md), or in seeded random order when `R` is
// given (for families where the key is always the largest or smallest value).
function sortedOptions(list, tex, R) {
  const sorted = R ? R.shuffle(list) : list.slice().sort((a, b) => a.v - b.v);
  return {
    options: sorted.map((o) => `$${tex(o)}$`),
    why: sorted.map((o) => (o.key ? "" : o.why)),
    correct: [sorted.findIndex((o) => o.key)],
    values: sorted.map((o) => o.s),
  };
}

const FAMILIES = {
  "lim-factor": {
    topic: "math-in.limits-continuity.limits",
    qtype: "mcq-single",
    make(seed) {
      const R = makeRng(seed);
      for (;;) {
        const a = R.int(2, 6), b = R.intNot(-6, 6, [0]);
        if (b === a || b === -a) continue;
        const key = frac(a - b, 2 * a), d1 = frac(a + b, 2 * a), d2 = frac(a - b, a), d3 = frac(a - b);
        if (!allDistinct([key, d1, d2, d3], fstr)) continue;
        const o = sortedOptions([
          { f: key, key: true },
          { f: d1, why: `This takes the second factor of the numerator as $x ${b < 0 ? "- " + -b : "+ " + b}$; since the product of the roots is $${a * b}$ and one root is $${a}$, the other is $${b}$, giving $x ${b < 0 ? "+ " + -b : "- " + b}$.` },
          { f: d2, why: `After cancelling, the denominator is $x + ${a}$, which tends to $${2 * a}$, not $${a}$.` },
          { f: d3, why: "This differentiates only the numerator; L'Hospital's rule needs the derivative of the denominator too." },
        ].map((x) => ({ ...x, v: fval(x.f), s: fstr(x.f) })), (x) => ftex(x.f));
        const raw = a - b < 0 ? `-\\dfrac{${b - a}}{${2 * a}}` : `\\dfrac{${a - b}}{${2 * a}}`;
        return {
          stem: `What is the value of $\\displaystyle\\lim_{x \\to ${a}} \\frac{${poly([1, -(a + b), a * b])}}{${poly([1, 0, -a * a])}}$?`,
          options: o.options, why: o.why, correct: o.correct,
          explanation: `Both numerator and denominator vanish at $x = ${a}$, so factorise: $\\dfrac{(x - ${a})(x ${b < 0 ? "+ " + -b : "- " + b})}{(x - ${a})(x + ${a})} = \\dfrac{x ${b < 0 ? "+ " + -b : "- " + b}}{x + ${a}}$ for $x \\ne ${a}$. Letting $x \\to ${a}$ gives $${raw === ftex(key) ? raw : raw + " = " + ftex(key)}$.`,
          hint: `Both parts vanish at $x = ${a}$, so each has a factor $x - ${a}$.`,
          check: { params: { a, b }, optionValues: o.values },
        };
      }
    },
  },

  "lim-trig": {
    topic: "math-in.limits-continuity.limits",
    qtype: "numeric",
    make(seed) {
      const R = makeRng(seed);
      for (;;) {
        const p = R.int(2, 8), q = R.int(1, 6);
        if (p === q || (p * p) % (2 * q) !== 0) continue;
        const ans = (p * p) / (2 * q);
        const qx = q === 1 ? "x" : `${q}x`;
        return {
          stem: `What is the value of $\\displaystyle\\lim_{x \\to 0} \\frac{1 - \\cos ${p}x}{x \\sin ${qx}}$?`,
          answers: [String(ans)],
          explanation: `Split the expression as $\\dfrac{1 - \\cos ${p}x}{(${p}x)^2} \\cdot \\dfrac{${qx}}{\\sin ${qx}} \\cdot ${q === 1 ? p * p : "\\dfrac{" + p * p + "}{" + q + "}"}$. Since $\\dfrac{1 - \\cos t}{t^2} = \\dfrac{2\\sin^2 (t/2)}{t^2} \\to \\tfrac{1}{2}$ and $\\dfrac{t}{\\sin t} \\to 1$, the limit is $\\tfrac{1}{2} \\cdot 1 \\cdot ${q === 1 ? p * p : "\\dfrac{" + p * p + "}{" + q + "}"} = ${ans}$.`,
          hint: "Use $\\dfrac{\\sin t}{t} \\to 1$ after writing $1 - \\cos\\theta$ with a half angle.",
          check: { params: { p, q }, answer: String(ans) },
        };
      }
    },
  },

  "lim-one-inf": {
    topic: "math-in.limits-continuity.limits",
    qtype: "mcq-single",
    template: "v2",
    // v2 (rev 2 of its items): base (x + a)/(x + b) with signed a, b, so the key
    // e^{c(a - b)} can be smaller or larger than the distractors (v1 always keyed
    // the largest option).
    make(seed) {
      const R = makeRng(seed);
      // The key c(a - b) lies beyond (a - b)/c and 0, so it is a middle value only when
      // c(a + b) is further out on the same side, i.e. ab > 0 and |a| > |b|. Draw that
      // case half the time, so the key's rank is about uniform over the four positions.
      const mid = R.next() < 0.5;
      for (;;) {
        const a = R.intNot(-5, 5, [0]), b = R.intNot(-5, 5, [0]), c = R.int(2, 4);
        if (a === b || a === -b) continue;
        if ((a * b > 0 && Math.abs(a) > Math.abs(b)) !== mid) continue;
        const ek = frac(c * (a - b)), e1 = frac(c * (a + b)), e2 = frac(a - b, c);
        if (!allDistinct([ek, e1, e2, frac(0)], fstr)) continue;
        const etex = (f) => (f.n === 0 ? "1" : `e^{${ftex(f, "\\frac")}}`);
        const num = poly([1, a]), den = poly([1, b]);
        // signed fraction n/d with the sign in front: "-\tfrac{5}{x + 2}"
        const q = (n, d, st = "\\tfrac") => (n < 0 ? `-${st}{${-n}}{${d}}` : `${st}{${n}}{${d}}`);
        const o = sortedOptions([
          { f: ek, key: true },
          { f: e1, why: `This adds the constants, taking the base minus $1$ as $${q(a + b, den)}$; in fact $\\tfrac{${num}}{${den}} - 1 = ${q(a - b, den)}$.` },
          { f: e2, why: `This divides by the ${c} in the exponent instead of multiplying by it.` },
          { f: frac(0), why: "The base tends to $1$ while the exponent grows without bound: $1^\\infty$ is an indeterminate form, not $1$." },
        ].map((x) => ({ ...x, v: Math.exp(fval(x.f)), s: fstr(x.f) })), (x) => etex(x.f));
        return {
          stem: `What is the value of $\\displaystyle\\lim_{x \\to \\infty} \\left(\\frac{${num}}{${den}}\\right)^{${c}x}$?`,
          options: o.options, why: o.why, correct: o.correct,
          explanation: `This is a $1^\\infty$ form. Write $\\dfrac{${num}}{${den}} = 1 ${a - b < 0 ? "-" : "+"} \\dfrac{${Math.abs(a - b)}}{${den}}$. If $f \\to 1$ and $g \\to \\infty$, then $f^g \\to e^{\\lim g(f - 1)}$. Here $g(f - 1) = ${c * (a - b) < 0 ? "-" : ""}\\dfrac{${Math.abs(c * (a - b))}x}{${den}} \\to ${c * (a - b)}$, so the limit is $e^{${c * (a - b)}}$.`,
          hint: "For a $1^\\infty$ form, look at the limit of (exponent) $\\times$ (base $- 1$).",
          check: { params: { a, b, c }, optionExponents: o.values },
        };
      }
    },
  },

  "diff-piecewise-ab": {
    topic: "math-in.limits-continuity.continuity-differentiability",
    qtype: "numeric",
    make(seed) {
      const R = makeRng(seed);
      for (;;) {
        const r = R.pick([1, 2, 3, -1, -2]), m = R.intNot(-6, 9, [0]), n = R.intNot(-6, 9, [0]);
        const a = m - 2 * r, b = n + r * r;
        if (a === 0 || b === 0 || a + b <= 0) continue;
        const lin = poly([m, n]);
        return {
          stem: `For real constants $a$ and $b$, let $f(x) = \\begin{cases} x^2 + ax + b, & x \\le ${r} \\\\ ${lin}, & x > ${r} \\end{cases}$. If $f$ is differentiable at every real $x$, what is the value of $a + b$?`,
          answers: [String(a + b)],
          explanation: `Only $x = ${r}$ needs checking. Continuity: $${r * r} ${r < 0 ? "-" : "+"} ${Math.abs(r) === 1 ? "" : Math.abs(r)}a + b = ${m * r + n}$. Equal one-sided derivatives: $2(${r}) + a = ${m}$, so $a = ${a}$. Then $b = ${m * r + n} - ${r * r} - (${r})(${a}) = ${b}$, and $a + b = ${a + b}$.`,
          hint: "Differentiable at the joint means the pieces agree in value and in slope there.",
          check: { params: { r, m, n }, answer: String(a + b) },
        };
      }
    },
  },

  "lim-sqrt-diff": {
    topic: "math-in.limits-continuity.limits",
    qtype: "mcq-single",
    make(seed) {
      const R = makeRng(seed);
      for (;;) {
        const p = R.int(1, 9), q = R.int(1, 9), c = R.intNot(-9, 9, [0]), d = R.intNot(-9, 9, [0]);
        if (p === q || c === d) continue;
        const key = frac(p - q, 2), d1 = frac(p - q), d2 = frac(p + q, 2), d3 = frac(c - d, 2);
        if (!allDistinct([key, d1, d2, d3], fstr)) continue;
        const o = sortedOptions([
          { f: key, key: true },
          { f: d1, why: "Each square root behaves like $x$, so the denominator after rationalising is about $2x$, not $x$." },
          { f: d2, why: "Rationalising gives the difference of the radicands, so the $x$-coefficients are subtracted, not added." },
          { f: d3, why: "This uses the constant terms; after dividing by $x$ they vanish and only the $x$-coefficients remain." },
        ].map((x) => ({ ...x, v: fval(x.f), s: fstr(x.f) })), (x) => ftex(x.f));
        const r1 = poly([1, p, c]), r2 = poly([1, q, d]);
        return {
          stem: `What is the value of $\\displaystyle\\lim_{x \\to \\infty} \\left(\\sqrt{${r1}} - \\sqrt{${r2}}\\right)$?`,
          options: o.options, why: o.why, correct: o.correct,
          explanation: `Multiply and divide by the sum of the roots: the expression equals $\\dfrac{${poly([p - q, c - d])}}{\\sqrt{${r1}} + \\sqrt{${r2}}}$. Divide top and bottom by $x$ (positive for large $x$): the numerator tends to $${p - q}$ and the denominator to $1 + 1 = 2$. The limit is $${ftex(key)}$.`,
          hint: "Rationalise, then divide numerator and denominator by $x$.",
          check: { params: { p, q, c, d }, optionValues: o.values },
        };
      }
    },
  },
};

module.exports = { chapter: "limits-continuity", FAMILIES };
