/*
 * Generators for math-in.limits-continuity (template v1).
 *
 *   lim-factor        mcq-single  0/0 rational limit by factorising (template v4)
 *   lim-trig          numeric     (1 - cos px) / (x sin qx) as x -> 0
 *   lim-one-inf       mcq-single  ((x + a)/(x + b))^(cx) as x -> infinity (template v2)
 *   diff-piecewise-ab numeric     a + b making a quadratic/linear piecewise f differentiable
 *   lim-sqrt-diff     mcq-single  sqrt(m^2x^2+px+c) - sqrt(m^2x^2+qx+d) as x -> infinity (template v4)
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
    template: "v5",
    templates: ["v4", "v5"],
    // v5 (rev 5 of xb9rputx80; spec entries name their template, so items on v4 stay as
    // they are): the scaled share hub (structure-cue.js: an option that, scaled by k up
    // to 9, shares a numerator or denominator with the most others) is the unique hub on
    // the key only as often as a guess, no lone numerator beside three shared ones, no
    // lone integer, and a seed that can't be built at strictness level 2 or above gives
    // null instead of a loosely built item (the fix 4 solve: 5/3, written 15/9, shared
    // 15 with 15/16 and 15/7 and 9 with 1/9).
    // v4 (rev 4): no numerator the odd one out mod 2 or 4 whatever the denominators (the
    // fix 3 solve: the odd-parity option was never the key, 0 of 193), no option linked
    // to the most others by x2, x3 or x3/2, and the key's rank by numerator size drawn.
    // v2 (rev 2 of its items): denominator (x - a)(x + c) instead of x^2 - a^2, and
    // three distractors from named slips, chosen so the key's sorted rank is drawn
    // uniformly and no value relation marks it (v1: one distractor was always twice the
    // key, and the key was never the largest). v3 (rev 3): no option readable from the
    // stem (the ratio of the x-coefficients and of the constants are gone from the pool),
    // no numerator-by-denominator grid, and the difference-hub rule at chance (v2: the
    // key sat diagonal to the x-coefficient ratio in a 2 x 2 grid).
    make(seed, template = "v5") {
      const v5 = template === "v5";
      const R = makeRng(seed);
      const targets = drawTargets(R); // the key's ranks by value and by distance from the mean
      const numRank = R.int(0, 3); // the key's rank by numerator size (v4)
      const fac = (r) => (r < 0 ? `x + ${-r}` : `x - ${r}`); // the factor (x - r)
      for (let tries = 0; ; tries++) {
        const level = strictness(tries);
        if (v5 && level < 2) return null; // v5: never build at the loose levels
        // Wide ranges: the clean-option rules (lib.js cleanOptions) leave about 300 usable (a, b, c).
        const a = R.int(2, 8), b = R.intNot(-9, 9, [0]), c = R.intNot(-9, 9, [0]);
        if (b === a || c === -a || b === -c) continue; // limit 0, no 0/0 form, or the fraction is 1
        const key = frac(a - b, a + c);
        const stem = `What is the value of $\\displaystyle\\lim_{x \\to ${a}} \\frac{${poly([1, -(a + b), a * b])}}{${poly([1, c - a, -a * c])}}$?`;
        const picked = pickDistractors(R, key, [
          { f: frac(a + b, a + c), why: `This takes the numerator's second factor as $${fac(-b)}$; the product of its roots is $${a * b}$ and one root is $${a}$, so the other is $${b}$ and the factor is $${fac(b)}$.` },
          { f: c === a ? null : frac(a - b, a - c), why: `This takes the denominator's second factor as $${fac(c)}$; the product of its roots is $${-a * c}$ and one root is $${a}$, so the other is $${-c}$ and the factor is $${fac(-c)}$.` },
          { f: frac(a - b), why: `This differentiates only the numerator; L'Hospital's rule also divides by the derivative of the denominator, which is $${a + c}$ at $x = ${a}$.` },
          { f: frac(a - b, 2 * a), why: `This factorises the denominator as $(x - ${a})(x + ${a})$, as if it were $x^2 - ${a * a}$; its other factor is $${fac(-c)}$.` },
          { f: frac(-b, a + c), why: `This takes the numerator's other root as the sum of its roots, $${a + b}$; the roots multiply to $${a * b}$, so the other root is $${b}$.` },
          { f: frac(a - b, c), why: `This takes the denominator's other root as the sum of its roots, $${a - c}$; the roots multiply to $${-a * c}$, so the other root is $${-c}$.` },
          { f: frac(a - a * b, a + c), why: `This takes the numerator's other root as the product of its roots, $${a * b}$; one root is $${a}$, so the other is $${a * b} \\div ${a} = ${b}$.` },
          { f: frac(3 * a + b, a + c), why: `This applies L'Hospital's rule with the numerator's derivative taken as $${poly([2, a + b])}$; it is $${poly([2, -(a + b)])}$, which is $${a - b}$ at $x = ${a}$.` },
          { f: 3 * a === c ? null : frac(a - b, 3 * a - c), why: `This applies L'Hospital's rule with the denominator's derivative taken as $${poly([2, a - c])}$; it is $${poly([2, c - a])}$, which is $${a + c}$ at $x = ${a}$.` },
        ], targets, level, { stem, sameDen: "distinct", hub: "never", readable: "never", numRank, v5 });
        if (!picked) continue;
        const o = sortedOptions(picked.map((x) => ({ ...x, v: fval(x.f), s: fstr(x.f) })), (x) => ftex(x.f));
        const raw = ((a - b) * (a + c) < 0 ? "-" : "") + `\\dfrac{${Math.abs(a - b)}}{${Math.abs(a + c)}}`;
        return {
          stem,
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
    template: "v4",
    // v4 (rev 4): the options are a 2 x 2 grid of slips. Each root is about mx + p/(2m)
    // (and mx + q/(2m)); one slip is drawn for the first root's correction (not halved,
    // sign flipped, dropped, or the constant halved instead) and one for the second's,
    // and the options are: right,
    // first slip only, second slip only, both. Every option then differs from two others
    // by the same two steps, so the difference-hub rule (structure-cue.js, steps of stem
    // numbers over 1 to 6, m or 2m) can only tie all four (v3: the key differed from most
    // options by p/m, q/m, p/(2m) or q/(2m), right 61% of the time when it fired). m is 2,
    // 3 or 4. v3: leading coefficient m^2; v2: signed x-coefficients, the key's sorted rank
    // drawn uniformly, no value relation marking it (v1: one distractor was always twice
    // the key). Every slip changes sign with (p, q), like the key.
    make(seed) {
      const R = makeRng(seed);
      const targets = drawTargets(R); // the key's rank by value, sign and denominator shape
      for (let tries = 0; ; tries++) {
        // Never build at the loose levels (the fix 4 solve: the 27 level-1 seeds put the key
        // at an extreme 25 times): such a seed gives null and is not used. Seeds that reach
        // level 2 or 3 (every item in spec.json) build exactly as before.
        if (strictness(tries, 6) < 2) return null;
        const m = R.pick([2, 3, 4]);
        const p = R.intNot(-12, 12, [0]), q = R.intNot(-12, 12, [0]), c = R.intNot(-9, 9, [0]), d = R.intNot(-9, 9, [0]);
        if (p === q || c === d) continue;
        const key = frac(p - q, 2 * m);
        const r1 = poly([m * m, p, c]), r2 = poly([m * m, q, d]);
        // "+ \tfrac{5}{4}": n/(2m) with its sign in front; "+ \tfrac{5}{2}": n/m
        const corr = (n, den) => `${n < 0 ? "-" : "+"} ${ftex(frac(Math.abs(n), den), "\\tfrac")}`;
        const right = (n) => `${m}x ${corr(n, 2 * m)}`;
        // a slip in one root's correction: [numerator over 2m it gives instead of n, how the root is approximated, what went wrong]
        const SLIPS = [
          (n) => [2 * n, `${m}x ${corr(n, m)}`, "the correction is not halved"],
          (n) => [-n, `${m}x ${corr(-n, 2 * m)}`, "the sign of the correction is flipped"],
          (n) => [0, `${m}x`, "the correction is dropped"],
          (n, k) => [k, `${m}x ${corr(k, 2 * m)}`, "the constant term is halved in place of the $x$-coefficient"],
        ];
        const e1 = R.pick(SLIPS)(p, c), e2 = R.pick(SLIPS)(q, d);
        const near = `$\\sqrt{${r1}} \\approx ${right(p)}$ and $\\sqrt{${r2}} \\approx ${right(q)}$`;
        const one = (r, e) => `$\\sqrt{${r}}$ is taken as $${e[1]}$ (${e[2]})`;
        const stem = `What is the value of $\\displaystyle\\lim_{x \\to \\infty} \\left(\\sqrt{${r1}} - \\sqrt{${r2}}\\right)$?`;
        const picked = pickDistractors(R, key, [
          { f: frac(e1[0] - q, 2 * m), why: `Here ${one(r1, e1)}. For large $x$, ${near}.` },
          { f: frac(p - e2[0], 2 * m), why: `Here ${one(r2, e2)}. For large $x$, ${near}.` },
          { f: frac(e1[0] - e2[0], 2 * m), why: `Two slips: ${one(r1, e1)}, and ${one(r2, e2)}. For large $x$, ${near}.` },
        ], targets, strictness(tries, 6), { signs: true, sameSign: true, denShape: true, stem, hub: "even", noCentre: true });
        if (!picked) continue;
        const o = sortedOptions(picked.map((x) => ({ ...x, v: fval(x.f), s: fstr(x.f) })), (x) => ftex(x.f));
        return {
          stem,
          options: o.options, why: o.why, correct: o.correct,
          explanation: `Multiply and divide by the sum of the roots: the expression equals $\\dfrac{${poly([p - q, c - d])}}{\\sqrt{${r1}} + \\sqrt{${r2}}}$. Divide top and bottom by $x$ (positive for large $x$): the numerator tends to $${p - q}$ and the denominator to $${m} + ${m} = ${2 * m}$. The limit is $\\dfrac{${p - q}}{${2 * m}}${ftex(key) === `\\dfrac{${p - q}}{${2 * m}}` ? "" : " = " + ftex(key)}$.`,
          hint: "Rationalise, then divide numerator and denominator by $x$.",
          check: { params: { m, p, q, c, d }, optionValues: o.values },
        };
      }
    },
  },
};

module.exports = { chapter: "limits-continuity", FAMILIES };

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
