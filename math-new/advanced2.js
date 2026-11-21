/*
 * Advanced Math families, part 2 (brief M3, M4, M7, M10, M11). Template author:
 * xp-content-author, 2026-11-20. Original templates written from the skill
 * statements. Topics: algebra (equivalent expressions and nonlinear equations),
 * functions, parabola-graphs (figure items). Domain: Advanced Math.
 */
"use strict";

module.exports = function (U) {
  const { ri, choose, shuf, fmt, fr, co, terms, sg, pn, tm, ex, mc, typed, either, rstep, isInt, dec, gcd } = U;
  const AL = "algebra", FN = "functions", PG = "parabola-graphs";
  const fams = [];
  const add = (f) => fams.push(Object.assign({ domain: "Advanced Math" }, f));
  const lin = (a, b, v) => terms([[a, v || "x"], [b, ""]]);
  const P = (a, b, v) => "(" + lin(a, b, v) + ")";
  const quad = (a, b, c, v) => terms([[a, (v || "x") + "²"], [b, v || "x"], [c, ""]]);
  // Numeric check that expression choices are pairwise different (evaluated at a few points).
  function evalX(e, x) {
    let s = e.replace(/−/g, "-").replace(/²/g, "^2").replace(/\s+/g, "");
    s = s.replace(/(\d|\))(?=[x(])/g, "$1*").replace(/x(?=[(\d])/g, "x*").replace(/\)(?=\()/g, ")*").replace(/\^/g, "**");
    return Function("x", "return (" + s + ");")(x);
  }
  function distinctExprs(list) {
    const pts = [1.37, -2.21, 3.83];
    const sigs = list.map(e => pts.map(x => { try { const v = evalX(e, x); return Number.isFinite(v) ? Math.round(v * 1e6) : "x"; } catch (er) { return "err"; } }).join(","));
    return new Set(sigs).size === sigs.length && !sigs.some(sg0 => /err/.test(sg0));
  }

  // ── M3 Equivalent expressions: rational and factoring ───────────────────
  add({
    name: "equiv-rational", seed: 20261150, topic: AL, targets: { easy: 0, medium: 100, hard: 100 }, typedShare: 0.15,
    gen(d, wantTyped) {
      const H = "mn-equiv";
      const kind = d === "medium" ? choose(["sqdiff", "simplify", "factor"]) : choose(["addfrac", "coef", "divide", "simplify2"]);
      if (kind === "sqdiff") {
        const p = U.ri(2, 6), q = U.ri(1, 9) * choose([1, -1]);
        const lead = `${p}x`;
        const e = `(${lin(p, -q)})² − (${p}x)²`;
        const key = lin(-2 * p * q, q * q);
        const wrongs = [[fmt(q * q), "mn-sq-no-middle"], [lin(-2 * p * q, -q * q), "mn-sq-sign-const"], [lin(-p * q, q * q), "mn-sq-half-middle"], [lin(2 * p * q, q * q), "mn-sq-sign-middle"]];
        if (!distinctExprs([key].concat(wrongs.map(w => w[0])))) return null;
        return mc({ d, topic: AL, hint: H, stem: `Which expression is equivalent to  ${e}?`, key, wrongs,
          ex: ex(`Expand the square with (a − b)² = a² − 2ab + b², then subtract.`,
            `(${lin(p, -q)})² = ${quad(p * p, -2 * p * q, q * q)}. Subtracting ${p * p}x² leaves ${key}.`,
            `at x = 1: (${fmt(p - q)})² − ${p * p} = ${fmt((p - q) * (p - q) - p * p)}, and ${fmt(-2 * p * q)} ${sg(q * q)} = ${fmt(-2 * p * q + q * q)}.`,
            `(a − b)² is not a² − b²: the middle term −2ab is the part most often left out.`) });
      }
      if (kind === "simplify" || kind === "simplify2") {
        const r = U.ri(1, 9) * choose([1, -1]), s = U.ri(1, 9) * choose([1, -1]);
        if (r === s || r === -s) return null;
        if (kind === "simplify") {
          const num = quad(1, r + s, r * s), den = lin(1, r);
          const key = lin(1, s);
          const wrongs = [[lin(1, r), "mn-rat-wrong-factor"], [lin(1, -s), "mn-rat-sign"], [`x² ${sg(s)}`, "mn-rat-cancel-terms"], [lin(1, r + s - r * 0), "mn-rat-keep-middle"]];
          const ok = wrongs.filter(w => w[0] !== key);
          if (!distinctExprs([key].concat(ok.map(w => w[0])))) return null;
          return mc({ d, topic: AL, hint: H, stem: `Which expression is equivalent to  (${num})/(${den}),  for x ≠ ${fmt(-r)}?`, key, wrongs: ok,
            ex: ex(`Factor the numerator, then cancel the factor it shares with the denominator.`,
              `${num} = ${P(1, r)}${P(1, s)}, so the fraction is ${P(1, r)}${P(1, s)}/${P(1, r)} = ${key}.`,
              `at x = 0: ${fmt(r * s)}/${fmt(r)} = ${fmt(s)}, and ${key} at x = 0 is also ${fmt(s)}.`,
              `Only common factors cancel; cancelling separate terms (x² with x, or a constant with a constant) is not allowed.`) });
        }
        // simplify2 (hard): (x² + (r+s)x + rs)/(x² − r²)
        const num = quad(1, r + s, r * s), den = quad(1, 0, -r * r);
        const key = `${P(1, s)}/${P(1, -r)}`;
        const wrongs = [[`${P(1, s)}/${P(1, r)}`, "mn-rat-wrong-factor"], [`${P(1, -s)}/${P(1, -r)}`, "mn-rat-sign"], [`(${lin(r + s, r * s)})/(${fmt(-r * r)})`, "mn-rat-cancel-terms"]];
        if (!distinctExprs([key].concat(wrongs.map(w => w[0])))) return null;
        return mc({ d, topic: AL, hint: H, stem: `Which expression is equivalent to  (${num})/(${den}),  for x ≠ ${fmt(r)} and x ≠ ${fmt(-r)}?`, key, wrongs,
          ex: ex(`Factor the numerator and the denominator (a difference of squares), then cancel the common factor.`,
            `(${num}) = ${P(1, r)}${P(1, s)} and (${den}) = ${P(1, r)}${P(1, -r)}; cancelling ${P(1, r)} leaves ${key}.`,
            `at x = 0: ${fmt(r * s)}/${fmt(-r * r)} = ${fr(r * s, -r * r)}, and ${key} at 0 is ${fr(s, -r)}.`,
            `x² − ${r * r} factors as ${P(1, r)}${P(1, -r)}; picking the wrong one of those two factors to cancel gives a different expression.`) });
      }
      if (kind === "factor") {
        const a = U.ri(1, 4), b = U.ri(1, 7) * choose([1, -1]), c = U.ri(1, 5), dd = U.ri(1, 7) * choose([1, -1]);
        if (gcd(a, b) !== 1 || gcd(c, dd) !== 1 || (a === c && b === dd) || a * c === 1) return null;
        const e = quad(a * c, a * dd + b * c, b * dd);
        const key = lin(a, b);
        // Non-factors built from common mistakes.
        const isFactor = (p, q) => { if (p === 0) return false; const root = -q / p; return Math.abs(a * c * root * root + (a * dd + b * c) * root + b * dd) < 1e-9; };
        const cand = [[a, -b, "mn-fact-sign"], [b, a, "mn-fact-swap"], [a, dd, "mn-fact-mix"], [c, -dd, "mn-fact-sign"], [c, b, "mn-fact-mix"]]
          .filter(([p, q]) => !isFactor(p, q) && p !== 0 && !(p === a && q === b));
        const wrongs = cand.map(([p, q, code]) => [lin(p, q), code]);
        if (wrongs.length < 3) return null;
        return mc({ d, topic: AL, hint: H, stem: `Which of the following is a factor of  ${e}?`, key, wrongs,
          ex: ex(`Factor by finding two binomials whose product gives the first term, the last term and the middle term.`,
            `${e} = ${P(a, b)}${P(c, dd)}: the outer and inner products ${co(a * dd)}x and ${co(b * c)}x add to ${co(a * dd + b * c)}x.`,
            `${lin(a, b)} is 0 at x = ${fr(-b, a)}, and the quadratic is also 0 there.`,
            `A binomial is a factor only if the quadratic is 0 where the binomial is 0; checking that one value rules out the look-alike choices.`) });
      }
      if (kind === "addfrac") {
        const a = U.ri(1, 6), b = U.ri(1, 6) * choose([1, -1]), p = U.ri(-6, 6), q = U.ri(-6, 6);
        if (p === q || p === 0 || q === 0 || a + b === 0) return null;
        const A = a + b, B = a * q + b * p;
        const den = quad(1, p + q, p * q);
        const key = `(${lin(A, B)})/(${den})`;
        const wrongs = [[`(${fmt(A)})/(${lin(2, p + q)})`, "mn-rat-add-denoms"], [`(${fmt(A)})/(${den})`, "mn-rat-no-cross"], [`(${lin(A, a * p + b * q)})/(${den})`, "mn-rat-cross-swap"], [`(${lin(A, B)})/(${quad(1, 0, p * q)})`, "mn-rat-foil"]];
        const ok = wrongs.filter(w => w[0] !== key);
        if (!distinctExprs([key].concat(ok.map(w => w[0])))) return null;
        const t1 = `${a}/${P(1, p)}`, t2 = `${Math.abs(b)}/${P(1, q)}`;
        return mc({ d, topic: AL, hint: H, stem: `Which expression is equivalent to  ${t1} ${b < 0 ? "−" : "+"} ${t2},  where x ≠ ${fmt(-p)} and x ≠ ${fmt(-q)}?`, key, wrongs: ok,
          ex: ex(`Rewrite both fractions over the common denominator ${P(1, p)}${P(1, q)}, then combine the numerators.`,
            `${co(a)}${P(1, q)} ${b < 0 ? "−" : "+"} ${co(Math.abs(b))}${P(1, p)} = ${lin(A, B)}, and ${P(1, p)}${P(1, q)} = ${den}. So the sum is ${key}.`,
            `at x = 0, the original sum is ${a}/${pn(p)} ${b < 0 ? "−" : "+"} ${Math.abs(b)}/${pn(q)} = ${fr(B, p * q)}, and ${key} at 0 is ${fr(B, p * q)}.`,
            `Adding the numerators and adding the denominators separately is the classic error; each numerator must be multiplied by the other fraction's denominator.`) });
      }
      if (kind === "coef") {
        const a = U.ri(1, 5), b = U.ri(1, 9) * choose([1, -1]), c = U.ri(1, 5), k = U.ri(1, 9) * choose([1, -1]);
        if (gcd(a, b) !== 1 && ri(0, 1)) return null;
        // (a x + b)(c x − k) = ac x² + (bc − ak)x − bk
        const A2 = a * c, B1 = b * c - a * k, C0 = -b * k;
        if (B1 === 0) return null;
        const stem = `The equation  ${P(a, b)}(${c === 1 ? "" : c}x − k) = ${quad(A2, B1, C0)}  is true for all values of x, where k is a constant. What is the value of k?`;
        const exs = ex(`Expand the left side and match coefficients; the constant term is quickest, and the x-term checks it.`,
          `The constant term is ${co(b)}(−k) = ${fmt(C0)}, so k = ${fmt(k)}. The x-term is ${co(b * c)}x − ${a === 1 ? "" : a}kx = ${co(B1)}x, which also gives k = ${fmt(k)}.`,
          `${P(a, b)}${P(c, -k)} expands to ${quad(A2, B1, C0)}.`,
          `Taking k = ${fmt(-C0)} skips dividing by ${fmt(b)}; a sign slip in −k gives ${fmt(-k)}.`);
        const wrongs = [[-k, "neg"], [-C0, "mn-rat-no-divide"], [isInt((b * c + B1) / a) ? (b * c + B1) / a : null, "mn-coef-xterm-sign"], [B1, "mn-coef-wrong-term"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] !== k).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: AL, hint: H, stem, key: fmt(k), answer: k, ex: exs, wrongs: ok });
      }
      // divide (hard)
      const pp = U.ri(1, 9), q = U.ri(-9, 9);
      if (q === pp || q === -pp || q === 0) return null;
      const stem = `Which expression is equivalent to  (${quad(1, 0, -pp * pp)})/${P(1, q)} ÷ ${P(1, -pp)}/${P(1, q)},  where x ≠ ${fmt(-q)} and x ≠ ${fmt(pp)}?`;
      const key = lin(1, pp);
      const wrongs = [[lin(1, -pp), "mn-rat-wrong-factor"], [`1/${P(1, pp)}`, "mn-rat-flip-first"], [`(${quad(1, 0, -pp * pp)})${P(1, -pp)}/${P(1, q)}²`, "mn-rat-multiply-not-divide"]];
      if (!distinctExprs([key].concat(wrongs.map(w => w[0])))) return null;
      return mc({ d, topic: AL, hint: H, stem, key, wrongs,
        ex: ex(`Dividing by a fraction means multiplying by its reciprocal; then factor and cancel.`,
          `(${quad(1, 0, -pp * pp)})/${P(1, q)} × ${P(1, q)}/${P(1, -pp)} = ${P(1, pp)}${P(1, -pp)}/${P(1, -pp)} = ${key}.`,
          `at x = 0: (${fmt(-pp * pp)}/${fmt(q)}) ÷ (${fmt(-pp)}/${fmt(q)}) = ${pp}, and ${key} at 0 is ${pp}.`,
          `Only the second fraction is flipped; flipping the first one instead (or multiplying without flipping) gives a different expression.`) });
    },
  });

  // ── M4 Polynomial zeros and factors ───────────────────────────────────────
  add({
    name: "poly-zeros", seed: 20261151, topic: FN, targets: { easy: 40, medium: 80, hard: 80 }, typedShare: 0.4,
    gen(d, wantTyped) {
      const H = "mn-zeros";
      const f = choose(["p", "f", "g", "h"]);
      if (d === "easy") {
        const a = U.ri(1, 8) * choose([1, -1]), b = U.ri(1, 8) * choose([1, -1]), c = choose([2, 3, 4]), dd = U.ri(1, 9) * choose([1, -1]);
        if (gcd(c, dd) !== 1 || a === b) return null;
        const zeros = [a, -b, dd / c];
        const form = `${f}(x) = ${P(1, -a)}${P(1, b)}${P(c, -dd)}`;
        const keyV = choose(zeros);
        const T = (v) => (isInt(v) ? fmt(v) : fr(Math.round(v * c), c));
        const cand = [[-a, "mn-zero-sign"], [b, "mn-zero-sign"], [dd, "mn-zero-coef"], [-dd / c, "mn-zero-sign"], [c / dd, "mn-zero-recip"]]
          .filter(([v]) => !zeros.some(z => Math.abs(z - v) < 1e-9));
        if (cand.length < 3) return null;
        return mc({ d, topic: FN, hint: H, stem: `The function f is defined by  ${form}.  Which of the following is a zero of ${f}?`.replace("function f is", `function ${f} is`), key: T(keyV), wrongs: cand.map(([v, code]) => [T(v), code]),
          ex: ex(`A product is 0 when one of its factors is 0, so set each factor equal to 0.`,
            `x ${sg(-a)} = 0 gives x = ${fmt(a)}; x ${sg(b)} = 0 gives x = ${fmt(-b)}; ${lin(c, -dd)} = 0 gives x = ${T(dd / c)}. ${T(keyV)} is one of these.`,
            `substituting x = ${T(keyV)} makes one factor 0, so ${f}(${T(keyV)}) = 0.`,
            `The zero from (x ${sg(-a)}) is ${fmt(a)}, with the opposite sign of the number in the factor; and ${lin(c, -dd)} = 0 needs a division by ${c}.`) });
      }
      const kind = d === "medium" ? choose(["factor", "factor", "build", "table", "count"]) : choose(["findk", "findk", "remainder"]);
      if (kind === "factor") {
        const r = U.ri(-7, 7), s = U.ri(-7, 7), vv = U.ri(-9, 9);
        if (r === 0 || s === r || vv === 0 || vv === r || -vv === r || s === -r || vv === s) return null;
        const stem = `For the polynomial function ${f}, ${f}(${fmt(r)}) = 0 and ${f}(${fmt(s)}) = ${fmt(vv)}. Which of the following must be a factor of ${f}(x)?`;
        const key = lin(1, -r);
        const wrongs = [[lin(1, r), "mn-factor-sign"], [lin(1, -s), "mn-factor-wrong-point"], [lin(1, -vv), "mn-factor-output"], [lin(1, s), "mn-factor-wrong-point"]];
        const ok = wrongs.filter(w => w[0] !== key).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i);
        return mc({ d, topic: FN, hint: H, stem, key, wrongs: ok,
          ex: ex(`The factor theorem: ${f}(r) = 0 exactly when x − r is a factor of ${f}(x).`,
            `${f}(${fmt(r)}) = 0, so x − ${pn(r)}, that is ${key}, is a factor.`,
            `${key} is 0 at x = ${fmt(r)}, where ${f} is 0.`,
            `${f}(${fmt(s)}) = ${fmt(vv)} is not 0, so it doesn't give a factor; and the factor for ${f}(${fmt(r)}) = 0 is x minus ${fmt(r)}, not x plus it.`) });
      }
      if (kind === "table") {
        const r = U.ri(-4, 4);
        const xs = [-3, -2, -1, 0, 1, 2, 3];
        if (!xs.includes(r)) return null;
        const vals = xs.map(x => (x === r ? 0 : U.ri(-9, 9) || 2));
        if (vals.filter(v => v === 0).length !== 1) return null;
        const list = xs.map((x, i) => `${f}(${fmt(x)}) = ${fmt(vals[i])}`).join(", ");
        const key = lin(1, -r);
        const otherX = xs.find(x => x !== r && x !== -r && x !== 0);
        const wrongs = [[lin(1, r), "mn-factor-sign"], [lin(1, -vals[xs.indexOf(0)]), "mn-factor-output"], [lin(1, -otherX), "mn-factor-wrong-point"]];
        const ok = wrongs.filter(w => w[0] !== key && w[0] !== "x").filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i);
        return mc({ d, topic: FN, hint: H, stem: `For the polynomial function ${f}, ${list}. Which of the following must be a factor of ${f}(x)?`, key, wrongs: ok,
          ex: ex(`Look for an input where the output is 0; that input r gives the factor x − r.`,
            `${f}(${fmt(r)}) = 0, so ${key} is a factor.`,
            `no other listed input gives 0, so no other listed binomial is guaranteed to be a factor.`,
            `The output values themselves don't give factors; only an input with output 0 does.`) });
      }
      if (kind === "build") {
        const z = shuf([U.ri(-6, -1), U.ri(1, 6), U.ri(-6, 6)]);
        // No zero may be the opposite of another, or a sign error would just reorder the factors.
        if (new Set(z.map(Math.abs)).size < 3 || z.includes(0)) return null;
        const F = (zz) => zz.map(v => P(1, -v)).join("");
        const key = `${f}(x) = ${F(z)}`;
        const wrongs = [[`${f}(x) = ${F(z.map(v => -v))}`, "mn-factor-sign"], [`${f}(x) = ${F([-z[0], z[1], z[2]])}`, "mn-factor-one-sign"], [`${f}(x) = ${F([z[0], -z[1], z[2]])}`, "mn-factor-one-sign"]];
        return mc({ d, topic: FN, hint: H, stem: `The polynomial function ${f} has zeros at x = ${fmt(z[0])}, x = ${fmt(z[1])} and x = ${fmt(z[2])}, and its leading coefficient is 1. Which of the following could define ${f}?`, key, wrongs,
          ex: ex(`Each zero r gives a factor x − r.`,
            `The zeros ${fmt(z[0])}, ${fmt(z[1])} and ${fmt(z[2])} give the factors ${z.map(v => P(1, -v)).join(", ")}.`,
            `${key} is 0 at each of the three given values of x.`,
            `A zero at x = ${fmt(z[0])} comes from x ${sg(-z[0])}: the number in the factor has the opposite sign.`) });
      }
      if (kind === "findk") {
        // p(x) = x³ + a x² + k x + c with factor (x − r): k = −(r³ + a r² + c)/r
        const r = U.ri(-4, 4) || 2, a = U.ri(-6, 6), c = U.ri(-12, 12);
        if (r === 0 || c === 0) return null;
        const num = -(r * r * r + a * r * r + c);
        if (num % r !== 0) return null;
        const k = num / r;
        const stem = `In the polynomial  ${f}(x) = ${terms([[1, "x³"], [a, "x²"]])} + kx ${sg(c)},  k is a constant. If ${lin(1, -r)} is a factor of ${f}(x), what is the value of k?`;
        const exs = ex(`By the factor theorem, ${lin(1, -r)} is a factor exactly when ${f}(${fmt(r)}) = 0. Substitute and solve for k.`,
          `${f}(${fmt(r)}) = ${pn(r)}³ ${a ? (a < 0 ? "− " : "+ ") + co(Math.abs(a)) + "(" + fmt(r) + ")²" : ""} + k(${fmt(r)}) ${sg(c)} = ${fmt(r * r * r + a * r * r + c)} ${r < 0 ? "−" : "+"} ${co(Math.abs(r))}k = 0, so k = ${fmt(k)}.`,
          `with k = ${fmt(k)}, ${f}(${fmt(r)}) = ${fmt(r * r * r + a * r * r + k * r + c)}.`,
          `${lin(1, -r)} = 0 at x = ${fmt(r)}, not at x = ${fmt(-r)}; substituting ${fmt(-r)} is the usual sign slip.`);
        const kneg = (-r) !== 0 ? (-(-r * -r * -r + a * r * r + c)) / (-r) : null;
        const wrongs = [[isInt(kneg) ? kneg : null, "mn-factor-sign-sub"], [isInt(-(r * r + a * r * r + c) / r) ? -(r * r + a * r * r + c) / r : null, "mn-zero-power"], [isInt(-(r * r * r + a * r * r) / r) ? -(r * r * r + a * r * r) / r : null, "mn-factor-no-const"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] !== k).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: FN, hint: H, stem, key: fmt(k), answer: k, ex: exs, wrongs: ok });
      }
      if (kind === "remainder") {
        const r = U.ri(-3, 4) || 2, a = choose([1, 2, 3]), b = U.ri(-6, 6), c = U.ri(-9, 9), k = U.ri(-8, 8);
        const R0 = a * r * r * r + b * r * r + k * r + c;
        const stem = `When the polynomial  ${f}(x) = ${terms([[a, "x³"], [b, "x²"]])} + kx ${sg(c)}  is divided by ${lin(1, -r)}, the remainder is ${fmt(R0)}. What is the value of the constant k?`;
        if (r === 0) return null;
        const exs = ex(`The remainder theorem: dividing ${f}(x) by x − r leaves the remainder ${f}(r).`,
          `${f}(${fmt(r)}) = ${fmt(a * r * r * r)} ${sg(b * r * r)} ${r < 0 ? "−" : "+"} ${co(Math.abs(r))}k ${sg(c)} = ${fmt(R0)}, so ${r === 1 ? "" : co(r) + "k = " + fmt(R0 - a * r * r * r - b * r * r - c) + " and "}k = ${fmt(k)}.`,
          `with k = ${fmt(k)}, ${f}(${fmt(r)}) = ${fmt(R0)}.`,
          `Setting ${f}(${fmt(r)}) equal to 0 instead of the remainder treats ${lin(1, -r)} as a factor, which it isn't here.`);
        const kz = -(a * r * r * r + b * r * r + c) / r;
        const ks = (R0 - (a * -r * -r * -r + b * r * r + c)) / (-r);
        const wrongs = [[isInt(kz) ? kz : null, "mn-rem-zero"], [isInt(ks) ? ks : null, "mn-factor-sign-sub"], [R0, "mn-rem-as-k"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] !== k).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: FN, hint: H, stem, key: fmt(k), answer: k, ex: exs, wrongs: ok });
      }
      // count distinct real zeros
      const m = U.ri(1, 7), n = U.ri(1, 9), sh = U.ri(-6, 6) || 3;
      // Answers spread over 1 to 4 distinct zeros.
      const form = choose(["sq-plus", "repeat", "cube", "x-diff", "two-diff"]);
      let expr, cnt, why1;
      if (form === "sq-plus") { expr = `(x² − ${m * m})(x² + ${n})`; cnt = 2; why1 = `x² − ${m * m} = 0 gives x = ${m} or x = −${m}; x² + ${n} = 0 has no real solutions, since x² can't be negative.`; }
      else if (form === "repeat") { if (sh === m) return null; expr = `${P(1, -m)}²${P(1, -sh)}`; cnt = 2; why1 = `${P(1, -m)}² = 0 gives only x = ${m} (a repeated zero), and ${lin(1, -sh)} = 0 gives x = ${fmt(sh)}.`; }
      else if (form === "cube") { expr = `${P(1, -m)}³(x² + ${n})`; cnt = 1; why1 = `${P(1, -m)}³ = 0 gives only x = ${m}, and x² + ${n} = 0 has no real solutions.`; }
      else if (form === "x-diff") { expr = `x(x² − ${m * m})`; cnt = 3; why1 = `x = 0, and x² − ${m * m} = 0 gives x = ${m} or x = −${m}: three different zeros.`; }
      else { const p2 = U.ri(1, 7); if (p2 === m) return null; expr = `(x² − ${m * m})(x² − ${p2 * p2})`; cnt = 4; why1 = `x² − ${m * m} = 0 gives ±${m}, and x² − ${p2 * p2} = 0 gives ±${p2}: four different zeros.`; }
      return typed({ d: "medium", topic: FN, hint: H, stem: `How many distinct real zeros does the function  ${f}(x) = ${expr}  have?`, answer: cnt,
        ex: ex(`Set each factor equal to 0 and count the different real solutions.`, why1, `there are ${cnt} different real values of x that make ${f}(x) = 0.`,
          form === "sq-plus" ? `Counting 4 (two for each factor) includes solutions of x² = −${n}, which aren't real.` : `A squared factor gives one zero, counted once among the distinct zeros.`) });
    },
  });

  // ── M7 Radical and rational equations (extraneous solutions) ─────────────
  add({
    serve: false, /* withheld from the 2026-11-21 release (r5 hold); rework pending */ name: "rad-rat-eq", seed: 20261152, topic: AL, targets: { easy: 0, medium: 60, hard: 80 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const H = "mn-rad";
      // Round 6: the isolate-and-square medium has no root to reject and plays easy; retired.
      const kind = d === "medium" ? "ratlin" : choose(["sqrtlin", "sqrtlin", "sqrtsum", "ratlin", "ratquad"]);
      if (kind === "isolate") {
        // Round 5: a ≥ 2, so squaring leaves a real equation to solve (√(x + 1) + 8 = 12 plays easy).
        const a = U.ri(2, 6), b = U.ri(-9, 9), cc = U.ri(1, 9), k = U.ri(2, 8);
        if (b === 0) return null;
        // √(a x + b) + cc = cc + k  ->  a x + b = k²
        if ((k * k - b) % a !== 0) return null;
        const x = (k * k - b) / a;
        const stem = `What value of x satisfies the equation  √(${lin(a, b)}) + ${cc} = ${cc + k}?`;
        const exs = ex(`Isolate the square root first, then square both sides, then check.`,
          `√(${lin(a, b)}) = ${k}, so ${lin(a, b)} = ${k * k} and x = ${fmt(x)}.`,
          `√(${a === 1 ? "" : a + " × "}${pn(x)} ${sg(b)}) = √${k * k} = ${k}, and ${k} + ${cc} = ${cc + k}.`,
          `Squaring before subtracting ${cc} would square the whole left side, not just the root.`);
        const w1 = ((cc + k) * (cc + k) - b) / a, w2 = (k - b) / a, w3 = (k * k + b) / a;
        const wrongs = [[isInt(w1) ? w1 : null, "mn-rad-isolate"], [isInt(w2) ? w2 : null, "mn-rad-no-square"], [isInt(w3) ? w3 : null, "mn-rad-sign"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] !== x).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: AL, hint: H, stem, key: fmt(x), answer: x, ex: exs, wrongs: ok });
      }
      if (kind === "sqrtlin" || kind === "sqrtsum") {
        // √(a x + b) = x + c with roots r1 (valid) and r2 (extraneous).
        const c = U.ri(-4, 6), r1 = U.ri(-3, 8), r2 = U.ri(-9, 3);
        if (r1 === r2 || r1 + c < 0 || r2 + c >= 0) return null;
        const a = 2 * c + r1 + r2, b = c * c - r1 * r2;
        if (a === 0) return null;
        const rhs = c === 0 ? "x" : lin(1, c);
        const stem = kind === "sqrtlin" ? `What value of x satisfies the equation  √(${lin(a, b)}) = ${rhs}?` : `What is the sum of all values of x that satisfy the equation  √(${lin(a, b)}) = ${rhs}?`;
        const exs = ex(`Square both sides, solve the quadratic, then check every candidate in the original equation: a square root can't be negative.`,
          `${lin(a, b)} = (${rhs})² gives ${quad(1, 2 * c - a, c * c - b)} = 0, so x = ${fmt(r1)} or x = ${fmt(r2)}. At x = ${fmt(r2)}, the right side is ${fmt(r2 + c)}, which is negative, so ${fmt(r2)} is extraneous.`,
          `x = ${fmt(r1)}: √(${fmt(a * r1 + b)}) = ${fmt(r1 + c)}, and ${fmt(r1 + c)} ≥ 0.`,
          `Squaring can create solutions that don't satisfy the original equation; keeping ${fmt(r2)} is the trap.`);
        if (kind === "sqrtsum") {
          const wrongs = [[r1 + r2, "mn-rad-keep-both"], [r2, "mn-rad-extraneous"], [-(r1 + r2), "mn-rad-sum-sign"]];
          return either(wantTyped, { d, topic: AL, hint: H, stem, key: fmt(r1), answer: r1, ex: exs, wrongs: wrongs.filter(w => w[0] !== r1).map(w => [fmt(w[0]), w[1]]) });
        }
        const wrongs = [[r2, "mn-rad-extraneous"], [-r1, "mn-rad-sum-sign"], [r1 + r2, "mn-rad-keep-both"]];
        // A fourth named error: squaring x + c as x² + c².
        const bq = -a, cq = c * c - b, D = bq * bq - 4 * cq;
        if (D >= 0 && Number.isInteger(Math.sqrt(D))) { const z = (-bq + Math.sqrt(D)) / 2; if (isInt(z)) wrongs.push([z, "mn-rad-square-binomial"]); }
        // Forgetting to square the right side: a·x + b = x + c.
        if (a !== 1 && isInt((c - b) / (a - 1))) wrongs.push([(c - b) / (a - 1), "mn-rad-no-square"]);
        wrongs.push([r1 + c, "mn-rad-value-not-x"]);
        if (r2 < 0) wrongs.push([-r2, "mn-rad-flip-extraneous"]);
        if (r1 > 0) wrongs.push([r1 * r1, "mn-rad-square-answer"]);
        const ok = wrongs.filter(w => w[0] !== r1).filter((w, i, arr) => arr.findIndex(q => q[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: AL, hint: H, stem, key: fmt(r1), answer: r1, ex: exs, wrongs: ok });
      }
      if (kind === "ratlin") {
        // a/(x − k) + n = (c·x + e)/(x − k)  ->  a + n(x − k) = c·x + e  ->  x = (e − a + n·k)/(n − c)
        const k = U.ri(-6, 8), n = U.ri(2, 6), c = choose([n - 1, n + 1, n - 2, n + 2]), a = U.ri(1, 12);
        const valid = ri(0, 2) > 0;
        if (k === 0 || c === 0 || c === n) return null;
        // Pick e so the solution is k (no solution) or a whole number other than k.
        const xs = valid ? U.ri(-8, 12) : k;
        if (valid && xs === k) return null;
        const e = (n - c) * xs + a - n * k;
        const rhsNum = lin(c, e);
        const stem = `What is the solution to the equation  ${a}/${P(1, -k)} + ${n} = (${rhsNum})/${P(1, -k)}?`;
        const key = valid ? `x = ${fmt(xs)}` : "No solution";
        const exs = ex(`Multiply both sides by ${P(1, -k)}, solve the linear equation, then check that the answer doesn't make a denominator 0.`,
          `${a} + ${n}${P(1, -k)} = ${rhsNum} gives ${lin(n - c, 0)} = ${fmt(e - a + n * k)}, so x = ${fmt(xs)}.${valid ? "" : ` But x = ${fmt(k)} makes ${lin(1, -k)} = 0, so it is excluded and the equation has no solution.`}`,
          valid ? `at x = ${fmt(xs)}: ${fr(a, xs - k)} + ${n} = ${fr(a + n * (xs - k), xs - k)}, and ${fr(c * xs + e, xs - k)} is the same.` : `both sides contain ${a}/0 or ${fmt(c * k + e)}/0 at x = ${fmt(k)}, which isn't defined.`,
          `A value that makes a denominator 0 can never be a solution, even if the algebra produces it.`);
        const w1 = (e - a) / (n - c), w2 = (e - a - n * k) / (n - c), w3 = (e + a + n * k) / (n - c);
        const wrongs = valid
          ? [["No solution", "mn-rat-no-sol-wrong"], [`x = ${fmt(k)}`, "mn-rat-excluded"], [isInt(w1) && w1 !== xs ? `x = ${fmt(w1)}` : null, "mn-rat-no-distribute"], [isInt(w2) && w2 !== xs ? `x = ${fmt(w2)}` : null, "mn-rat-distribute-sign"]]
          : [[`x = ${fmt(k)}`, "mn-rat-excluded"], [`x = ${fmt(-k)}`, "mn-rat-sign-excluded"], [isInt(w1) && w1 !== k ? `x = ${fmt(w1)}` : null, "mn-rat-no-distribute"], [isInt(w2) && w2 !== k ? `x = ${fmt(w2)}` : null, "mn-rat-distribute-sign"], [isInt(w3) && w3 !== k ? `x = ${fmt(w3)}` : null, "mn-rat-sign-a"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] !== key).filter((w, i, arr) => arr.findIndex(q => q[0] === w[0]) === i);
        return mc({ d, topic: AL, hint: H, stem, key, wrongs: ok, ex: exs, keepOrder: true });
      }
      // ratquad: a/(x − p) = x/(x + q)  ->  x² − (p + a)x − aq = 0
      const r1 = U.ri(-6, 8), r2 = U.ri(-6, 8);
      if (r1 === r2) return null;
      // choose a, q with −a·q = r1·r2, p = r1 + r2 − a
      const prod = r1 * r2;
      const pairs = [];
      for (let a = 1; a <= 9; a++) if (prod % a === 0) pairs.push([a, -prod / a]);
      if (!pairs.length) return null;
      const [a, q] = choose(pairs);
      const p = r1 + r2 - a;
      if (q === 0 || p === -q) return null;
      const bad = [r1, r2].filter(r => r === p || r === -q);
      const good = [r1, r2].filter(r => !(r === p || r === -q));
      if (good.length === 0) return null;
      const sum = good.reduce((s0, v) => s0 + v, 0);
      const stem = `What is the sum of all solutions to the equation  ${a}/${P(1, -p)} = x/${P(1, q)}?`;
      const exs = ex(`Cross-multiply, solve the quadratic, then discard any value that makes a denominator 0.`,
        `${co(a)}${P(1, q)} = x${P(1, -p)} gives ${quad(1, -(p + a), -a * q)} = 0, so x = ${fmt(r1)} or x = ${fmt(r2)}.${bad.length ? ` x = ${fmt(bad[0])} makes a denominator 0, so it is not a solution.` : " Neither makes a denominator 0."} The sum is ${fmt(sum)}.`,
        `x = ${fmt(good[0])}: ${fr(a, good[0] - p)} and ${fr(good[0], good[0] + q)} are equal.`,
        bad.length ? `Adding both roots (${fmt(r1 + r2)}) keeps a value the original equation doesn't allow.` : `The sum of the roots is −b/a of the quadratic, ${fmt(p + a)}; a sign slip gives ${fmt(-(p + a))}.`);
      const wrongs = [[r1 + r2, bad.length ? "mn-rad-keep-both" : "mn-rad-sum-sign"], [-(r1 + r2), "mn-rad-sum-sign"], [-a * q, "mn-rat-product"], [bad.length ? bad[0] : null, "mn-rat-excluded"]];
      const ok = wrongs.filter(w => w[0] !== null && w[0] !== sum).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: AL, hint: H, stem, key: fmt(sum), answer: sum, ex: exs, wrongs: ok });
    },
  });

  // ── M10 Transformations of nonlinear functions ────────────────────────────
  add({
    name: "transform", seed: 20261153, topics: [FN, PG], topic: FN, targets: { easy: 30, medium: 60, hard: 60 }, typedShare: 0.25,
    gen(d, wantTyped) {
      const H = "mn-transform";
      // Round 6: vertex translations read from a graph (medium) and the min/max of −f(x) + k (hard)
      // play below their labels; the graph path now serves easy only.
      if (d === "easy") {
        // Parabola figure: g(x) = f(x − h0) + k0 (easy: vertical only; medium: both; hard: reflection).
        const a = choose([1, -1, 2, -2, 0.5, -0.5]), h = U.ri(-3, 3), v = U.ri(-3, 3);
        const fig = { type: "xy", x: [-6, 6, 1], y: [-6, 6, 1], curves: [{ k: "quad", a, h, v }], name: "y = f(x)" };
        const T = (x, y) => `(${fmt(x)}, ${fmt(y)})`;
        if (d === "easy") {
          const k0 = U.ri(1, 5) * choose([1, -1]);
          const key = T(h, v + k0);
          const wrongs = [[T(h, v - k0), "mn-tr-vert-dir"], [T(h + k0, v), "mn-tr-vert-as-horiz"], [T(h - k0, v), "mn-tr-vert-as-horiz"]];
          return mc({ d, topic: PG, hint: H, fig, stem: `The graph of y = f(x) is shown. The function g is defined by g(x) = f(x) ${sg(k0)}. What is the vertex of the graph of y = g(x)?`, key, wrongs,
            ex: ex(`Adding a constant to f(x) moves the graph up (or down, if the constant is negative) by that amount.`,
              `The vertex of f is ${T(h, v)}; ${k0 > 0 ? "adding" : "subtracting"} ${Math.abs(k0)} moves it to ${key}.`,
              `g(${fmt(h)}) = f(${fmt(h)}) ${sg(k0)} = ${fmt(v + k0)}.`,
              `A number added outside f moves the graph vertically, not sideways.`) });
        }
        if (d === "medium") {
          const h0 = U.ri(1, 4) * choose([1, -1]), k0 = U.ri(1, 4) * choose([1, -1]);
          const key = T(h - h0, v + k0);
          const wrongs = [[T(h + h0, v + k0), "mn-tr-shift-dir"], [T(h - h0, v - k0), "mn-tr-vert-dir"], [T(h + h0, v - k0), "mn-tr-both-dir"]];
          return mc({ d, topic: PG, hint: H, fig, stem: `The graph of y = f(x) is shown. The function g is defined by g(x) = f(x ${sg(h0)}) ${sg(k0)}. What is the vertex of the graph of y = g(x)?`, key, wrongs,
            ex: ex(`f(x + c) moves the graph c units to the left (right if c is negative); adding k outside moves it up by k.`,
              `The vertex of f is ${T(h, v)}. g(x) = f(x ${sg(h0)}) ${sg(k0)} moves it ${Math.abs(h0)} ${h0 > 0 ? "left" : "right"} and ${Math.abs(k0)} ${k0 > 0 ? "up" : "down"}: ${key}.`,
              `g(${fmt(h - h0)}) = f(${fmt(h)}) ${sg(k0)} = ${fmt(v + k0)}, the vertex value.`,
              `The horizontal shift goes against the sign inside the parentheses: x ${sg(h0)} means ${h0 > 0 ? "left" : "right"}.`) });
        }
        // hard: g(x) = −f(x) + k0: extreme value of g.
        const k0 = U.ri(1, 4) * choose([1, -1]);
        const opens = a > 0 ? "min" : "max";
        const gv = -v + k0;
        const stem = `The graph of y = f(x) is shown. The function g is defined by g(x) = −f(x) ${sg(k0)}. What is the ${opens === "min" ? "maximum" : "minimum"} value of g(x)?`;
        const exs = ex(`−f(x) reflects the graph across the x-axis, so a minimum of f becomes a maximum of −f (and the reverse); then add ${fmt(k0)}.`,
          `f has its ${opens === "min" ? "minimum" : "maximum"} ${fmt(v)} at x = ${fmt(h)}, so −f has its ${opens === "min" ? "maximum" : "minimum"} ${fmt(-v)}, and g has ${fmt(-v)} ${sg(k0)} = ${fmt(gv)}.`,
          `g(${fmt(h)}) = −(${fmt(v)}) ${sg(k0)} = ${fmt(gv)}.`,
          `Adding ${fmt(k0)} to f's ${opens === "min" ? "minimum" : "maximum"} without reflecting it first gives ${fmt(v + k0)}.`);
        const wrongs = [[v + k0, "mn-tr-reflect-ignore"], [-v - k0, "mn-tr-order"], [-(v + k0) + 2 * k0 === gv ? v - k0 : -(v + k0), "mn-tr-order"], [h, "mn-tr-x-not-y"]];
        const ok = wrongs.filter(w => w[0] !== gv).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: PG, hint: H, fig, stem, key: fmt(gv), answer: gv, ex: exs, wrongs: ok });
      }
      if (d === "medium" && ri(0, 1) === 0) {
        // Round 5: reflect across the x-axis, then shift (medium).
        const F = choose([{ f: "2^x", neg: "−2^x", ref: "2^(−x)" }, { f: "3^x", neg: "−3^x", ref: "3^(−x)" }, { f: "√x", neg: "−√x", ref: "√(−x)" }, { f: "|x − 2|", neg: "−|x − 2|", ref: "|−x − 2|" }]);
        const k0 = U.ri(1, 6);
        const key = `y = ${F.neg} + ${k0}`;
        const wrongs = [[`y = −(${F.f} + ${k0})`, "mn-tr-order"], [`y = ${F.ref} + ${k0}`, "mn-tr-reflect-axis"], [`y = ${F.neg} − ${k0}`, "mn-tr-vert-dir"]];
        return mc({ d, topic: FN, hint: H, ctx: "ref-" + F.f, stem: `The graph of y = ${F.f} is reflected across the x-axis, and the result is then shifted up ${k0} unit${k0 === 1 ? "" : "s"}. Which equation describes the final graph?`, key, wrongs,
          ex: ex(`Apply the changes in order: reflecting across the x-axis negates y; shifting up then adds to that result.`,
            `Reflect: y = ${F.neg}. Then shift up ${k0}: ${key}.`,
            `the point (0, ${F.f === "2^x" || F.f === "3^x" ? 1 : F.f === "√x" ? 0 : 2}) on the original graph goes to (0, ${fmt(F.f === "2^x" || F.f === "3^x" ? -1 + k0 : F.f === "√x" ? k0 : -2 + k0)}).`,
            `−(${F.f} + ${k0}) shifts first and then reflects, which moves the graph down instead of up; reflecting across the y-axis would replace x with −x instead.`) });
      }
      if (d === "medium") {
        // Words -> equation for |x|, 2^x, √x, x³ (round 5: easy, not served).
        if (true) return null;
        const F = choose([{ f: "|x|", g: (h0, k0) => `|x ${sg(h0)}| ${sg(k0)}`, n: "y = |x|" }, { f: "2^x", g: (h0, k0) => `2^(x ${sg(h0)}) ${sg(k0)}`, n: "y = 2^x" }, { f: "√x", g: (h0, k0) => `√(x ${sg(h0)}) ${sg(k0)}`, n: "y = √x" }, { f: "x³", g: (h0, k0) => `(x ${sg(h0)})³ ${sg(k0)}`, n: "y = x³" }]);
        const L = U.ri(1, 6), D = U.ri(1, 6), left = ri(0, 1) === 1, up = ri(0, 1) === 1;
        const h0 = left ? L : -L, k0 = up ? D : -D;
        const key = `y = ${F.g(h0, k0)}`;
        const wrongs = [[`y = ${F.g(-h0, k0)}`, "mn-tr-shift-dir"], [`y = ${F.g(h0, -k0)}`, "mn-tr-vert-dir"], [`y = ${F.g(k0, h0)}`, "mn-tr-swap"]];
        if (Math.abs(h0) === Math.abs(k0)) return null;
        return mc({ d, topic: FN, hint: H, ctx: F.f, stem: `The graph of ${F.n} is shifted ${L} unit${L > 1 ? "s" : ""} to the ${left ? "left" : "right"} and ${D} unit${D > 1 ? "s" : ""} ${up ? "up" : "down"}. Which equation describes the new graph?`, key, wrongs,
          ex: ex(`A shift of c units left replaces x with x + c; a shift of k units up adds k to the whole expression.`,
            `${L} ${left ? "left" : "right"}: x becomes x ${sg(h0)}. ${D} ${up ? "up" : "down"}: add ${fmt(k0)}. So ${key}.`,
            `the point that was at x = 0 on ${F.n} is now at x = ${fmt(-h0)}, and its y-value changed by ${fmt(k0)}.`,
            `Moving left means adding inside the function, which feels backward; that is the usual mistake.`) });
      }
      // hard (non-figure): a point under g(x) = a·f(x − h) + k (three changes), or substitute and expand.
      if (false) {
        const px = U.ri(-6, 6), py = U.ri(-6, 6), a = choose([-3, -2, -1, 2, 3]), h0 = U.ri(1, 5) * choose([1, -1]), k0 = U.ri(1, 6) * choose([1, -1]);
        if (py === 0) return null;
        const T = (x, y) => `(${fmt(x)}, ${fmt(y)})`;
        const key = T(px + h0, a * py + k0);
        const gTxt = `g(x) = ${a === -1 ? "−" : fmt(a)}f(x ${sg(-h0)}) ${sg(k0)}`;
        const wrongs = [[T(px - h0, a * py + k0), "mn-tr-shift-dir"], [T(px + h0, a * (py + k0)), "mn-tr-order"], [T(px + h0, -a * py + k0), "mn-tr-sign-a"], [T(a * px + h0, py + k0), "mn-tr-stretch-x"], [T(px + h0, py + a + k0), "mn-tr-add-coef"]]
          .filter((w, i, arr) => w[0] !== key && arr.findIndex(z => z[0] === w[0]) === i);
        return mc({ d, topic: FN, hint: H, stem: `The point ${T(px, py)} lies on the graph of y = f(x). The function g is defined by ${gTxt}. Which point must lie on the graph of y = g(x)?`, key, wrongs,
          ex: ex(`Inside the parentheses, x ${sg(-h0)} moves the graph ${Math.abs(h0)} unit${Math.abs(h0) === 1 ? "" : "s"} ${h0 > 0 ? "right" : "left"}; outside, multiply the y-value by ${fmt(a)} first, then add ${fmt(k0)}.`,
            `At x = ${fmt(px + h0)}, g(${fmt(px + h0)}) = ${a === -1 ? "−" : fmt(a)}f(${fmt(px)}) ${sg(k0)} = ${pn(a)}(${fmt(py)}) ${sg(k0)} = ${fmt(a * py + k0)}, so ${key} is on the graph of g.`,
            `substituting x = ${fmt(px + h0)} makes the input to f equal ${fmt(px)}, where f is known.`,
            `Adding ${fmt(k0)} before multiplying by ${fmt(a)} reverses the order; the horizontal shift goes against the sign inside the parentheses.`) });
      }
      if (false) {
        const F = choose([{ f: "2^x", neg: "−2^x", ref: "2^(−x)" }, { f: "3^x", neg: "−3^x", ref: "3^(−x)" }, { f: "√x", neg: "−√x", ref: "√(−x)" }, { f: "|x − 2|", neg: "−|x − 2|", ref: "|−x − 2|" }]);
        const k0 = U.ri(1, 6);
        const key = `y = ${F.neg} + ${k0}`;
        const wrongs = [[`y = −(${F.f} + ${k0})`, "mn-tr-order"], [`y = ${F.ref} + ${k0}`, "mn-tr-reflect-axis"], [`y = ${F.neg} − ${k0}`, "mn-tr-vert-dir"]];
        return mc({ d, topic: FN, hint: H, ctx: "ref-" + F.f, stem: `The graph of y = ${F.f} is reflected across the x-axis, and the result is then shifted up ${k0} unit${k0 === 1 ? "" : "s"}. Which equation describes the final graph?`, key, wrongs,
          ex: ex(`Apply the changes in order: reflecting across the x-axis negates y; shifting up then adds to that result.`,
            `Reflect: y = ${F.neg}. Then shift up ${k0}: ${key}.`,
            `the point (0, ${F.f === "2^x" || F.f === "3^x" ? 1 : F.f === "√x" ? 0 : 2}) on the original graph goes to (0, ${fmt(F.f === "2^x" || F.f === "3^x" ? -1 + k0 : F.f === "√x" ? k0 : -2 + k0)}).`,
            `−(${F.f} + ${k0}) shifts first and then reflects, which moves the graph down instead of up; reflecting across the y-axis would replace x with −x instead.`) });
      }
      const a = U.ri(1, 3), b = U.ri(-8, 8), c = U.ri(-9, 9), s = U.ri(1, 4) * choose([1, -1]);
      if (b === 0) return null;
      // g(x) = f(x − s) with f(x) = a x² + b x + c
      const A = a, B = -2 * a * s + b, C = a * s * s - b * s + c;
      const fx = quad(a, b, c);
      const key = quad(A, B, C);
      // Release fix: the wrong choices form a second pair sharing an x-coefficient, so "the only pair" no longer marks the key.
      const wrongs = [[quad(a, b, c - s), "mn-tr-subtract-output"], [quad(a, b, c + s), "mn-tr-add-output"], [quad(a, B, a * s * s + c), "mn-tr-partial"]];
      const ok = wrongs.filter(w => w[0] !== key).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i);
      if (!distinctExprs([key].concat(ok.map(w => w[0])))) return null;
      return mc({ d, topic: FN, hint: H, stem: `The function f is defined by f(x) = ${fx}. The function g is defined by g(x) = f(x ${sg(-s)}). Which expression is equal to g(x)?`, key, wrongs: ok,
        ex: ex(`Replace every x in f with (x ${sg(-s)}), then expand and collect like terms.`,
          `${tm(a, `x ${sg(-s)}`)}² ${(b) < 0 ? "−" : "+"} ${co(Math.abs(b))}(x ${sg(-s)}) ${sg(c)} = ${quad(a, -2 * a * s, a * s * s)} ${b < 0 ? "−" : "+"} ${co(Math.abs(b))}x ${sg(-b * s)} ${sg(c)} = ${key}.`,
          `g(${fmt(s)}) = ${fmt(A * s * s + B * s + C)}, which equals f(0) = ${fmt(c)}, as it should.`,
          `Substituting into the x² term only, or subtracting ${Math.abs(s)} from the output, changes the graph in the wrong way.`) });
    },
  });

  // ── M11 Function notation and composition ─────────────────────────────────
  const CTXF = [
    { id: "handshake", show: (n) => `H(${n}) = ${n}(${n - 1})/2 = ${n * (n - 1)}/2 = ${n * (n - 1) / 2}`, chk: "each of the n people shakes n − 1 hands, and each handshake is counted twice, which is why the formula divides by 2", whole: true, txt: "If each of n people at a meeting shakes hands once with every other person, the number of handshakes is H(n) = n(n − 1)/2.", f: (n) => n * (n - 1) / 2, ask: (n) => `How many handshakes are there when ${n} people attend?`, r: [6, 30], wrong: [(n) => n * n / 2, "mn-fn-drop-minus"], wrong2: [(n) => n * (n - 1), "mn-fn-drop-half"] },
    { id: "diagonal", show: (n) => `D(${n}) = ${n}(${n - 3})/2 = ${n * (n - 3)}/2 = ${n * (n - 3) / 2}`, chk: "from each vertex, diagonals go to every vertex except itself and its two neighbors (n − 3 of them), and each diagonal is counted twice", whole: true, txt: "The number of diagonals of a polygon with n sides is D(n) = n(n − 3)/2.", f: (n) => n * (n - 3) / 2, ask: (n) => `How many diagonals does a polygon with ${n} sides have?`, r: [6, 20], wrong: [(n) => n * (n - 3), "mn-fn-drop-half"], wrong2: [(n) => (n * n - 3) / 2, "mn-fn-distribute"] },
    { id: "stopping", show: (v) => `d(${v}) = 0.05(${v})² + ${v} = 0.05(${v * v}) + ${v} = ${U.fmt(0.05 * v * v)} + ${v} = ${U.fmt(0.05 * v * v + v)}`, chk: "the squared term grows fastest, so doubling the speed more than doubles the distance", txt: "A driving manual estimates the stopping distance d, in feet, of a car traveling v miles per hour as d(v) = 0.05v² + v.", f: (v) => 0.05 * v * v + v, ask: (v) => `What is the estimated stopping distance, in feet, at ${v} miles per hour?`, r: [20, 70], step: 10, wrong: [(v) => 0.05 * v * 2 + v, "mn-quad-square-as-double"], wrong2: [(v) => Math.pow(0.05 * v, 2) + v, "mn-fn-coef-power"] },
    { id: "frame", show: (s) => `A(${s}) = (${s + 4})² − ${s}² = ${(s + 4) * (s + 4)} − ${s * s} = ${8 * s + 16}`, chk: "the frame is made of four strips around the photo, and (s + 4)² − s² simplifies to 8s + 16", txt: "A square photo with side length s inches is placed in a frame 2 inches wide on every side. The area of the frame alone is A(s) = (s + 4)² − s².", f: (s) => (s + 4) * (s + 4) - s * s, ask: (s) => `What is the area, in square inches, of the frame for a photo with side length ${s} inches?`, r: [4, 15], wrong: [(s) => 16, "mn-sq-no-middle"], wrong2: [(s) => (s + 4) * (s + 4), "mn-fn-drop-term"] },
    { id: "glider", show: (t) => `A(${t}) = 90 + 12(${t}) − 0.5(${t})² = 90 + ${12 * t} − 0.5(${t * t}) = ${U.fmt(90 + 12 * t - 0.5 * t * t)}`, chk: "the altitude first rises and then falls, because the squared term is subtracted", txt: "A club's model for the altitude, in meters, of a weather balloon's sensor package t minutes after it is released is A(t) = 90 + 12t − 0.5t².", f: (t) => 90 + 12 * t - 0.5 * t * t, ask: (t) => `What is the altitude, in meters, of the package ${t} minutes after it is released?`, r: [2, 20], step: 2, wrong: [(t) => 90 + 12 * t - 0.5 * 2 * t, "mn-quad-square-as-double"], wrong2: [(t) => 90 + 12 * t - Math.pow(0.5 * t, 2), "mn-fn-coef-power"] },
    { id: "fall", show: (t) => `d(${t}) = 4.9(${t})² = 4.9 × ${t * t} = ${U.fmt(4.9 * t * t)}`, chk: "the distance grows with the square of the time, so 2 seconds gives 4 times the distance of 1 second", txt: "The distance d, in meters, that a stone has fallen t seconds after it is dropped is d(t) = 4.9t².", f: (t) => 4.9 * t * t, ask: (t) => `How far, in meters, has the stone fallen after ${t} seconds?`, r: [2, 6], wrong: [(t) => 4.9 * t * 2, "mn-quad-square-as-double"], wrong2: [(t) => Math.pow(4.9 * t, 2), "mn-fn-coef-power"] },
    { id: "revenue", show: (p) => `R(${p}) = ${p}(120 − ${10 * p}) = ${p} × ${120 - 10 * p} = ${p * (120 - 10 * p)}`, chk: "revenue is the price times the number of loaves sold, 120 − 10p", txt: "A bakery's daily revenue, in dollars, from selling bread at p dollars a loaf is R(p) = p(120 − 10p).", f: (p) => p * (120 - 10 * p), ask: (p) => `What is the daily revenue, in dollars, at a price of $${p} a loaf?`, r: [3, 9], wrong: [(p) => 120 - 10 * p, "mn-fn-drop-term"], wrong2: [(p) => p * 120 - 10 * p, "mn-fn-distribute"] },
    { id: "tiles", show: (n) => `T(${n}) = ${n}² + 2(${n}) = ${n * n} + ${2 * n} = ${n * n + 2 * n}`, chk: "n² + 2n = n(n + 2), a rectangle of n rows with n + 2 tiles in each row", whole: true, txt: "The number of small tiles needed for a square patio pattern with n rows is T(n) = n² + 2n.", f: (n) => n * n + 2 * n, ask: (n) => `How many tiles are needed for a pattern with ${n} rows?`, r: [5, 25], wrong: [(n) => 2 * n + 2 * n, "mn-quad-square-as-double"], wrong2: [(n) => (n + 2) * (n + 2), "mn-fn-factor-wrong"] },
  ];
  add({
    name: "fn-notation", seed: 20261154, topic: FN, targets: { easy: 116, medium: 80, hard: 0 }, typedShare: 0.4,
    gen(d, wantTyped) {
      const H = "mn-fn-notation";
      if (d === "easy") {
        if (ri(0, 1) === 0) {
          const c = choose(CTXF);
          const n = rstep(c.r[0], c.r[1], c.step || 1);
          const val = dec(c.f(n));
          if (!isInt(val * 100)) return null;
          const wrongs = [[dec(c.wrong[0](n)), c.wrong[1]], [dec(c.wrong2[0](n)), c.wrong2[1]], [dec(c.f(n + 1)), "mn-fn-next-input"]];
          // A count can't be a fraction, so a distractor for a count must be a whole number.
          const ok = wrongs.filter(w => w[0] !== val && isInt(w[0] * 100) && w[0] > 0 && (!c.whole || isInt(w[0]))).map(w => [fmt(w[0]), w[1]]);
          return either(wantTyped, { d, topic: FN, hint: H, ctx: c.id, stem: `${c.txt} ${c.ask(n)}`, key: fmt(val), answer: val, wrongs: ok,
            ex: ex(`Substitute the given value for the variable and follow the order of operations: parentheses and powers first.`,
              `${c.show(n)}.`, `${c.chk}.`,
              `Squaring means multiplying the number by itself, not by 2, and every part of the formula must be kept.`) });
        }
        const a = U.ri(1, 5) * choose([1, -1]), b = U.ri(-9, 9), c = U.ri(-9, 9), x = -U.ri(2, 6);
        const val = a * x * x + b * x + c;
        const fx = quad(a, b, c);
        const wrongs = [[-a * x * x + b * x + c, "mn-fn-neg-square"], [a * x * x - b * x + c, "mn-fn-sign-linear"], [a * 2 * x + b * x + c, "mn-quad-square-as-double"], [Math.pow(a * x, 2) + b * x + c, "mn-fn-coef-power"]];
        const ok = wrongs.filter(w => w[0] !== val).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: FN, hint: H, stem: `The function f is defined by f(x) = ${fx}. What is the value of f(${fmt(x)})?`, key: fmt(val), answer: val, wrongs: ok,
          ex: ex(`Substitute ${fmt(x)} for x, using parentheses, and square before multiplying.`,
            `f(${fmt(x)}) = ${co(a)}(${fmt(x)})² ${(b) < 0 ? "−" : "+"} ${co(Math.abs(b))}(${fmt(x)}) ${sg(c)} = ${fmt(a * x * x)} ${sg(b * x)} ${sg(c)} = ${fmt(val)}.`,
            `(${fmt(x)})² = ${x * x}, a positive number.`,
            `−${Math.abs(x)}² written without parentheses means −(${Math.abs(x)}²); the input is (${fmt(x)}), so its square is +${x * x}.`).replace(/\b1\(/g, "(").replace(/ −1\(/g, " −(") });
      }
      const kind = choose(["comp", "comp", "table", "context", "solve"]);
      if (kind === "comp") {
        const m = U.ri(2, 5) * choose([1, -1]), n = U.ri(-6, 6), p = U.ri(-9, 9), x = U.ri(-4, 4);
        if (p === 0 || p === 9) return null;
        const f = (t) => m * t + n, g = (t) => t * t + p;
        const askFG = ri(0, 1) === 1;
        const val = askFG ? f(g(x)) : g(f(x));
        const stem = `The functions f and g are defined by f(x) = ${lin(m, n)} and g(x) = x² ${sg(p)}. What is the value of ${askFG ? "f(g(" : "g(f("}${fmt(x)}))?`;
        const exs = ex(`Work from the inside out: evaluate the inner function first, then use that output as the input of the outer function.`,
          askFG ? `g(${fmt(x)}) = ${x * x} ${sg(p)} = ${fmt(g(x))}, and f(${fmt(g(x))}) = ${co(m)}(${fmt(g(x))}) ${sg(n)} = ${fmt(val)}.` : `f(${fmt(x)}) = ${co(m)}(${fmt(x)}) ${sg(n)} = ${fmt(f(x))}, and g(${fmt(f(x))}) = (${fmt(f(x))})² ${sg(p)} = ${fmt(val)}.`,
          `the inner value is the outer function's input, so the answer is ${askFG ? "f" : "g"} of ${fmt(askFG ? g(x) : f(x))}.`,
          `${askFG ? "g(f(" : "f(g("}${fmt(x)})) = ${fmt(askFG ? g(f(x)) : f(g(x)))} uses the functions in the other order.`);
        const wrongs = [[askFG ? g(f(x)) : f(g(x)), "mn-fn-comp-order"], [f(x) * g(x), "mn-fn-comp-multiply"], [f(x) + g(x), "mn-fn-comp-add"]];
        const ok = wrongs.filter(w => w[0] !== val).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: FN, hint: H, stem, key: fmt(val), answer: val, ex: exs, wrongs: ok });
      }
      if (kind === "table") {
        const xs = [1, 2, 3, 4, 5];
        const fv = shuf(xs.slice()), gv = shuf(xs.slice());
        const x = choose(xs);
        const val = fv[gv[x - 1] - 1];
        const ft = xs.map((t, i) => `f(${t}) = ${fv[i]}`).join(", "), gt = xs.map((t, i) => `g(${t}) = ${gv[i]}`).join(", ");
        const stem = `For the functions f and g, ${ft}; and ${gt}. What is the value of f(g(${x}))?`;
        const wrongs = [[gv[fv[x - 1] - 1], "mn-fn-comp-order"], [gv[x - 1], "mn-fn-comp-inner"], [fv[x - 1], "mn-fn-comp-skip"]];
        const ok = wrongs.filter(w => w[0] !== val).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: FN, hint: H, ctx: "table", stem, key: fmt(val), answer: val, wrongs: ok,
          ex: ex(`Find g(${x}) first, then look up f of that value.`, `g(${x}) = ${gv[x - 1]}, and f(${gv[x - 1]}) = ${val}.`,
            `the output of g becomes the input of f.`, `g(f(${x})) = ${gv[fv[x - 1] - 1]} reads the functions in the wrong order.`) });
      }
      if (kind === "context") {
        const C = choose([
          { id: "sale", a: "S(p) = 0.8p gives the sale price, in dollars, of an item with list price p dollars", b: "T(s) = 1.05s gives the total cost, in dollars, with sales tax, of an item that costs s dollars", fa: (p) => 0.8 * p, fb: (s) => 1.05 * s, x: [40, 200, 20], ask: (p) => `What is T(S(${p}))?` },
          { id: "temp", a: "c(F) = (5/9)(F − 32) converts a temperature of F degrees Fahrenheit to degrees Celsius", b: "K(x) = x + 273 converts a temperature of x degrees Celsius to kelvins", fa: (F) => 5 / 9 * (F - 32), fb: (Cc) => Cc + 273, x: [32, 212, 9], ask: (F) => `What is K(c(${F}))?` },
          { id: "fuel", a: "g(m) = m/30 gives the gallons of fuel a car uses to drive m miles", b: "c(x) = 3.6x gives the cost, in dollars, of x gallons of fuel", fa: (m) => m / 30, fb: (g) => 3.6 * g, x: [60, 600, 30], ask: (m) => `What is c(g(${m}))?` },
          { id: "paint", a: "A(r) = 2r gives the number of square meters of wall in r rows of tiles", b: "N(A) = 25A gives the number of tiles needed for A square meters", fa: (r) => 2 * r, fb: (A) => 25 * A, x: [3, 20, 1], ask: (r) => `What is N(A(${r}))?` },
        ]);
        const x = rstep(...C.x);
        const val = dec(C.fb(C.fa(x)));
        if (!isInt(val * 100) || !isInt(C.fa(x) * 100)) return null;
        const wrongs = [[dec(C.fa(C.fb(x))), "mn-fn-comp-order"], [dec(C.fa(x)), "mn-fn-comp-inner"], [dec(C.fb(x)), "mn-fn-comp-skip"]];
        const ok = wrongs.filter(w => w[0] !== val && isInt(w[0] * 100)).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: FN, hint: H, ctx: C.id, stem: `The function ${C.a}. The function ${C.b}. ${C.ask(x)}`, key: fmt(val), answer: val, wrongs: ok,
          ex: ex(`Evaluate the inner function first; its output is the input of the outer function.`,
            `The inner value is ${fmt(dec(C.fa(x)))}, and the outer function turns it into ${fmt(val)}.`,
            `the units match: the inner function's output is exactly the kind of input the outer function takes.`,
            `Applying the functions in the other order, or stopping after the inner one, gives a different number.`) });
      }
      // solve f(a) = value, a > 0
      // f(x) = c·x² − k (non-monic, subtracted constant).
      const cf = choose([2, 3, 5]), k = U.ri(3, 30), sq = U.ri(2, 9), val = cf * sq * sq - k;
      const stem = `The function f is defined by f(x) = ${cf}x² − ${k}. If f(a) = ${fmt(val)} and a > 0, what is the value of a?`;
      const wrongs = [[sq * sq, "mn-nosqrt"], [isInt(Math.sqrt((val - k) / cf)) ? Math.sqrt((val - k) / cf) : null, "mn-fn-add-not-subtract"], [-sq, "mn-fn-ignore-condition"], [isInt(Math.sqrt(val + k)) ? Math.sqrt(val + k) : null, "mn-fn-skip-coef"], [(val + k) / cf, "mn-nosqrt"]];
      const ok = wrongs.filter(w => w[0] !== null && w[0] !== sq).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: FN, hint: H, ctx: "solve", stem, key: fmt(sq), answer: sq, wrongs: ok,
        ex: ex(`Set the expression equal to the output and undo the operations: add ${k}, divide by ${cf}, then take the square root.`, `${cf}a² − ${k} = ${fmt(val)}, so ${cf}a² = ${val + k}, a² = ${sq * sq} and a = ${sq} (a > 0).`,
          `f(${sq}) = ${cf}(${sq * sq}) − ${k} = ${fmt(val)}.`, `a² = ${sq * sq} has two solutions, ±${sq}; the condition a > 0 picks ${sq}.`) });
    },
  });

  return { fams };
};
