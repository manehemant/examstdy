/*
 * Generators for math-in.limits-continuity (template v1).
 *
 *   lim-factor        mcq-single  0/0 rational limit by factorising (template v2)
 *   lim-trig          numeric     (1 - cos px) / (x sin qx) as x -> 0
 *   lim-one-inf       mcq-single  ((x + a)/(x + b))^(cx) as x -> infinity (template v2)
 *   diff-piecewise-ab numeric     a + b making a quadratic/linear piecewise f differentiable
 *   lim-sqrt-diff     mcq-single  sqrt(x^2+px+c) - sqrt(x^2+qx+d) as x -> infinity (template v2)
 */
"use strict";
const { makeRng, frac, fval, ftex, fstr, poly, par, allDistinct, drawTargets, pickDistractors, strictness } = require("./lib");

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
    template: "v2",
    // v2 (rev 2 of its items): denominator (x - a)(x + c) instead of x^2 - a^2, and
    // three distractors from seven named slips, chosen so the key's sorted rank is drawn
    // uniformly and no value relation marks it (v1: one distractor was always twice the
    // key, and the key was never the largest).
    make(seed) {
      const R = makeRng(seed);
      const targets = drawTargets(R); // the key's ranks by value and by distance from the mean
      const fac = (r) => (r < 0 ? `x + ${-r}` : `x - ${r}`); // the factor (x - r)
      for (let tries = 0; ; tries++) {
        // Wide ranges: the clean-option rules (lib.js cleanOptions) leave about 300 usable (a, b, c).
        const a = R.int(2, 8), b = R.intNot(-9, 9, [0]), c = R.intNot(-9, 9, [0]);
        if (b === a || c === -a || b === -c) continue; // limit 0, no 0/0 form, or the fraction is 1
        const key = frac(a - b, a + c);
        const picked = pickDistractors(R, key, [
          { f: frac(a + b, a + c), why: `This takes the numerator's second factor as $${fac(-b)}$; the product of its roots is $${a * b}$ and one root is $${a}$, so the other is $${b}$ and the factor is $${fac(b)}$.` },
          { f: c === a ? null : frac(a - b, a - c), why: `This takes the denominator's second factor as $${fac(c)}$; the product of its roots is $${-a * c}$ and one root is $${a}$, so the other is $${-c}$ and the factor is $${fac(-c)}$.` },
          { f: frac(-b, c), why: `This is the value of the fraction at $x = 0$ (the ratio of the constant terms); the limit is taken as $x \\to ${a}$.` },
          { f: frac(a - b), why: `This differentiates only the numerator; L'Hospital's rule also divides by the derivative of the denominator, which is $${a + c}$ at $x = ${a}$.` },
          { f: c === a ? null : frac(a + b, a - c), why: `This applies L'Hospital's rule but evaluates both derivatives at $x = 0$ instead of at $x = ${a}$.` },
          { f: frac(-b, a + c), why: `This takes the numerator's other root as the sum of its roots, $${a + b}$; the roots multiply to $${a * b}$, so the other root is $${b}$.` },
          { f: frac(a - b, c), why: `This takes the denominator's other root as the sum of its roots, $${a - c}$; the roots multiply to $${-a * c}$, so the other root is $${-c}$.` },
        ], targets, strictness(tries));
        if (!picked) continue;
        const o = sortedOptions(picked.map((x) => ({ ...x, v: fval(x.f), s: fstr(x.f) })), (x) => ftex(x.f));
        const raw = ((a - b) * (a + c) < 0 ? "-" : "") + `\\dfrac{${Math.abs(a - b)}}{${Math.abs(a + c)}}`;
        return {
          stem: `What is the value of $\\displaystyle\\lim_{x \\to ${a}} \\frac{${poly([1, -(a + b), a * b])}}{${poly([1, c - a, -a * c])}}$?`,
          options: o.options, why: o.why, correct: o.correct,
          explanation: `Both numerator and denominator vanish at $x = ${a}$, so factorise: $\\dfrac{(x - ${a})(${fac(b)})}{(x - ${a})(${fac(-c)})} = \\dfrac{${fac(b)}}{${fac(-c)}}$ for $x \\ne ${a}$. Letting $x \\to ${a}$ gives $${raw === ftex(key) ? raw : raw + " = " + ftex(key)}$.`,
          hint: `Both parts vanish at $x = ${a}$, so each has a factor $x - ${a}$.`,
          check: { params: { a, b, c }, optionValues: o.values },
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
    template: "v2",
    // v2 (rev 2 of its items): signed x-coefficients and three distractors from nine
    // named slips, chosen so the key's sorted rank is drawn uniformly and no value
    // relation marks it (v1: one distractor was always twice the key, another always
    // larger, and the key was never the largest). Every slip changes sign with
    // (p, q, c, d), like the key, so either sign is as likely.
    make(seed) {
      const R = makeRng(seed);
      const targets = drawTargets(R); // the key's ranks by value and by distance from the mean
      for (let tries = 0; ; tries++) {
        const p = R.intNot(-9, 9, [0]), q = R.intNot(-9, 9, [0]), c = R.intNot(-9, 9, [0]), d = R.intNot(-9, 9, [0]);
        if (p === q || c === d) continue;
        const key = frac(p - q, 2);
        const r1 = poly([1, p, c]), r2 = poly([1, q, d]);
        const half = (n) => `${n < 0 ? "-" : "+"} ${ftex(frac(Math.abs(n), 2), "\\tfrac")}`; // "+ \tfrac{5}{2}"
        const near = `$\\sqrt{${r1}} \\approx x ${half(p)}$ and $\\sqrt{${r2}} \\approx x ${half(q)}$`;
        const picked = pickDistractors(R, key, [
          { f: frac(p + q, 2), why: "Rationalising gives the difference of the radicands, so the $x$-coefficients are subtracted, not added." },
          { f: frac(c - d, 2), why: "This uses the constant terms; after dividing by $x$ they vanish and only the $x$-coefficients remain." },
          { f: frac(p - q + c - d, 2), why: `This keeps the constant terms of the numerator, $${c - d}$, as well; divided by $x$ they tend to $0$.` },
          { f: frac(p - 2 * q, 2), why: `This halves only the first $x$-coefficient. For large $x$, ${near}.` },
          { f: frac(2 * p - q, 2), why: `This halves only the second $x$-coefficient. For large $x$, ${near}.` },
          { f: frac(-p - q, 2), why: `This takes $\\sqrt{${r1}} \\approx x ${half(-p)}$; the half-coefficient keeps the sign of the $x$-term, so ${near}.` },
          { f: frac(c - d), why: "This uses the constant terms and divides by $x$; the constants vanish after dividing by $x$, and the sum of the roots is about $2x$, not $x$." },
          { f: frac(p, 2), why: `This treats $\\sqrt{${r2}}$ as just $x$ for large $x$; it is $x ${half(q)}$ plus terms that vanish.` },
          { f: frac(-q, 2), why: `This treats $\\sqrt{${r1}}$ as just $x$ for large $x$; it is $x ${half(p)}$ plus terms that vanish.` },
        ], targets, strictness(tries), { signs: true, sameSign: true });
        if (!picked) continue;
        const o = sortedOptions(picked.map((x) => ({ ...x, v: fval(x.f), s: fstr(x.f) })), (x) => ftex(x.f));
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
