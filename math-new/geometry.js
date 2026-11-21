/*
 * Geometry and Trigonometry families (brief G1-G6) and the box-plot / dot-plot
 * family (brief P4). Template author: xp-content-author, 2026-11-20. Original
 * templates written from the skill statements. Figures are drawn from the
 * item's own numbers with figures.js "geo" primitives; every figure's alt text
 * states the numbers it shows, so screen readers and tests/fig-content-check.js
 * can read them.
 */
"use strict";

module.exports = function (U) {
  const { ri, choose, shuf, fmt, fr, co, terms, sg, pn, ex, mc, typed, either, rstep, isInt, dec, gcd } = U;
  const GE = "geometry", GF = "geo-figures", DD = "data-displays";
  const fams = [];
  const add = (f) => fams.push(Object.assign({ domain: "Geometry and Trigonometry" }, f));
  const tail = (l) => (l.length > 1 ? [l[0]].concat(shuf(l.slice(1))) : l);
  const r1 = (x) => Math.round(x * 10) / 10;
  // c√r in simplest form ("5√3", "√2", "12").
  function rad(c, r) {
    if (r === 1) return fmt(c);
    let k = 1, rr = r;
    for (let f = 2; f * f <= rr; f++) while (rr % (f * f) === 0) { rr /= f * f; k *= f; }
    const cc = c * k;
    if (rr === 1) return fmt(cc);
    return (cc === 1 ? "" : fmt(cc)) + "√" + rr;
  }
  // Coefficients of π with thousands separators ("2,916π").
  const piT = (n, d) => piT0(n, d).replace(/^(−?)(\d{4,})/, (m0, sg0, num) => sg0 + fmt(+num));
  const piT0 = (n, d) => { const t = fr(n, d || 1); return t === "1" ? "π" : t === "−1" ? "−π" : /\//.test(t) ? t.replace(/^(−?)(\d+)\/(\d+)$/, (m0, s0, a, b) => s0 + (a === "1" ? "" : a) + "π/" + b) : t + "π"; };

  // ── G1 Circle equations in the xy-plane ───────────────────────────────────
  add({
    name: "circle-eq", seed: 20261170, topic: GE, targets: { easy: 0, medium: 60, hard: 80 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const H = "mn-circle-eq";
      const h = U.ri(-8, 8), k = U.ri(-8, 8), r = U.ri(2, 10);
      if (h === 0 || k === 0) return null;
      const std = `(x ${sg(-h)})² + (y ${sg(-k)})² = ${r * r}`.replace("(x )", "x").replace("(y )", "y");
      const D = -2 * h, E = -2 * k, F = h * h + k * k - r * r;
      const gen0 = `${terms([[1, "x²"], [1, "y²"], [D, "x"], [E, "y"], [F, ""]])} = 0`;
      const P = (a, b) => `(${fmt(a)}, ${fmt(b)})`;
      // Round 5 (2026-11-21): mediums take two steps (a distance or midpoint, or one completed
      // square); reading r or the center off the standard form is retired.
      const kind = d === "medium" ? choose(["throughPt", "oneVar", "oneVar", "diameterR"]) : choose(["radiusGen", "radiusGen", "centerGen", "pointOn", "diameter"]);
      const fixq = (t) => t.replace("(x )", "x").replace("(y )", "y");
      if (kind === "throughPt") {
        const [u, w] = choose([[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6], [0, 5], [5, 0], [0, 7]]);
        const px = h + u * choose([1, -1]), py = k + w * choose([1, -1]);
        const R2 = u * u + w * w, R = Math.sqrt(R2);
        const E2 = (x0, y0, rr) => fixq(`(x ${sg(-x0)})² + (y ${sg(-y0)})² = ${rr}`);
        const key = E2(h, k, R2);
        const wrongs = [[E2(h, k, R), "mn-circ-r-not-r2"], [E2(-h, -k, R2), "mn-circ-center-sign"], [E2(px, py, R2), "mn-circ-point-center"], [E2(h, k, (u + w) * (u + w)), "mn-circ-add-legs"]];
        return mc({ d, topic: GE, hint: H, stem: `A circle in the xy-plane has its center at ${P(h, k)} and passes through the point ${P(px, py)}. Which equation represents the circle?`, key, wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`The radius is the distance from the center to any point on the circle; then use (x − h)² + (y − k)² = r².`,
            `r² = (${fmt(px)} − ${pn(h)})² + (${fmt(py)} − ${pn(k)})² = ${u * u} + ${w * w} = ${R2}, so the circle is ${key}.`,
            `substituting ${P(px, py)} into ${key} gives ${u * u} + ${w * w} = ${R2}.`,
            `The right side is r² = ${R2}, not r = ${R}; and the center is ${P(h, k)}, not the point on the circle.`) });
      }
      if (kind === "oneVar") {
        // Only one variable needs a completed square: x² + y² + Dx = c (or the y version).
        const inX = ri(0, 1) === 1;
        const c0 = r * r - h * h;
        if (c0 === 0) return null;
        const eqTxt = inX ? `x² ${sg(D)}x + y² = ${fmt(c0)}` : `x² + y² ${sg(D)}y = ${fmt(c0)}`;
        const cen = inX ? P(h, 0) : P(0, h);
        if (ri(0, 1) === 0) {
          const stem = `In the xy-plane, the graph of  ${eqTxt}  is a circle. What is the radius of the circle?`;
          const wrongs = [[r * r, "mn-circ-r2"], [c0 > 0 && isInt(Math.sqrt(c0)) ? Math.sqrt(c0) : null, "mn-circ-forgot-add"], [Math.abs(c0), "mn-circ-constant"], [2 * r, "mn-circ-diameter"], [isInt(Math.sqrt(Math.abs(c0 - h * h))) && c0 - h * h !== 0 ? Math.sqrt(Math.abs(c0 - h * h)) : null, "mn-circ-subtract-square"]];
          const ok = wrongs.filter(w => w[0] !== null && w[0] !== r && w[0] > 0).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
          return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(r), answer: r, wrongs: ok,
            ex: ex(`Complete the square in ${inX ? "x" : "y"}, adding the same number to both sides, then read r² from the right side.`,
              `${inX ? "x" : "y"}² ${sg(D)}${inX ? "x" : "y"} + ${h * h} = (${inX ? "x" : "y"} ${sg(-h)})², so the equation becomes ${inX ? `(x ${sg(-h)})² + y²` : `x² + (y ${sg(-h)})²`} = ${fmt(c0)} + ${h * h} = ${r * r}, and r = ${r}.`,
              `${r}² = ${r * r}.`, `The ${h * h} added to complete the square must be added to the right side too; leaving it out, or reporting r² = ${r * r}, are the usual errors.`) });
        }
        const other = inX ? [P(-h, 0), "mn-circ-center-sign"] : [P(0, -h), "mn-circ-center-sign"];
        const wrongs = [other, [inX ? P(D, 0) : P(0, D), "mn-circ-no-half"], [inX ? P(0, h) : P(h, 0), "mn-circ-swap"], [inX ? P(h, h) : P(h, h), "mn-circ-both-coords"]].filter(w => w[0] !== cen);
        return mc({ d, topic: GE, hint: H, stem: `In the xy-plane, the graph of  ${eqTxt}  is a circle. What are the coordinates of its center?`, key: cen, wrongs,
          ex: ex(`Complete the square in ${inX ? "x" : "y"}; the variable without a linear term is centered at 0.`,
            `${inX ? "x" : "y"}² ${sg(D)}${inX ? "x" : "y"} = (${inX ? "x" : "y"} ${sg(-h)})² − ${h * h}, so the center is ${cen}.`,
            `the ${inX ? "x" : "y"}-coordinate of the center is half the coefficient ${fmt(D)} with the opposite sign: ${fmt(h)}.`,
            `Using ${fmt(D)} without halving it doubles the distance from the axis; and the other coordinate is 0 because there is no ${inX ? "y" : "x"}-term.`) });
      }
      if (kind === "diameterR") {
        const a0 = [U.ri(-8, 8), U.ri(-8, 8)];
        const [u, w] = choose([[3, 4], [6, 8], [5, 12], [8, 6], [0, 10], [12, 5], [4, 3], [8, 15]]);
        const b0 = [a0[0] + 2 * u * choose([1, -1]), a0[1] + 2 * w * choose([1, -1])];
        const rr = Math.hypot(u, w);
        const stem = `In the xy-plane, the points ${P(a0[0], a0[1])} and ${P(b0[0], b0[1])} are the endpoints of a diameter of a circle. What is the radius of the circle?`;
        const wrongs = [[2 * rr, "mn-circ-diameter"], [rr * rr, "mn-circ-r2"], [u + w, "mn-circ-add-legs"], [2 * (u + w), "mn-circ-add-legs-diameter"]];
        const ok = wrongs.filter(w2 => w2[0] !== rr).filter((w2, i, arr) => arr.findIndex(z => z[0] === w2[0]) === i).map(w2 => [fmt(w2[0]), w2[1]]);
        return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(rr), answer: rr, wrongs: ok,
          ex: ex(`Find the length of the diameter with the distance formula, then halve it.`,
            `The diameter is √(${2 * u}² + ${2 * w}²) = ${2 * rr}, so the radius is ${rr}.`,
            `the center (${fmt((a0[0] + b0[0]) / 2)}, ${fmt((a0[1] + b0[1]) / 2)}) is ${rr} from each endpoint: √(${u}² + ${w}²) = ${rr}.`,
            `The distance between the endpoints is the diameter, not the radius; and distances combine with the Pythagorean theorem, not by adding the changes in x and y.`) });
      }
      if (kind === "radiusGen" || kind === "centerGen") {
        if (kind === "centerGen") {
          return mc({ d, topic: GE, hint: H, stem: `In the xy-plane, the graph of  ${gen0}  is a circle. What are the coordinates of its center?`, key: P(h, k),
            wrongs: [[P(-h, -k), "mn-circ-center-sign"], [P(D, E), "mn-circ-no-half"], [P(-D, -E), "mn-circ-no-half"], [P(h, -k), "mn-circ-center-one-sign"]].filter(w => w[0] !== P(h, k)),
            ex: ex(`Complete the square in x and in y to rewrite the equation as (x − h)² + (y − k)² = r².`,
              `x² ${sg(D)}x = (x ${sg(-h)})² − ${h * h} and y² ${sg(E)}y = (y ${sg(-k)})² − ${k * k}, so the equation is ${std} and the center is ${P(h, k)}.`,
              `the center's x-coordinate is half the x-coefficient with the opposite sign: −(${fmt(D)})/2 = ${fmt(h)}.`, `Using the coefficients ${fmt(D)} and ${fmt(E)} without halving them doubles the distance from the origin.`) });
        }
        const stem = `In the xy-plane, the graph of  ${gen0}  is a circle. What is the radius of the circle?`;
        const wrongs = [[r * r, "mn-circ-r2"], [isInt(Math.sqrt(Math.abs(F))) && F !== -r * r ? Math.sqrt(Math.abs(F)) : null, "mn-circ-forgot-add"], [Math.abs(F), "mn-circ-constant"], [2 * r, "mn-circ-diameter"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] !== r && w[0] > 0).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(r), answer: r, wrongs: ok,
          ex: ex(`Complete the square in x and in y, move the constants to the right, and take the square root.`,
            `(x ${sg(-h)})² − ${h * h} + (y ${sg(-k)})² − ${k * k} ${sg(F)} = 0, so (x ${sg(-h)})² + (y ${sg(-k)})² = ${h * h} + ${k * k} ${sg(-F)} = ${r * r}, and r = ${r}.`,
            `${r}² = ${r * r} = ${h * h + k * k} ${sg(-F)}.`,
            `The squares added to complete the square (${h * h} and ${k * k}) must also be added to the right side; leaving them out, or reporting r² = ${r * r}, are the common errors.`) });
      }
      if (kind === "pointOn") {
        // Which point lies on the circle? Points from a Pythagorean offset.
        const trip = choose([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]);
        const R = trip[2];
        const g2 = `${terms([[1, "x²"], [1, "y²"], [-2 * h, "x"], [-2 * k, "y"], [h * h + k * k - R * R, ""]])} = 0`;
        const key = P(h + trip[0], k + trip[1]);
        const wrongs = [[P(h + trip[0], k - trip[1] + 1), "mn-circ-near"], [P(-h + trip[0], -k + trip[1]), "mn-circ-center-sign"], [P(h + R, k + R), "mn-circ-both-r"]];
        const onC = (x, y) => (x - h) * (x - h) + (y - k) * (y - k) === R * R;
        if (onC(h + trip[0], k - trip[1] + 1) || onC(-h + trip[0], -k + trip[1])) return null;
        return mc({ d, topic: GE, hint: H, stem: `In the xy-plane, the graph of  ${g2}  is a circle. Which of the following points lies on the circle?`, key, wrongs,
          ex: ex(`Rewrite the equation in center-radius form, then check which point is exactly one radius from the center.`,
            `Completing the squares gives (x ${sg(-h)})² + (y ${sg(-k)})² = ${R * R}: center ${P(h, k)}, radius ${R}. The point ${key} is ${trip[0]} across and ${trip[1]} up from the center, and ${trip[0]}² + ${trip[1]}² = ${R * R}.`,
            `substitute ${key} into the original equation: it gives 0.`,
            `A point ${R} units across and ${R} units up is ${R}√2 units away, too far to be on the circle.`) });
      }
      // diameter: endpoints given; find the equation or the radius
      const a = [U.ri(-8, 8), U.ri(-8, 8)];
      const trip = choose([[3, 4], [6, 8], [5, 12], [8, 6], [0, 10], [12, 5]]);
      const b = [a[0] + 2 * trip[0], a[1] + 2 * trip[1]];
      const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, rr = Math.hypot(trip[0], trip[1]);
      const stem = `In the xy-plane, the points ${P(a[0], a[1])} and ${P(b[0], b[1])} are the endpoints of a diameter of a circle. Which equation represents the circle?`;
      const E2 = (x, y, R2) => `(x ${sg(-x)})² + (y ${sg(-y)})² = ${R2}`.replace("(x )", "x").replace("(y )", "y");
      const key = E2(cx, cy, rr * rr);
      const wrongs = [[E2(cx, cy, 4 * rr * rr), "mn-circ-diameter-sq"], [E2(a[0], a[1], 4 * rr * rr), "mn-circ-endpoint-center"], [E2(-cx, -cy, rr * rr), "mn-circ-center-sign"]];
      return mc({ d, topic: GE, hint: H, stem, key, wrongs: wrongs.filter(w => w[0] !== key),
        ex: ex(`The center is the midpoint of the diameter, and the radius is half the diameter's length.`,
          `Midpoint: ${P(cx, cy)}. Half the diameter: √(${trip[0]}² + ${trip[1]}²) = ${rr}, so r² = ${rr * rr} and the circle is ${key}.`,
          `both endpoints satisfy the equation: for ${P(a[0], a[1])}, ${trip[0] * trip[0]} + ${trip[1] * trip[1]} = ${rr * rr}.`,
          `Using the whole diameter as the radius makes r² four times too big.`) });
    },
  });

  // ── G2 Radians, arc length and sectors ───────────────────────────────────
  // Round 5 (2026-11-21): every served kind takes two steps (a conversion plus a formula, or a
  // formula used backward), and each kind has named errors on both sides of the key so its
  // rank varies. The one-step reads (degrees to radians, s = rθ with θ in radians) are retired.
  add({
    name: "radians", seed: 20261171, topic: GE, targets: { easy: 0, medium: 40, hard: 50 }, typedShare: 0.25,
    gen(d, wantTyped) {
      const H = "mn-radians";
      // Round 6: θ = s/r alone plays easy (retired); hard sectors skip θ = π (a semicircle).
      const kind = d === "medium" ? choose(["arcDeg", "arcDeg", "sectorDeg", "degFromArc"]) : choose(["sector", "perim", "areaToArc", "areaToArc"]);
      const angs = [[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [1, 1], [5, 4], [4, 3], [3, 2], [5, 3], [7, 6], [7, 4]];
      const uniq = (ws, key) => ws.filter(w => w[0] !== key).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i);
      if (kind === "arcDeg") {
        // Arc length from an angle in degrees: convert (or take the fraction of the circumference).
        const D = choose([20, 30, 40, 45, 60, 72, 80, 90, 100, 120, 135, 150, 160, 210, 225, 240, 270, 300]), r = choose([3, 4, 5, 6, 8, 9, 10, 12, 15, 18]);
        const kn = r * D, kd = 180;
        const key = piT(kn, kd);
        const wrongs = [[fr(kn, kd), "mn-rad-drop-pi"], [piT(D, 180), "mn-rad-angle-only"], [piT(kn, 360), "mn-rad-half-turn"],
          [piT(2 * kn, kd), "mn-rad-diameter"], [piT(r * r * D, 360), "mn-rad-area"], [fmt(r * D), "mn-rad-degrees-as-radians"]];
        return mc({ d, topic: GE, hint: H, stem: `A circle has a radius of ${r} centimeters. What is the length, in centimeters, of the arc intercepted by a central angle of ${D}°?`, key, wrongs: uniq(wrongs, key),
          ex: ex(`Convert the angle to radians (multiply by π/180), then use s = rθ; or take ${D}/360 of the circumference.`,
            `${D}° = ${piT(D, 180)} radians, so s = ${r} × ${piT(D, 180)} = ${key}.`,
            `the circumference is 2π(${r}) = ${piT(2 * r)}, and ${fr(D, 360)} of it is ${key}.`,
            `s = rθ needs θ in radians; multiplying the radius by ${D} treats degrees as radians, and r²θ/2 is the sector's area, not the arc.`) });
      }
      if (kind === "sectorDeg") {
        const D = choose([30, 40, 45, 60, 72, 80, 90, 120, 135, 150, 240, 270]), r = choose([3, 4, 5, 6, 8, 9, 10, 12]);
        const key = piT(D * r * r, 360);
        const wrongs = [[piT(D * r, 180), "mn-rad-arc-not-area"], [fr(D * r * r, 360), "mn-rad-drop-pi"], [piT(D * r, 360), "mn-rad-no-square"],
          [piT(D * r * r, 180), "mn-rad-sector-180"], [piT(4 * D * r * r, 360), "mn-rad-diameter"]];
        return mc({ d, topic: GE, hint: H, stem: `A circle has a radius of ${r} inches. What is the area, in square inches, of a sector of the circle with a central angle of ${D}°?`, key, wrongs: uniq(wrongs, key),
          ex: ex(`A sector with central angle ${D}° is ${D}/360 of the whole circle, so its area is (${D}/360) × πr².`,
            `The circle's area is π(${r})² = ${piT(r * r)}, and ${fr(D, 360)} of it is ${key}.`,
            `in radians, (1/2)r²θ = (1/2)(${r * r})(${piT(D, 180)}) = ${key}.`,
            `A full turn is 360°, not 180°; and (${D}/180)πr is the arc's length, not the sector's area.`) });
      }
      if (kind === "findAngle") {
        const [n, dd] = choose(angs), r = choose([3, 4, 5, 6, 8, 9, 10, 12]);
        const s = piT(n * r, dd);
        const stem = `In a circle with radius ${r}, an arc has length ${s}. What is the measure, in radians, of the central angle that intercepts the arc?`;
        const key = piT(n, dd);
        const wrongs = [[piT(n * r * r, dd), "mn-rad-multiply-r"], [piT(n, dd * r), "mn-rad-divide-r2"], [piT(n * r, dd), "mn-rad-arc-as-angle"],
          [fr(n, dd), "mn-rad-drop-pi"], [fr(n, 2 * dd), "mn-rad-fraction-not-angle"], [fmt(180 * n / dd), "mn-rad-degrees-not-radians"]].filter(w => U.numOf(w[0]) !== null);
        return mc({ d, topic: GE, hint: H, stem, key, wrongs: uniq(wrongs, key),
          ex: ex(`From s = rθ, θ = s/r: divide the arc length by the radius.`, `θ = ${s} ÷ ${r} = ${key}.`, `${r} × ${key} = ${s}.`,
            `The question asks for radians; ${fmt(180 * n / dd)} is the same angle in degrees, and ${fr(n, 2 * dd)} is the fraction of the full circle, not the angle.`) });
      }
      if (kind === "degFromArc") {
        // Arc length kπ and radius r: the angle in degrees (θ = s/r, then convert).
        const r = choose([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20]), k = U.ri(1, 2 * r - 1);
        const deg = 180 * k / r;
        if (!isInt(deg) || deg >= 360 || deg < 15) return null;
        const stem = `In a circle with a radius of ${r} meters, an arc has a length of ${piT(k)} meters. What is the measure, in degrees, of the central angle that intercepts the arc?`;
        const wrongs = [[fr(k, r), "mn-rad-coef-only"], [dec(90 * k / r), "mn-rad-half-turn"], [dec(360 * k / r), "mn-rad-360"], [180 * k * r, "mn-rad-multiply-r"]]
          .filter(w => typeof w[0] !== "number" || isInt(w[0] * 100)).map(w => [typeof w[0] === "number" ? fmt(w[0]) : w[0], w[1]]);
        return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(deg), answer: deg, wrongs: uniq(wrongs, fmt(deg)),
          ex: ex(`Find the angle in radians with θ = s/r, then convert to degrees by multiplying by 180/π.`,
            `θ = ${piT(k)} ÷ ${r} = ${piT(k, r)} radians, and ${piT(k, r)} × 180/π = ${fmt(deg)}°.`,
            `${fmt(deg)}/360 of the circumference 2π(${r}) = ${piT(2 * r)} is ${piT(k)}.`,
            `π radians is half a turn, 180°; stopping at ${fr(k, r)} gives the coefficient of π, not the angle.`) });
      }
      if (kind === "sector") {
        const [n, dd] = choose(angs.filter(a => a[0] / a[1] < 2 && a[0] !== a[1])), r = choose([3, 4, 5, 6, 8, 10, 12]);
        const key = piT(n * r * r, 2 * dd);
        const wrongs = [[piT(n * r, dd), "mn-rad-arc-not-area"], [piT(n * r, 2 * dd), "mn-rad-half-arc"], [piT(r * r * n, 360 * dd), "mn-rad-degree-formula"],
          [piT(n * r * r, dd), "mn-rad-no-half"], [piT(4 * n * r * r, 2 * dd), "mn-rad-diameter"]];
        const stem = `A sector of a circle with a diameter of ${2 * r} has a central angle of ${piT(n, dd)} radians. What is the area of the sector?`;
        return mc({ d, topic: GE, hint: H, stem, key, wrongs: uniq(wrongs, key),
          ex: ex(`Halve the diameter to get the radius; the sector is θ/(2π) of the circle, so its area is (1/2)r²θ.`, `r = ${r}, so (1/2)(${r})²(${piT(n, dd)}) = ${key}.`, `the whole circle's area is ${piT(r * r)}, and ${fr(n, 2 * dd)} of it is ${key}.`,
            `Using the diameter ${2 * r} as the radius makes the area 4 times too big; rθ is the arc length, and forgetting the 1/2 doubles the area.`) });
      }
      if (kind === "perim") {
        const [n, dd] = choose(angs.filter(a => a[0] / a[1] < 1)), r = choose([3, 4, 6, 9, 12]);
        const arcN = n * r;
        const stem = `A sector has radius ${r} and a central angle of ${piT(n, dd)} radians. What is the perimeter of the sector, including its two radii?`;
        const key = `${2 * r} + ${piT(arcN, dd)}`;
        const wrongs = [[piT(arcN, dd), "mn-rad-arc-only"], [`${r} + ${piT(arcN, dd)}`, "mn-rad-one-radius"], [`${2 * r} + ${piT(n * r * r, 2 * dd)}`, "mn-rad-area"],
          [`${2 * r} + ${piT(2 * arcN, dd)}`, "mn-rad-diameter-arc"], [`${2 * r} + ${piT(2 * r)}`, "mn-rad-full-circle"]];
        return mc({ d, topic: GE, hint: H, stem, key, wrongs: uniq(wrongs, key),
          ex: ex(`A sector's perimeter is two radii plus the arc, and the arc is rθ.`, `2(${r}) + ${r} × ${piT(n, dd)} = ${key}.`, `the arc ${piT(arcN, dd)} is about ${fmt(Math.round(arcN / dd * Math.PI * 10) / 10)}, so the perimeter is about ${fmt(Math.round((2 * r + arcN / dd * Math.PI) * 10) / 10)}.`,
            `The arc alone leaves out the two straight edges; the whole circumference ${piT(2 * r)} is the boundary of the full circle, not of the sector.`) });
      }
      // areaToArc (hard): the area of a sector-shaped region and its radius give the arc (s = 2A/r).
      const C = choose([
        { id: "sprinkler", txt: (r, A) => `A lawn sprinkler waters a sector-shaped region with a radius of ${r} feet and an area of ${fmt(A)} square feet. What is the length, in feet, of the curved outer edge of the watered region?` },
        { id: "fan", txt: (r, A) => `A paper fan opens into a sector of a circle with a radius of ${r} centimeters. The open fan covers an area of ${fmt(A)} square centimeters. What is the length, in centimeters, of the fan's curved edge?` },
        { id: "pizza", txt: (r, A) => `A slice of a large flatbread is a sector of a circle with a radius of ${r} inches and an area of ${fmt(A)} square inches. What is the length, in inches, of the slice's curved crust edge?` },
        { id: "lamp", txt: (r, A) => `A floodlight lights a sector-shaped patch of ground with a radius of ${r} meters and an area of ${fmt(A)} square meters. What is the length, in meters, of the curved edge of the lit patch?` },
      ]);
      const r = choose([6, 8, 10, 12, 15, 16, 20, 24]), th = choose([0.6, 0.8, 1.2, 1.5, 1.8, 2, 2.4]);
      const A = dec(r * r * th / 2), s = dec(r * th);
      if (!isInt(A * 10) || !isInt(s * 10)) return null;
      const wrongs = [[dec(A / r), "mn-rad-area-no-double"], [th, "mn-rad-angle-not-arc"], [dec(Math.round(r * th * Math.PI / 180 * 100) / 100), "mn-rad-as-degrees"],
        [dec(s + 2 * r), "mn-rad-perimeter-not-arc"], [dec(2 * s), "mn-rad-diameter"]].filter(w => w[0] > 0 && w[0] !== s && isInt(w[0] * 100)).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem: C.txt(r, A), key: fmt(s), answer: s, wrongs: uniq(wrongs, fmt(s)),
        ex: ex(`Use the area to find the angle in radians, A = (1/2)r²θ, then the arc s = rθ (together, s = 2A/r).`,
          `${fmt(A)} = (1/2)(${r})²θ gives θ = ${fmt(2 * A)} ÷ ${r * r} = ${fmt(th)} radians, so s = ${r} × ${fmt(th)} = ${fmt(s)}.`,
          `(1/2)(${r})(${fmt(s)}) = ${fmt(A)}: a sector's area is half the radius times the arc.`,
          `Stopping at θ = ${fmt(th)} gives the angle, not the length; dividing the area by the radius forgets the 2 in A = (1/2)rs.`) });
    },
  });

  // ── G4 Complementary angles and trig ratios in context ───────────────────
  // Round 5 (2026-11-21): mediums need the third side first (Pythagorean theorem, then a ratio);
  // hards scale a triangle from one ratio and a side, or use sin x = cos y for acute angles
  // without being told the angles belong to one right triangle. One-step reads are retired.
  const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [6, 8, 10], [12, 16, 20]];
  add({
    name: "trig-ratios", seed: 20261172, topic: GE, targets: { easy: 0, medium: 50, hard: 50 }, typedShare: 0.25,
    gen(d, wantTyped) {
      const H = "mn-trig";
      const [a0, b0, c] = choose(TRI);
      // Either leg may be the one opposite P.
      const [a, b] = ri(0, 1) ? [a0, b0] : [b0, a0];
      const uniq = (ws, key) => ws.filter(w => w[0] !== null && w[0] !== key).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i);
      const kind = d === "medium" ? choose(["fromOne", "fromOne", "ramp2", "ladder2"]) : choose(["compVar", "areaFrom", "tanScaled", "tanScaled"]);
      if (kind === "fromOne") {
        const f = choose(["sin", "cos"]);
        const v = f === "sin" ? fr(a, c) : fr(b, c);
        const askQ = ri(0, 1) === 1;
        const stem = `In right triangle PQR, angle R is a right angle and ${f} P = ${v}. What is the value of tan ${askQ ? "Q" : "P"}?`;
        const key = askQ ? fr(b, a) : fr(a, b);
        const wrongs = askQ
          ? [[fr(a, b), "mn-trig-tan-other-angle"], [f === "sin" ? fr(c, a) : fr(c, b), "mn-trig-recip"], [fr(b, c), "mn-trig-cos-not-tan"], [fr(a, c), "mn-trig-sin-not-tan"], [fr(a + b, a), "mn-trig-sum-legs-q"]]
          : [[fr(b, a), "mn-trig-tan-recip"], [f === "sin" ? fr(b, c) : fr(a, c), "mn-trig-other-ratio"], [fr(a, a + b), "mn-trig-sum-legs"], [fr(c, b), "mn-trig-hyp-over-adj"], [fr(c, a), "mn-trig-recip"]];
        return either(wantTyped, { d, topic: GE, hint: H, stem, key, answer: askQ ? [b, a] : [a, b], wrongs: uniq(wrongs, key),
          ex: ex(`Sketch the triangle from the given ratio, find the third side with the Pythagorean theorem, then form the tangent (opposite ÷ adjacent) for the angle asked about.`,
            `${f} P = ${v} gives ${f === "sin" ? `the side opposite P as ${a} and the hypotenuse as ${c}` : `the side adjacent to P as ${b} and the hypotenuse as ${c}`}; the third side is √(${c}² − ${f === "sin" ? a : b}²) = ${f === "sin" ? b : a}. ${askQ ? `The side opposite Q is the one adjacent to P, so tan Q = ${b}/${a} = ${key}.` : `tan P = ${a}/${b} = ${key}.`}`,
            `${a}² + ${b}² = ${c}².`, askQ ? `tan Q is the reciprocal of tan P; using tan P answers for the wrong angle.` : `tan P is opposite over adjacent; flipping it gives tan Q instead.`) });
      }
      if (kind === "ramp2") {
        const k = choose([0.1, 0.2, 0.5, 1, 2]);
        const rise = dec(a * k), hyp = dec(c * k), run = dec(b * k);
        const C = choose([{ id: "ramp2", t: `A straight ramp is ${fmt(hyp)} meters long and rises ${fmt(rise)} meters from bottom to top.`, q: "it makes with the horizontal", obj: "ramp" },
          { id: "slide2", t: `A straight slide is ${fmt(hyp)} feet long, and its top is ${fmt(rise)} feet above the ground.`, q: "it makes with the ground", obj: "slide" },
          { id: "cable", t: `A cable ${fmt(hyp)} meters long runs straight from the top of a ${fmt(rise)}-meter pole to a stake in level ground.`, q: "the cable makes with the ground", obj: "cable" }]);
        const key = fr(a, b);
        const wrongs = [[fr(a, c), "mn-trig-sin-not-tan"], [fr(b, a), "mn-trig-tan-recip"], [fr(b, c), "mn-trig-cos-not-tan"], [fr(a, c - a), "mn-trig-subtract-sides"], [fr(c, b), "mn-trig-hyp-over-adj"]];
        return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem: `${C.t} What is the tangent of the angle ${C.q}?`, key, answer: [a, b], wrongs: uniq(wrongs, key),
          ex: ex(`The tangent needs the horizontal run, which isn't given: find it with the Pythagorean theorem first.`, `run = √(${fmt(hyp)}² − ${fmt(rise)}²) = ${fmt(run)}, so tan = ${fmt(rise)} ÷ ${fmt(run)} = ${key}.`,
            `${fmt(rise)}² + ${fmt(run)}² = ${fmt(hyp)}².`, `Dividing the rise by the length of the ${C.obj} gives the sine, not the tangent.`) });
      }
      if (kind === "ladder2") {
        // The ratio is for one leg; the question asks for the other leg.
        const C = choose([
          { id: "ladder", txt: (L, cv) => `A ${L}-foot ladder leans against a vertical wall. The cosine of the angle between the ladder and the level ground is ${cv}. How high, in feet, up the wall does the ladder reach?`, f: "cos" },
          { id: "kite", txt: (L, cv) => `A kite string ${L} meters long is pulled tight. The sine of the angle the string makes with the level ground is ${cv}. What is the horizontal distance, in meters, from the person holding the string to the point directly below the kite?`, f: "sin" },
          { id: "roof", txt: (L, cv) => `A roof rafter is ${L} feet long. The cosine of the angle between the rafter and the horizontal ceiling joist is ${cv}. How high, in feet, does the rafter rise?`, f: "cos" },
          { id: "zip", txt: (L, cv) => `A zip line ${L} meters long runs straight from a platform down to level ground. The sine of the angle it makes with the ground is ${cv}. What is the horizontal distance, in meters, the zip line covers?`, f: "sin" },
        ]);
        const k = choose([1, 2, 3, 4, 5]);
        const L = c * k, cv = fr(a, c);
        if (L > (C.id === "ladder" || C.id === "roof" ? 40 : 100)) return null;
        const val = b * k;
        const wrongs = [[a * k, "mn-trig-given-leg"], [dec(L - a * k), "mn-trig-subtract"], [dec(c * c * k / a), "mn-trig-divide"], [dec(a * k + b * k), "mn-trig-add-legs"], [b, "mn-trig-unscaled"]];
        const ok = uniq(wrongs.filter(w => w[0] > 0 && isInt(w[0] * 100)), val).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem: C.txt(L, cv), key: fmt(val), answer: val, wrongs: ok,
          ex: ex(`The given ratio fixes one leg (${C.f === "cos" ? "adjacent" : "opposite"} ÷ hypotenuse); the question asks for the other leg, so find it with the Pythagorean theorem.`,
            `The given leg is ${L} × ${cv} = ${fmt(a * k)}, so the other leg is √(${L}² − ${fmt(a * k)}²) = ${fmt(val)}.`,
            `${fmt(a * k)}² + ${fmt(val)}² = ${fmt(L)}².`,
            `${fmt(a * k)} is the leg the ratio gives directly, but it is not the one asked about; subtracting it from ${L} doesn't give a side of a right triangle.`) });
      }
      if (kind === "compVar") {
        // sin(px + e1)° = cos(qx + e2)° for acute angles: solve for x (the angles must be complementary).
        const x = U.ri(5, 25), p = U.ri(2, 4), q = U.ri(1, 3), e1 = U.ri(-10, 20);
        const e2 = 90 - (p + q) * x - e1;
        const A1 = p * x + e1, A2 = q * x + e2;
        if (A1 <= 0 || A2 <= 0 || A1 >= 90 || A2 >= 90) return null;
        const S1 = terms([[p, "x"], [e1, ""]]), S2 = terms([[q, "x"], [e2, ""]]);
        const stem = `In the equation sin((${S1})°) = cos((${S2})°), both angles are acute. What is the value of x?`;
        const sumWrong = (180 - e1 - e2) / (p + q), eqWrong = (e2 - e1) / (p - q), signWrong = (90 + e1 + e2) / (p + q);
        const wrongs = [[isInt(sumWrong) ? sumWrong : null, "mn-trig-supplementary"], [p !== q && isInt(eqWrong) && eqWrong > 0 ? eqWrong : null, "mn-trig-equal-angles"], [A1, "mn-trig-angle-not-x"], [A2, "mn-trig-angle-not-x"],
          [isInt(signWrong) && signWrong > 0 ? signWrong : null, "mn-trig-constant-sign"], [isInt(90 / (p + q)) ? 90 / (p + q) : null, "mn-trig-drop-constants"], [isInt((90 - e1 - e2) / (p + q + 1)) && p + q + 1 !== 0 ? (90 - e1 - e2) / (p + q + 1) : null, "mn-trig-count-x"]];
        const ok = uniq(wrongs, x).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(x), answer: x, wrongs: ok,
          ex: ex(`For acute angles, sin A = cos B exactly when A + B = 90°, because the sine of an angle is the cosine of its complement.`, `(${S1}) + (${S2}) = 90 gives ${co(p + q)}x ${sg(e1 + e2)} = 90, so x = ${x}.`,
            `the angles are ${A1}° and ${A2}°, which add to 90°.`, `Setting the two angles equal (or making them add to 180°) uses the wrong relationship; and ${A1} is an angle, not x.`) });
      }
      if (kind === "areaFrom") {
        const k = choose([2, 3, 4, 5]);
        const f = choose(["sin", "cos"]);
        const v = f === "sin" ? fr(a, c) : fr(b, c);
        const area = a * b * k * k / 2;
        const stem = `In right triangle PQR, angle R is a right angle, ${f} P = ${v}, and the hypotenuse PQ has length ${c * k}. What is the area of triangle PQR?`;
        const wrongs = [[a * b * k * k, "mn-srt-area-no-half"], [dec(c * (f === "sin" ? a : b) * k * k / 2), "mn-trig-hyp-as-leg"], [a * b * k / 2, "mn-trig-scale-once"], [a * b / 2, "mn-trig-unscaled"], [dec(c * c * k * k / 2), "mn-trig-hyp-squared"], [a * b * k * k / 4, "mn-srt-quarter"], [dec(a * b * k * k / 2 - a * b / 2), "mn-trig-scale-difference"]];
        const ok = uniq(wrongs.filter(w => isInt(w[0] * 100)), area).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(area), answer: area, wrongs: ok,
          ex: ex(`Scale the triangle that the ratio describes to the given hypotenuse, find both legs, then take half their product.`,
            `${f} P = ${v} with hypotenuse ${c * k} means the scale factor is ${k}: the legs are ${a} × ${k} = ${a * k} and ${b} × ${k} = ${b * k}. Area = (1/2)(${a * k})(${b * k}) = ${fmt(area)}.`,
            `${a * k}² + ${b * k}² = ${(c * k) ** 2} = ${c * k}².`,
            `The hypotenuse is not a leg, so it is not a base-height pair with either leg; and both legs must be scaled by ${k}, not just one.`) });
      }
      // tanScaled (hard): tan P and the hypotenuse give a leg.
      const k = choose([2, 3, 4, 5, 6]);
      const askOpp = ri(0, 1) === 1;
      const key = (askOpp ? a : b) * k;
      const stem = `In right triangle PQR, angle R is a right angle, tan P = ${fr(a, b)}, and the hypotenuse PQ has length ${c * k}. What is the length of side ${askOpp ? "QR" : "PR"}?`;
      const wrongs = [[(askOpp ? b : a) * k, "mn-trig-other-leg"], [dec(askOpp ? a * c * k / b : b * c * k / a), "mn-trig-hyp-as-adj"], [askOpp ? a : b, "mn-trig-unscaled"], [dec((c - (askOpp ? b : a)) * k), "mn-trig-subtract"], [dec((a + b) * k), "mn-trig-add-legs"]];
      const ok = uniq(wrongs.filter(w => w[0] > 0 && isInt(w[0] * 100)), key).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(key), answer: key, wrongs: ok,
        ex: ex(`tan P = ${fr(a, b)} means the legs are in the ratio ${a} : ${b}; the hypotenuse of that triangle is √(${a}² + ${b}²) = ${c}, so compare it with ${c * k} to get the scale.`,
          `The scale factor is ${c * k} ÷ ${c} = ${k}, so the side opposite P (QR) is ${a * k} and the side adjacent to P (PR) is ${b * k}; ${askOpp ? "QR" : "PR"} = ${fmt(key)}.`,
          `${a * k}/${b * k} = ${fr(a, b)} and ${a * k}² + ${b * k}² = ${(c * k) ** 2}.`,
          `tan P uses the two legs, not the hypotenuse; treating ${c * k} as the adjacent side mixes up which sides the ratio compares.`) });
    },
  });

  // ── G5 Volume: cone, sphere, composite solids ─────────────────────────────
  add({
    name: "volume", seed: 20261173, topic: GE, targets: { easy: 0, medium: 39, hard: 70 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const H = "mn-volume";
      // Round 5 (2026-11-21): mediums work a reference-sheet formula backward (a dimension from the
      // volume); the plug-in volumes are retired.
      const kind = d === "medium" ? choose(["coneH", "coneR", "sphereFromV", "sphereFromV"]) : choose(["pour", "composite", "scale", "hemiTank"]);
      const uniq = (ws, key) => ws.filter(w => w[0] !== null && w[0] !== key && w[0] > 0 && isInt(w[0] * 100)).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i);
      if (kind === "coneH" || kind === "coneR") {
        const r = U.ri(2, 9), h = U.ri(2, 18);
        if ((r * r * h) % 3 !== 0) return null;
        const VN = r * r * h / 3;
        const C = choose([{ id: "cup", o: "A paper cup shaped like a cone", u: "centimeters" }, { id: "pile", o: "A cone-shaped pile of sand", u: "feet" }, { id: "funnel", o: "A cone-shaped funnel", u: "inches" }, { id: "roof", o: "A cone-shaped tower roof", u: "meters" }]);
        if (kind === "coneH") {
          const stem = `${C.o} has a volume of ${piT(VN)} cubic ${C.u} and a base radius of ${r} ${C.u}. What is its height, in ${C.u}?`;
          const wrongs = [[dec(h / 3), "mn-vol-no-third"], [h * r, "mn-vol-no-square"], [dec(h / 9), "mn-vol-third-wrong-side"], [dec(h * r / 3), "mn-vol-no-square-no-third"], [dec(h / 4), "mn-vol-diameter"]];
          return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem, key: fmt(h), answer: h, wrongs: uniq(wrongs, h).map(w => [fmt(w[0]), w[1]]),
            ex: ex(`Set V = (1/3)πr²h equal to the volume and solve for h: h = 3V/(πr²).`, `(1/3)π(${r})²h = ${piT(VN)} gives ${fr(r * r, 3)}h = ${VN}, so h = 3(${VN}) ÷ ${r * r} = ${h}.`,
              `(1/3)π(${r})²(${h}) = ${piT(VN)}.`, `Dividing ${VN} by ${r * r} without multiplying by 3 forgets the cone's 1/3; dividing by ${r} instead of ${r}² forgets the square.`) });
        }
        const stem = `${C.o} has a volume of ${piT(VN)} cubic ${C.u} and a height of ${h} ${C.u}. What is the radius of its base, in ${C.u}?`;
        const wrongs = [[r * r, "mn-vol-square-answer"], [dec(r * r / 2), "mn-vol-half-not-root"], [2 * r, "mn-vol-diameter-answer"], [r % 2 === 0 ? r / 2 : null, "mn-vol-halve-radius"]];
        if (r < 3) return null;
        // Forgetting the 3 gives r² / 3 under the root: r√3/3, below the key (written as a radical).
        const noThird = r % 3 === 0 ? rad(r / 3, 3) : `(${rad(r, 3)})/3`;
        return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem, key: fmt(r), answer: r, wrongs: uniq(wrongs, r).map(w => [fmt(w[0]), w[1]]).concat([[noThird, "mn-vol-no-third"]]),
          ex: ex(`Set V = (1/3)πr²h equal to the volume, solve for r², then take the square root.`, `(1/3)πr²(${h}) = ${piT(VN)} gives r² = 3(${VN}) ÷ ${h} = ${r * r}, so r = ${r}.`,
            `(1/3)π(${r})²(${h}) = ${piT(VN)}.`, `${r * r} is r², not r: the last step is a square root, not halving.`) });
      }
      if (kind === "sphereFromV") {
        const r = U.ri(1, 9) * choose([1, 3]);
        if (r > 15) return null;
        const VN = 4 * r * r * r, VD = 3;
        const askD = ri(0, 1) === 1;
        const C = choose([{ id: "ball", t: (v) => `A ball in the shape of a sphere has a volume of ${v} cubic inches.`, u: "inches" }, { id: "tank", t: (v) => `A spherical water tank holds ${v} cubic meters.`, u: "meters" }, { id: "bead", t: (v) => `A spherical glass bead has a volume of ${v} cubic millimeters.`, u: "millimeters" }]);
        const stem = `${C.t(piT(VN, VD))} What is the ${askD ? "diameter" : "radius"} of the sphere, in ${C.u}?`;
        const key = askD ? 2 * r : r;
        const wrongs = askD ? [[r, "mn-vol-radius-not-diameter"], [r * r, "mn-vol-square-answer"], [Math.sqrt(VN / VD) % 1 === 0 ? 2 * Math.sqrt(VN / VD) : null, "mn-vol-sqrt-not-cbrt"], [4 * r, "mn-vol-double-twice"], [Math.cbrt(VN) % 1 === 0 ? 2 * Math.cbrt(VN) : null, "mn-vol-no-third"]]
          : [[Math.sqrt(VN / VD) % 1 === 0 ? Math.sqrt(VN / VD) : null, "mn-vol-sqrt-not-cbrt"], [r * r, "mn-vol-square-answer"], [Math.cbrt(VN) % 1 === 0 ? Math.cbrt(VN) : null, "mn-vol-no-third"], [2 * r, "mn-vol-diameter-answer"], [r % 2 === 0 ? r / 2 : null, "mn-vol-halve-radius"]];
        return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem, key: fmt(key), answer: key, wrongs: uniq(wrongs, key).map(w => [fmt(w[0]), w[1]]),
          ex: ex(`Set (4/3)πr³ equal to the volume and solve for r: divide by (4/3)π, then take the cube root${askD ? "; the diameter is twice the radius" : ""}.`, `(4/3)πr³ = ${piT(VN, VD)} gives r³ = ${r * r * r}, so r = ${r}${askD ? ` and the diameter is ${2 * r}` : ""}.`, `(4/3)π(${r})³ = ${piT(VN, VD)}.`, `The last step is a cube root, not a square root${askD ? "; and the question asks for the diameter, not the radius" : ""}.`) });
      }
      if (kind === "pour") {
        const C = choose([
          { id: "funnel", a: "A cone-shaped funnel", b: "a cylindrical jar" },
          { id: "cup", a: "A paper cup shaped like a cone", b: "a cylindrical glass" },
          { id: "mold", a: "A cone-shaped mold", b: "a cylindrical container" },
        ]);
        // Round 6: a different radius every time (same radius reduces to height ÷ 3).
        const r = U.ri(2, 8), h = U.ri(3, 15), R = choose([r + 1, r + 2, 2 * r, r - 1].filter(x => x >= 2 && x !== r));
        const hc = r * r * h / (3 * R * R);
        const stem = `${C.a} with a radius of ${r} centimeters and a height of ${h} centimeters is filled with water. All the water is poured into ${C.b} with a radius of ${R} centimeters. How high, in centimeters, does the water reach in the ${C.b.split(" ").slice(-1)[0]}?`;
        // Round 5: each named error as an exact fraction [numerator, denominator].
        const wrongsF = [[[r * r * h, R * R], "mn-vol-no-third"], [[h, 3], "mn-vol-ignore-radius"], [[r * h, 3 * R], "mn-vol-no-square"], [[h, 1], "mn-vol-same-height"], [[r * r * h, 9 * R * R], "mn-vol-third-wrong-side"], [[r * r * h, 12 * R * R], "mn-vol-diameter"]];
        const wrongs = wrongsF.map(w => [w[0][0] / w[0][1], w[1], w[0]]);
        const ok = wrongs.filter(w => !close(w[0], hc)).filter((w, i, arr) => arr.findIndex(z => close(z[0], w[0])) === i).map(w => [fr(w[2][0], w[2][1]), w[1]]);
        const keyT = fr(r * r * h, 3 * R * R);
        return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem, key: keyT, answer: [r * r * h, 3 * R * R], wrongs: ok.filter(w => w[0] !== keyT),
          ex: ex(`The volume of water stays the same: set the cone's volume equal to the cylinder's volume πR²(height) and solve.`,
            `Cone: (1/3)π(${r})²(${h}) = ${piT(r * r * h, 3)}. Cylinder: π(${R})²·w = ${piT(R * R)}w. So w = ${fr(r * r * h, 3)} ÷ ${R * R} = ${keyT}.`,
            `${R === r ? `a cone holds 1/3 of a cylinder with the same base and height, so the water reaches ${keyT}, a third of ${h}` : `π(${R})²(${keyT}) = ${piT(r * r * h, 3)}`}.`,
            `Forgetting the 1/3 in the cone's volume gives a height three times too large.`) });
      }
      if (kind === "composite") {
        // Cylinder topped by a hemisphere of the same radius (a silo).
        const r = U.ri(2, 6) * (ri(0, 1) ? 1 : 2), h = U.ri(3, 15);
        if (r > 10) return null;
        const vN = 3 * r * r * h + 2 * r * r * r, vD = 3;
        const key = piT(vN, vD);
        const C = choose([{ id: "silo", t: `A grain silo is a cylinder with a hemisphere on top. The cylinder has radius ${r} meters and height ${h} meters. What is the total volume of the silo, in cubic meters?` },
          { id: "capsule", t: `A storage tank is a cylinder of radius ${r} feet and height ${h} feet with a hemisphere of the same radius on one end. What is the volume of the tank, in cubic feet?` },
          { id: "lamp", t: `A lamp base is shaped like a cylinder with radius ${r} centimeters and height ${h} centimeters, topped by a hemisphere with the same radius. What is its volume, in cubic centimeters?` }]);
        const wrongs = [[piT(3 * r * r * h + 4 * r * r * r, 3), "mn-vol-whole-sphere"], [piT(r * r * h), "mn-vol-cylinder-only"], [piT(3 * r * r * h + r * r * r, 3), "mn-vol-half-wrong"], [piT(r * r * h + 2 * r * r, 1), "mn-vol-hemi-area"], [piT(r * r * (h + r)), "mn-vol-hemi-as-cylinder"]];
        return mc({ d, topic: GE, hint: H, ctx: C.id, stem: C.t, key, wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`Add the parts: a cylinder, V = πr²h, and a hemisphere, half of (4/3)πr³.`, `Cylinder: π(${r})²(${h}) = ${piT(r * r * h)}. Hemisphere: (1/2)(4/3)π(${r})³ = ${piT(2 * r * r * r, 3)}. Total: ${key}.`,
            `the hemisphere adds less than the full sphere ${piT(4 * r * r * r, 3)}.`, `Only half a sphere sits on top; using the whole sphere's volume counts it twice.`) });
      }
      if (kind === "scale") {
        const k = choose([2, 3, 4, [3, 2], [5, 2], [1, 2], [1, 3]]);
        const [kn, kd] = Array.isArray(k) ? k : [k, 1];
        const V = choose([12, 24, 40, 48, 54, 81, 96, 128, 160, 250]);
        const V2 = V * kn * kn * kn / (kd * kd * kd);
        if (!isInt(V2)) return null;
        const C = choose([{ id: "model", t: (V, s) => `A scale model of a water tower has a volume of ${V} cubic inches. A second model is similar to it, with every length ${s} times as long. What is the volume, in cubic inches, of the second model?` },
          { id: "box", t: (V, s) => `Two gift boxes are similar rectangular prisms. Each edge of the larger box is ${s} times the matching edge of the smaller box, which has a volume of ${V} cubic centimeters. What is the volume, in cubic centimeters, of the larger box?` },
          { id: "statue", t: (V, s) => `A sculptor makes a copy of a statue with every length ${s} times the original. The original uses ${V} liters of clay. How many liters of clay does the copy use?` }]);
        const sTxt = kd === 1 ? fmt(kn) : fr(kn, kd);
        if (C.id === "box" && kn < kd) return null;
        const wrongs = [[V * kn / kd, "mn-sim-linear-volume"], [V * kn * kn / (kd * kd), "mn-sim-area-not-volume"], [V + (kn / kd - 1) * V * 3, "mn-sim-add-scale"], [kn > kd ? V + V2 : null, "mn-sim-add-original"], [kn < kd ? dec(V * kd / kn) : null, "mn-sim-invert-scale"]].filter(w => w[0] !== null);
        const ok = wrongs.filter(w => isInt(w[0] * 100) && w[0] !== V2 && w[0] > 0).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem: C.t(V, sTxt), key: fmt(V2), answer: V2, wrongs: ok,
          ex: ex(`When every length is multiplied by k, area is multiplied by k² and volume by k³.`, `k = ${sTxt}, so k³ = ${fr(kn * kn * kn, kd * kd * kd)} and the volume is ${V} × ${fr(kn * kn * kn, kd * kd * kd)} = ${fmt(V2)}.`,
            `a cube of side 1 scaled by ${sTxt} has volume (${sTxt})³ = ${fr(kn * kn * kn, kd * kd * kd)}.`, `Multiplying the volume by ${sTxt} (or by its square) applies the scale factor as if volume were a length or an area.`) });
      }
      // hemiTank: a hemispherical bowl filled from a cylinder: number of pours
      const R = U.ri(3, 9), r = U.ri(1, 3), h = U.ri(2, 6);
      const bowl = 2 * R * R * R / 3, cup = r * r * h;
      const nP = Math.ceil(bowl / cup - 1e-9);
      if (nP > 60 || nP < 3 || isInt(bowl / cup)) return null;
      const stem = `A bowl is a hemisphere with an inside radius of ${R} inches. It is filled using a cylindrical cup with an inside radius of ${r} inches and a height of ${h} inches. What is the least number of full cups needed to fill the bowl completely?`;
      const wrongs = [[Math.ceil(2 * bowl / cup), "mn-vol-whole-sphere"], [Math.floor(bowl / cup), "mn-vol-round-down"], [Math.ceil(bowl * 3 / cup), "mn-vol-cone-cup"], [Math.ceil(bowl / 2 / cup), "mn-vol-hemi-cone"], [Math.ceil(bowl / (4 * cup)), "mn-vol-diameter"]];
      const ok = wrongs.filter(w => w[0] !== nP && w[0] > 0).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: GE, hint: H, ctx: "bowl", stem, key: fmt(nP), answer: nP, wrongs: ok,
        ex: ex(`Compare volumes: the bowl is half a sphere, (2/3)πR³; each cup is a cylinder, πr²h. Divide and round up.`,
          `Bowl: (2/3)π(${R})³ = ${piT(2 * R * R * R, 3)}. Cup: π(${r})²(${h}) = ${piT(r * r * h)}. ${fr(2 * R * R * R, 3)} ÷ ${r * r * h} ≈ ${fmt(Math.round(bowl / cup * 100) / 100)}, so ${nP} cups are needed.`,
          `${nP - 1} cups hold ${piT((nP - 1) * r * r * h)}, which is less than the bowl's volume.`, `Rounding down leaves the bowl not quite full; and a hemisphere is half of a sphere's volume, not all of it.`) });
    },
  });
  function close(a, b) { return Math.abs(a - b) < 1e-9; }

  // ── Figures: triangles and number-line plots ──────────────────────────────
  function fit(pts, w, h, pad) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const s = Math.min((w - 2 * pad) / (maxX - minX || 1), (h - 2 * pad) / (maxY - minY || 1));
    const ox = (w - s * (maxX - minX)) / 2, oy = (h - s * (maxY - minY)) / 2;
    return (p) => [r1(ox + (p[0] - minX) * s), r1(h - (oy + (p[1] - minY) * s))];
  }
  const T = (x, y, t, anc) => ["text", r1(x), r1(y), t].concat(anc ? [anc] : []);
  function sideLabel(P, Q, C, off) {
    const mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2;
    let nx = -(Q[1] - P[1]), ny = Q[0] - P[0];
    const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
    if ((C[0] - mx) * nx + (C[1] - my) * ny > 0) { nx = -nx; ny = -ny; }
    return [mx + nx * off, my + ny * off + 4];
  }

  // ── G3 Special right triangles (figure) ──────────────────────────────────
  add({
    name: "special-right", seed: 20261174, topic: GF, targets: { easy: 0, medium: 50, hard: 50 }, typedShare: 0.2,
    gen(d, wantTyped) {
      const H = "mn-special-rt";
      const type = choose(["30", "30", "45"]);
      const s = U.ri(2, 16);
      // Vertices: C right angle at origin, A on the x-axis, B on the y-axis.
      let pts, sides, angA;
      if (type === "30") { pts = [[s * Math.sqrt(3), 0], [0, s], [0, 0]]; sides = { BC: [s, 1], AC: [s, 3], AB: [2 * s, 1] }; angA = "30°"; }
      else { pts = [[s, 0], [0, s], [0, 0]]; sides = { BC: [s, 1], AC: [s, 1], AB: [s, 2] }; angA = "45°"; }
      const S = (k) => rad(sides[k][0], sides[k][1]);
      // c√r halved or divided by 3, in simplest form ("3√2", "(5√2)/2", "5/2", "√3").
      const half = (c0, r0) => (c0 % 2 === 0 ? rad(c0 / 2, r0) : r0 === 1 ? `${c0}/2` : `(${rad(c0, r0)})/2`);
      const third = (c0) => (c0 % 3 === 0 ? rad(c0 / 3, 3) : `(${rad(c0, 3)})/3`);
      // Round 5 (2026-11-21): one ratio step from a labelled side is medium; hard needs both missing
      // sides (an area or a perimeter) from any one labelled side.
      const kinds = d === "medium" ? (type === "30" ? [["AB", "BC"], ["BC", "AB"], ["BC", "AC"], ["AC", "BC"], ["AC", "AB"], ["AB", "AC"]] : [["AC", "AB"], ["AB", "AC"]])
        : (type === "30" ? [["area", "AB"], ["area", "AC"], ["area", "BC"], ["perim", "AB"], ["perim", "AC"], ["perim", "BC"]] : [["perim", "AB"], ["area", "AB"], ["perim", "AC"], ["area", "AC"]]);
      const [ask, given] = choose(kinds);
      const f = fit(pts, 300, 190, 30), V = pts.map(f), cen = [(V[0][0] + V[1][0] + V[2][0]) / 3, (V[0][1] + V[1][1] + V[2][1]) / 3];
      const lab = { AB: [V[0], V[1]], BC: [V[1], V[2]], AC: [V[0], V[2]] };
      const items = [["poly", [].concat(...V)], ["right", V[2][0], V[2][1], 1, 0, 0, -1],
        T(V[0][0] + 10, V[0][1] + 14, "A"), T(V[1][0] - 2, V[1][1] - 8, "B"), T(V[2][0] - 10, V[2][1] + 14, "C"),
        T(V[0][0] - 34, V[0][1] - 6, angA)];
      const gL = sideLabel(lab[given][0], lab[given][1], cen, 14);
      items.push(T(gL[0], gL[1], S(given)));
      if (ask !== "area" && ask !== "perim") { const aL = sideLabel(lab[ask][0], lab[ask][1], cen, 14); items.push(T(aL[0], aL[1], "x")); }
      const altTxt = `Right triangle ABC with the right angle at C. Angle A measures ${angA}. Side ${given} is labeled ${S(given)}${ask === "area" || ask === "perim" ? "" : ` and side ${ask} is labeled x`}.`;
      const fig = { type: "geo", w: 300, h: 190, items, alt: altTxt, ns: 1 };
      if (ask === "area" || ask === "perim") {
        const legs = type === "30" ? [[s, 1], [s, 3]] : [[s, 1], [s, 1]];
        if (ask === "area") {
          const keyN = type === "30" ? [s * s, 3] : [s * s, 1];
          const key = type === "30" ? rad(s * s, 3).replace(/^(\d+)√3$/, (m0, a) => (s * s % 2 === 0 ? (s * s / 2 === 1 ? "√3" : s * s / 2 + "√3") : `(${s * s}√3)/2`)) : (s * s % 2 === 0 ? fmt(s * s / 2) : `${s * s}/2`);
          const half = (t) => t;
          const RF = (n, den) => { const g = gcd(n, den); n /= g; den /= g; return den === 1 ? rad(n, 3) : n === 1 ? `√3/${den}` : `(${n}√3)/${den}`; };
          const HF = (n, den) => { const g = gcd(n, den); n /= g; den /= g; return den === 1 ? fmt(n) : `${n}/${den}`; };
          const wrongs = type === "30"
            ? [[rad(s * s, 3), "mn-srt-area-no-half"], [rad(s * s, 1), "mn-srt-wrong-ratio"], [rad(2 * s * s, 3), "mn-srt-hyp-as-leg"], [HF(s * s, 2), "mn-srt-missing-root"], [RF(s * s, 4), "mn-srt-quarter"], [s * s % 2 === 0 ? rad(s * s / 2, 2) : `(${rad(s * s, 2)})/2`, "mn-srt-wrong-ratio"]]
            : [[fmt(s * s), "mn-srt-area-no-half"], [`${s * s}√2/2`.replace(/^(\d+)√2\/2$/, (m0, a) => (+a % 2 === 0 ? (+a / 2) + "√2" : m0)), "mn-srt-hyp-as-leg"], [fmt(2 * s * s), "mn-srt-hyp-squared"], [HF(s * s, 4), "mn-srt-leg-as-hyp"]];
          return mc({ d, topic: GF, hint: H, fig, stem: `In the triangle shown, what is the area of triangle ABC?`, key, wrongs: wrongs.filter(w => w[0] !== key),
            ex: ex(`Use the side ratios of a ${type === "30" ? "30°-60°-90° triangle (1 : √3 : 2)" : "45°-45°-90° triangle (1 : 1 : √2)"} to find both legs, then area = (1/2) × leg × leg.`,
              type === "30" ? `Side ${given} = ${S(given)}, so the short leg BC is ${s}, the long leg AC is ${rad(s, 3)} and the hypotenuse AB is ${2 * s}. Area = (1/2)(${s})(${rad(s, 3)}) = ${key}.` : `Side ${given} = ${S(given)}, so each leg is ${s} and the hypotenuse is ${rad(s, 2)}. Area = (1/2)(${s})(${s}) = ${key}.`,
              `the legs ${type === "30" ? `${s} and ${rad(s, 3)}` : `${s} and ${s}`} satisfy the Pythagorean theorem with the hypotenuse.`,
              `The area of a triangle is half of base times height; leaving out the 1/2 doubles it.`) });
        }
        if (type === "30") {
          const key = `${3 * s} + ${rad(s, 3)}`;
          const wrongs = [[`${2 * s} + ${rad(s, 3)}`, "mn-srt-missing-side"], [`${3 * s} + ${rad(s, 2)}`, "mn-srt-wrong-ratio"], [`${3 * s} + ${rad(2 * s, 3)}`, "mn-srt-double-wrong-leg"], [`${s} + ${rad(3 * s, 3)}`, "mn-srt-swap-legs"],
            [`${s} + ${rad(s, 3)}`, "mn-srt-legs-only"], [fmt(6 * s), "mn-srt-mult-3"]];
          return mc({ d, topic: GF, hint: H, fig, stem: `In the triangle shown, what is the perimeter of triangle ABC?`, key, wrongs: wrongs.filter(w => w[0] !== key),
            ex: ex(`A 30°-60°-90° triangle has sides in the ratio 1 : √3 : 2 (short leg, long leg, hypotenuse); find all three sides from the labelled one, then add.`,
              `Side ${given} = ${S(given)}, so BC = ${s}, AC = ${rad(s, 3)} and AB = ${2 * s}. Perimeter = ${s} + ${rad(s, 3)} + ${2 * s} = ${key}.`,
              `${s}² + (${rad(s, 3)})² = ${4 * s * s} = (${2 * s})².`, `The side opposite the 30° angle is the shortest; swapping the two legs puts √3 on the wrong side.`) });
        }
        const key = `${2 * s} + ${rad(s, 2)}`;
        const wrongs = [[`${3 * s}`, "mn-srt-hyp-equal-leg"], [`${s} + ${rad(2 * s, 2)}`, "mn-srt-hyp-as-leg"], [`${2 * s} + ${2 * s}`.replace(/^(\d+) \+ \1$/, (m0, a) => fmt(4 * s)), "mn-srt-wrong-ratio"], [`${s} + ${rad(s, 2)}`, "mn-srt-missing-side"],
          [fmt(2 * s), "mn-srt-legs-only"], [`${2 * s} + ${rad(2 * s, 2)}`, "mn-srt-double-hyp"]];
        return mc({ d, topic: GF, hint: H, fig, stem: `In the triangle shown, what is the perimeter of triangle ABC?`, key: key, wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`A 45°-45°-90° triangle has legs that are equal and a hypotenuse √2 times a leg.`, `Side ${given} = ${S(given)}, so each leg is ${s} and the hypotenuse is ${rad(s, 2)}. Perimeter = ${s} + ${s} + ${rad(s, 2)} = ${key}.`,
            `${s}² + ${s}² = 2(${s})² = (${rad(s, 2)})².`, `The hypotenuse is longer than each leg, so it can't equal one of them.`) });
      }
      const [an, ar] = sides[ask];
      const key = rad(an, ar);
      // Named errors, by what is asked and what is given.
      let wrongs;
      if (type === "30") {
        // Round 5: named errors on both sides of the key for every (ask, given) pair.
        if (ask === "BC") wrongs = [[rad(s, 3), "mn-srt-swap-legs"], [rad(s, 2), "mn-srt-wrong-ratio"], [fmt(2 * s), "mn-srt-hyp-not-leg"]]
          .concat(given === "AC" ? [[fmt(3 * s), "mn-srt-mult-div"], [half(s, 3), "mn-srt-half-long"], [third(s), "mn-srt-divide-3"]] : [[half(s, 1), "mn-srt-halve-twice"]]);
        else if (ask === "AC") wrongs = [[fmt(s), "mn-srt-swap-legs"], [rad(s, 2), "mn-srt-wrong-ratio"], [fmt(2 * s), "mn-srt-hyp-not-leg"], [rad(2 * s, 3), "mn-srt-double-wrong-leg"], [half(s, 3), "mn-srt-half-long"]]
          .concat(given === "BC" ? [[fmt(3 * s), "mn-srt-mult-3"]] : []);
        else wrongs = [[rad(2 * s, 3), "mn-srt-double-wrong-leg"], [rad(s, 2), "mn-srt-wrong-ratio"], [rad(s, 3), "mn-srt-leg-not-hyp"], [fmt(4 * s), "mn-srt-double-twice"]].concat(given === "AC" ? [[fmt(3 * s), "mn-srt-mult-div"]] : [[fmt(s), "mn-srt-leg-not-hyp"]]);
      } else {
        if (ask === "AB") wrongs = [[fmt(2 * s), "mn-srt-double-leg"], [fmt(s), "mn-srt-hyp-equal-leg"], [rad(s, 3), "mn-srt-wrong-ratio"], [half(s, 2), "mn-srt-divide-not-multiply"], [rad(2 * s, 2), "mn-srt-double-hyp"]];
        else wrongs = [[fmt(2 * s), "mn-srt-mult-div"], [rad(s, 2), "mn-srt-hyp-equal-leg"], [half(s, 2), "mn-srt-half-hyp-45"], [half(s, 1), "mn-srt-halve-twice"]];
      }
      const ok = wrongs.filter(w => w[0] !== key).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i);
      return mc({ d, topic: GF, hint: H, fig, stem: choose([`In the triangle shown, what is the value of x?`, `In right triangle ABC shown, what is the length of the side labeled x?`, `The figure shows right triangle ABC. What is the length of side ${ask}?`, `Based on the figure, which of the following is equal to x?`]), key, wrongs: ok,
        ex: ex(`A ${type === "30" ? "30°-60°-90° triangle has sides in the ratio 1 : √3 : 2 (short leg, long leg, hypotenuse); the short leg is opposite the 30° angle" : "45°-45°-90° triangle has sides in the ratio 1 : 1 : √2"}.`,
          type === "30" ? `The short leg BC is ${rad(s, 1)}, the long leg AC is ${rad(s, 3)} and the hypotenuse AB is ${fmt(2 * s)}. Side ${given} = ${S(given)} fixes the scale, so x = ${ask} = ${key}.` : `Each leg is ${s} and the hypotenuse is ${rad(s, 2)}; from ${given} = ${S(given)}, x = ${key}.`,
          `the sides satisfy the Pythagorean theorem: ${type === "30" ? `${s}² + (${rad(s, 3)})² = ${s * s} + ${3 * s * s} = ${4 * s * s} = (${2 * s})²` : `${s}² + ${s}² = ${2 * s * s} = (${rad(s, 2)})²`}.`,
          type === "30" ? `The side opposite the 30° angle is the shortest; mixing up the two legs, or using √2 from the other special triangle, gives the wrong side.` : `The hypotenuse is a leg times √2, so going from the hypotenuse to a leg means dividing by √2.`) });
    },
  });

  // ── G6 Similar triangles with a figure ───────────────────────────────────
  add({
    name: "similar-fig", seed: 20261175, topic: GF, targets: { easy: 0, medium: 60, hard: 60 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const H = "mn-similar";
      // Triangle ABC with D on AB, E on AC, DE ∥ BC. AD = a·u, AB = (a + b)·u.
      const a = U.ri(2, 6), b = U.ri(1, 6), u = choose([1, 2, 3]);
      if (gcd(a, b) !== 1 && ri(0, 1)) return null;
      const AD = a * u, DB = b * u, AB = AD + DB;
      const BC = choose([AB * 2, AB + a * u, 3 * (a + b), AB + 2 * u]), DE = BC * AD / AB;
      if (BC === AB || DE === AD || DE === DB) return null;
      if (!isInt(DE * 2)) return null;
      const A = [150, 18], B = [30, 170], C = [270, 170];
      const t = AD / AB;
      const Dp = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], Ep = [A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t];
      const items = [["poly", [A[0], A[1], B[0], B[1], C[0], C[1]]], ["seg", r1(Dp[0]), r1(Dp[1]), r1(Ep[0]), r1(Ep[1])],
        T(A[0], A[1] - 6, "A"), T(B[0] - 10, B[1] + 6, "B"), T(C[0] + 10, C[1] + 6, "C"), T(Dp[0] - 12, Dp[1] + 4, "D"), T(Ep[0] + 12, Ep[1] + 4, "E")];
      // Round 6: the shadow proportion plays medium; retired from hard.
      const kind = d === "medium" ? choose(["findBC", "findDE", "findDB"]) : choose(["findBC2", "area", "areaTrap"]);
      const lbl = (P, Q, txt, off) => { const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; return T(m[0] + (off || [0, 0])[0], m[1] + (off || [0, 0])[1], txt); };
      const note = "In the figure, D lies on AB, E lies on AC, and DE is parallel to BC.";
      if (kind === "findBC" || kind === "findDE" || kind === "findDB" || kind === "findBC2") {
        // Release fix: AD = DB (a midsegment) reduces the medium to a halving or doubling; not served.
        if (d === "medium" && AD === DB) return null;
        let given, ask, key, wrongs, explain;
        if (kind === "findBC2") {
          items.push(lbl(A, Dp, "x", [-14, 0]), lbl(Dp, B, String(DB), [-14, 0]), lbl(Dp, Ep, fmt(DE), [0, -6]), lbl(B, C, fmt(BC), [0, 16]));
          given = `DB = ${DB}, DE = ${fmt(DE)}, BC = ${fmt(BC)}`; ask = "AD"; key = AD;
          wrongs = [[dec(DB * DE / BC), "mn-sim-part-whole"], [dec(DB * BC / DE), "mn-sim-invert"], [dec(BC - DE), "mn-sim-add"], [dec(DB * DE / (BC + DE)), "mn-sim-sum-ratio"]];
          explain = [`DE ∥ BC makes triangles ADE and ABC similar, so AD/AB = DE/BC, and AB = AD + DB. Write the unknown AD as x.`, `x/(x + ${DB}) = ${fmt(DE)}/${fmt(BC)} gives ${fmt(BC)}x = ${fmt(DE)}x + ${fmt(dec(DE * DB))}, so ${fmt(dec(BC - DE))}x = ${fmt(dec(DE * DB))} and x = ${fmt(AD)}.`, `AB = ${fmt(AD)} + ${DB} = ${AB}, and ${fmt(AD)}/${AB} = ${fr(AD, AB)} = ${fmt(DE)}/${fmt(BC)}.`, `The ratio DE/BC compares AD with the whole side AB, not with DB, so x can't be found by matching DE/BC with x/${DB}.`];
        } else if (kind === "findBC") {
          items.push(lbl(A, Dp, String(AD), [-14, 0]), lbl(Dp, B, String(DB), [-14, 0]), lbl(Dp, Ep, fmt(DE), [0, -6]), lbl(B, C, "x", [0, 16]));
          given = `AD = ${AD}, DB = ${DB}, DE = ${fmt(DE)}`; ask = "BC";
          key = BC;
          wrongs = [[dec(DE * DB / AD), "mn-sim-part-whole"], [dec(DE + DB), "mn-sim-add"], [dec(DE * AD / AB), "mn-sim-invert"], [dec(DE * AB / DB), "mn-sim-wrong-part"]];
          explain = [`Triangles ADE and ABC are similar (DE ∥ BC), so DE/BC = AD/AB, using the whole side AB = AD + DB.`, `AB = ${AD} + ${DB} = ${AB}, so BC = ${fmt(DE)} × ${AB}/${AD} = ${fmt(BC)}.`, `${fmt(DE)}/${fmt(BC)} = ${fr(AD, AB)} = ${AD}/${AB}.`, `The matching side for AD in the big triangle is AB, not DB; comparing DE with DB mixes a part with a whole.`];
        } else if (kind === "findDE") {
          items.push(lbl(A, Dp, String(AD), [-14, 0]), lbl(Dp, B, String(DB), [-14, 0]), lbl(Dp, Ep, "x", [0, -6]), lbl(B, C, fmt(BC), [0, 16]));
          given = `AD = ${AD}, DB = ${DB}, BC = ${fmt(BC)}`; ask = "DE"; key = DE;
          wrongs = [[dec(BC * DB / AB), "mn-sim-wrong-part"], [dec(BC * AD / DB), "mn-sim-part-whole"], [dec(BC - DB), "mn-sim-add"], [dec(BC * AB / AD), "mn-sim-invert"]];
          explain = [`DE ∥ BC makes triangle ADE similar to triangle ABC, so DE/BC = AD/AB.`, `AB = ${AB}, so DE = ${fmt(BC)} × ${AD}/${AB} = ${fmt(DE)}.`, `${fmt(DE)} is less than ${fmt(BC)}, as it must be for the smaller triangle.`, `The ratio uses AD and the whole side AB = ${AB}; using DB instead gives the wrong scale.`];
        } else {
          const AE = choose([AD + 1, AD * 2, AD + 3]) * 1, EC = AE * DB / AD;
          if (!isInt(EC * 2)) return null;
          items.push(lbl(A, Dp, String(AD), [-14, 0]), lbl(Dp, B, "x", [-14, 0]), lbl(A, Ep, fmt(AE), [14, 0]), lbl(Ep, C, fmt(EC), [14, 0]));
          given = `AD = ${AD}, AE = ${fmt(AE)}, EC = ${fmt(EC)}`; ask = "DB"; key = DB;
          wrongs = [[dec(EC * AE / AD), "mn-sim-invert"], [dec(AD + EC - AE), "mn-sim-add"], [dec(EC), "mn-sim-copy-side"], [dec(AD * (AE + EC) / AE), "mn-sim-part-whole"]];
          explain = [`A segment parallel to one side of a triangle divides the other two sides proportionally: AD/DB = AE/EC.`, `${AD}/x = ${fmt(AE)}/${fmt(EC)}, so x = ${AD} × ${fmt(EC)}/${fmt(AE)} = ${fmt(DB)}.`, `${AD}/${fmt(DB)} = ${fr(AD, DB)} and ${fmt(AE)}/${fmt(EC)} = ${fr(AE * 2, EC * 2)}.`, `The parts on one side are proportional to the parts on the other side, not equal to them.`];
        }
        const fig = { type: "geo", w: 300, h: 190, items, ns: 1, alt: `Triangle ABC with point D on side AB and point E on side AC; segment DE is parallel to BC. ${given}, and ${ask} is labeled x.` };
        // The key must not repeat a length already labeled in the figure.
        if (items.some(t => t[0] === "text" && t[3] === fmt(key))) return null;
        const ok = wrongs.filter(w => w[0] !== key && w[0] > 0 && isInt(w[0] * 100)).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: GF, hint: H, fig, stem: `${note} ${choose([`What is the value of x?`, `What is the length of ${ask}?`, `What is the length of segment ${ask}, labeled x?`])}`, key: fmt(key), answer: key, wrongs: ok, ex: ex(...explain) });
      }
      if (kind === "area" || kind === "areaTrap") {
        const areaSmall = choose([4, 6, 8, 9, 10, 12, 18, 20, 24]) * a * a;
        const big = areaSmall * AB * AB / (AD * AD);
        if (!isInt(big)) return null;
        items.push(lbl(A, Dp, String(AD), [-14, 0]), lbl(Dp, B, String(DB), [-14, 0]));
        const fig = { type: "geo", w: 300, h: 190, items, ns: 1, alt: `Triangle ABC with point D on side AB and point E on side AC; segment DE is parallel to BC. AD = ${AD} and DB = ${DB}.` };
        const trap = kind === "areaTrap";
        const keyV = trap ? big - areaSmall : big;
        const stem = `${note} The area of triangle ADE is ${areaSmall} square units. What is the area of ${trap ? "the region DECB, the part of triangle ABC outside triangle ADE" : "triangle ABC"}, in square units?`;
        const lin = areaSmall * AB / AD;
        const wrongs = trap ? [[big, "mn-sim-whole-not-part"], [isInt(lin - areaSmall) ? lin - areaSmall : null, "mn-sim-linear-area"], [isInt(areaSmall * DB * DB / (AD * AD)) ? areaSmall * DB * DB / (AD * AD) : null, "mn-sim-part-whole"]]
          : [[isInt(lin) ? lin : null, "mn-sim-linear-area"], [isInt(areaSmall * DB * DB / (AD * AD)) ? areaSmall * DB * DB / (AD * AD) : null, "mn-sim-part-whole"], [big - areaSmall, "mn-sim-part-not-whole"], [isInt(areaSmall * AB / DB) ? areaSmall * AB / DB : null, "mn-sim-wrong-part"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] !== keyV && w[0] > 0).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: GF, hint: H, fig, stem, key: fmt(keyV), answer: keyV, wrongs: ok,
          ex: ex(`Similar figures with scale factor k have areas in the ratio k².`, `The scale factor from ADE to ABC is AB/AD = ${AB}/${AD}, so the area of ABC is ${areaSmall} × (${AB}/${AD})² = ${fmt(big)}${trap ? `, and the region DECB is ${fmt(big)} − ${areaSmall} = ${fmt(keyV)}` : ""}.`,
            `(${AB}/${AD})² = ${fr(AB * AB, AD * AD)}, and ${areaSmall} × ${fr(AB * AB, AD * AD)} = ${fmt(big)}.`,
            `Scaling the area by ${fr(AB, AD)} (the length ratio) instead of its square is the classic trap; so is comparing with DB instead of the whole side AB.`) });
      }
      // shadow: two right triangles side by side (not a parallel-segment figure)
      const C2 = choose([{ id: "pole", o: "a flagpole", p: "a 1.8-meter-tall student", ps: 1.8, u: "meters" }, { id: "tree", o: "a tree", p: "a 1.5-meter-tall fence post", ps: 1.5, u: "meters" }, { id: "tower", o: "a radio tower", p: "a 2-meter-tall sign", ps: 2, u: "meters" }]);
      const sh = choose([1.2, 1.5, 2, 2.4, 3]), mult = choose([5, 6, 8, 10, 12, 15]);
      if (sh === C2.ps) return null;
      const H2 = dec(C2.ps * mult), S2 = dec(sh * mult);
      const P1 = [[0, 0], [sh * 20, 0], [0, C2.ps * 20]], P2 = [[0, 0], [S2 * 20 / mult * 3, 0], [0, H2 * 20 / mult * 3]];
      const items2 = [["poly", [20, 170, 20 + sh * 22, 170, 20, 170 - C2.ps * 22]], ["right", 20, 170, 1, 0, 0, -1], ["poly", [110, 170, 110 + Math.min(180, S2 * 6), 170, 110, Math.max(14, 170 - H2 * 6)]], ["right", 110, 170, 1, 0, 0, -1],
        T(20 + sh * 11, 184, fmt(sh)), T(8, 170 - C2.ps * 11, fmt(C2.ps), "end"), T(110 + Math.min(180, S2 * 6) / 2, 184, fmt(S2)), T(102, 170 - Math.min(156, H2 * 6) / 2, "h", "end")];
      const fig = { type: "geo", w: 300, h: 192, items: items2, ns: 1, alt: `Two right triangles side by side, each formed by an upright object and its shadow on level ground. The small one has height ${fmt(C2.ps)} and shadow ${fmt(sh)}; the large one has shadow ${fmt(S2)} and height h.` };
      const stem = `At the same time of day, ${C2.p} casts a shadow ${fmt(sh)} ${C2.u} long and ${C2.o} casts a shadow ${fmt(S2)} ${C2.u} long, as shown. The sun's rays make the same angle with the ground for both. What is the height h, in ${C2.u}, of ${C2.o.replace(/^an? /, "the ")}?`;
      const wrongs = [[dec(S2 * sh / C2.ps), "mn-sim-invert"], [dec(S2 - sh + C2.ps), "mn-sim-add"], [dec(S2 * C2.ps / sh * C2.ps), "mn-sim-square"]];
      const ok = wrongs.filter(w => w[0] !== H2 && w[0] > 0 && isInt(w[0] * 100)).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: GF, hint: H, ctx: C2.id, fig, stem, key: fmt(H2), answer: H2, wrongs: ok,
        ex: ex(`The two triangles are similar (same sun angle, both right angles), so height ÷ shadow is the same for both.`, `h/${fmt(S2)} = ${fmt(C2.ps)}/${fmt(sh)}, so h = ${fmt(S2)} × ${fmt(C2.ps)}/${fmt(sh)} = ${fmt(H2)}.`,
          `${fmt(H2)}/${fmt(S2)} = ${fmt(dec(C2.ps / sh))} = ${fmt(C2.ps)}/${fmt(sh)}.`, `Adding the difference in shadow lengths treats similar triangles as if they differed by a fixed amount instead of a fixed ratio.`) });
    },
  });

  // ── P4 Box plots and dot plots (figures) ─────────────────────────────────
  const BOX = [
    { id: "commute", rng: [5, 5, 15], items: "commute times, in minutes, of workers", what: "commute times, in minutes, of a group of workers", what2: "commute times, in minutes, of workers at two offices", G: ["Office A", "Office B"], axis: "Commute time (minutes)" },
    { id: "exercise", rng: [5, 5, 20], items: "daily exercise times, in minutes, reported by students", what: "minutes of daily exercise reported by a group of students", what2: "minutes of daily exercise reported by students in grade 9 and in grade 12", G: ["Grade 9", "Grade 12"], axis: "Exercise (minutes)" },
    { id: "rain", rng: [10, 10, 40], items: "monthly rainfall totals, in millimeters, for a city", what: "monthly rainfall, in millimeters, in a city over several years", what2: "monthly rainfall, in millimeters, in two cities over the same years", G: ["City P", "City Q"], axis: "Rainfall (millimeters)" },
    { id: "points", rng: [5, 40, 60], items: "point totals from games played by a basketball team", what: "points scored per game by a basketball team", what2: "points scored per game by two basketball teams in one season", G: ["Team A", "Team B"], axis: "Points per game" },
    { id: "seedlings", rng: [2, 2, 8], items: "seedling heights, in centimeters, measured in a greenhouse", what: "heights, in centimeters, of seedlings in a greenhouse", what2: "heights, in centimeters, of seedlings grown in two kinds of soil", G: ["Soil A", "Soil B"], axis: "Height (centimeters)" },
    { id: "recycle", rng: [5, 10, 30], items: "weekly amounts of recycling, in kilograms, collected at a school", what: "kilograms of recycling collected each week at a school", what2: "kilograms of recycling collected each week at two schools", G: ["School A", "School B"], axis: "Recycling (kilograms)" },
    { id: "sleep", rng: [0.5, 4, 5], items: "nightly amounts of sleep, in hours, reported by students", what: "hours of sleep reported by a group of students", what2: "hours of sleep reported by students in grade 9 and in grade 12", G: ["Grade 9", "Grade 12"], axis: "Sleep (hours)" },
    { id: "quiz", rng: [2, 2, 6], items: "quiz scores from a class", what: "quiz scores in a class", what2: "quiz scores in two classes", G: ["Class 1", "Class 2"], axis: "Quiz score" },
  ];
  function axisItems(lo, hi, step, y, x0, x1, label) {
    const X = (v) => r1(x0 + (v - lo) / (hi - lo) * (x1 - x0));
    const it = [["seg", x0, y, x1, y]];
    for (let v = lo; v <= hi + 1e-9; v += step) { it.push(["seg", X(v), y - 4, X(v), y + 4]); it.push(T(X(v), y + 18, fmt(v))); }
    if (label) it.push(T((x0 + x1) / 2, y + 34, label));
    return { it, X };
  }
  add({
    // Round 6: the single-read mediums (range, IQR, percent beyond a quartile) play easy; retired.
    name: "box-dot", seed: 20261176, topic: DD, domain: "Problem-Solving and Data Analysis", targets: { easy: 0, medium: 0, hard: 40 }, typedShare: 0.25,
    gen(d, wantTyped) {
      const H = "mn-boxplot";
      const c = choose(BOX);
      // Plausible values for the context: tick step and the low end of the axis.
      const step = c.rng[0];
      const lo = c.rng[1] + step * U.ri(0, Math.floor((c.rng[2] - c.rng[1]) / step));
      const five = [0, 1, 2, 3, 4].map(() => 0);
      // Five-number summary on tick marks, strictly increasing.
      const marks = []; for (let v = lo; v <= lo + 10 * step; v += step) marks.push(v);
      const pickInc = () => { const idx = shuf([...Array(11).keys()]).slice(0, 5).sort((x, y) => x - y); return idx.map(i => marks[i]); };
      // Release fix: the two-box "which is true" kind (key in the only complementary pair) is retired.
      if (true) {
        const [mn, q1, md, q3, mx] = pickInc();
        const { it, X } = axisItems(lo, lo + 10 * step, step, 150, 24, 296, c.axis);
        const items = it.concat([["seg", X(mn), 110, X(q1), 110], ["seg", X(q3), 110, X(mx), 110], ["seg", X(mn), 102, X(mn), 118], ["seg", X(mx), 102, X(mx), 118],
          ["poly", [X(q1), 92, X(q3), 92, X(q3), 128, X(q1), 128]], ["seg", X(md), 92, X(md), 128]]);
        const fig = { type: "geo", w: 320, h: 196, items, alt: `Box plot of the ${c.what}, on an axis from ${lo} to ${lo + 10 * step} marked every ${step}. Minimum ${mn}, first quartile ${q1}, median ${md}, third quartile ${q3}, maximum ${mx}.` };
        const ask = d === "medium" ? choose(["iqr", "range", "share"]) : choose(["share2", "iqrVsRange"]);
        if (ask === "iqr" || ask === "range") {
          const key = ask === "iqr" ? q3 - q1 : mx - mn;
          const wrongs = ask === "iqr" ? [[mx - mn, "mn-box-range"], [q3 - md, "mn-box-half-box"], [md, "mn-box-median"], [q3, "mn-box-q3"]] : [[q3 - q1, "mn-box-iqr"], [mx, "mn-box-max"], [mx - md, "mn-box-half-range"]];
          const ok = wrongs.filter(w => w[0] !== key && w[0] > 0).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
          return either(wantTyped, { d, topic: DD, hint: H, ctx: c.id, fig, stem: `The box plot summarizes the ${c.what}. What is the ${ask === "iqr" ? "interquartile range" : "range"} of the data?`, key: fmt(key), answer: key, wrongs: ok,
            ex: ex(ask === "iqr" ? `The interquartile range is the width of the box: third quartile − first quartile.` : `The range is the distance between the whiskers' ends: maximum − minimum.`,
              ask === "iqr" ? `Q3 = ${q3} and Q1 = ${q1}, so the IQR is ${q3} − ${q1} = ${key}.` : `The maximum is ${mx} and the minimum is ${mn}, so the range is ${mx} − ${mn} = ${key}.`,
              `read each value at a labeled tick: the axis is marked every ${step}.`,
              ask === "iqr" ? `The IQR uses the edges of the box, not the ends of the whiskers.` : `The range uses the ends of the whiskers, not the edges of the box.`) });
        }
        if (ask === "share") {
          const which = choose([["greater than or equal to " + q3, 25, "the third quartile"], ["between " + q1 + " and " + q3, 50, "the box"], ["less than or equal to " + md, 50, "the median"], ["greater than or equal to " + q1, 75, "the first quartile"]]);
          const key = which[1];
          const wrongs = [[key === 25 ? 75 : 25, "mn-box-share-side"], [key === 50 ? 75 : 50, "mn-box-share-half"], [Math.round((mx - (which[0].match(/\d+/)[0] * 1)) / (mx - mn) * 100), "mn-box-share-length"]];
          const ok = wrongs.filter(w => w[0] !== key && w[0] > 0 && w[0] < 100).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]) + "%", w[1]]);
          return mc({ d, topic: DD, hint: H, ctx: c.id, fig, stem: `The box plot summarizes the ${c.what}. About what percent of the data values are ${which[0]}?`, key: key + "%", wrongs: ok,
            ex: ex(`The quartiles split the data into four groups with about 25% of the values in each, whatever the lengths of the parts of the plot.`,
              `Values ${which[0]} make up ${key / 25} of the four quarters, about ${key}%.`, `the median splits the data in half, and each half is split again by a quartile.`,
              `A longer whisker or box section doesn't hold more data; it only means those values are more spread out.`) });
        }
        // hard single-plot: which must be true. Round 5: the true statement rotates among several
        // kinds (median, quartiles, extremes), and the false ones misread what a box plot shows.
        const n = choose([20, 24, 40, 60, 80]);
        const TRUE = [
          [`At least ${n / 2} of the ${n} values are ${md} or more.`, `The median is ${md}, so at least half of the ${n} values, ${n / 2}, are ${md} or more.`],
          [`At least ${n / 2} of the ${n} values are ${md} or less.`, `The median is ${md}, so at least half of the ${n} values, ${n / 2}, are ${md} or less.`],
          [`At least ${n / 4} of the ${n} values are ${q3} or more.`, `The third quartile is ${q3}, so about a quarter of the values, at least ${n / 4}, are ${q3} or more.`],
          [`At least ${3 * n / 4} of the ${n} values are ${q1} or more.`, `The first quartile is ${q1}, so about three quarters of the values, at least ${3 * n / 4}, are ${q1} or more.`],
        ]; // (release fix: the min/max statement is true by definition and is no longer a key)
        const FALSE_FORM = [
          // Round 6: false statements in the same forms as the true ones, so the form never picks the key.
          [`At least ${n / 2} of the ${n} values are ${q3} or more.`, "mn-box-share-half"],
          [`At least ${n / 2} of the ${n} values are ${q1} or less.`, "mn-box-share-half"],
          [`At least ${3 * n / 4} of the ${n} values are ${md} or more.`, "mn-box-share-half"],
          [`No value is greater than ${q3}, and none is less than ${q1}.`, "mn-box-whisker-box"],
        ];
        const FALSE = [
          [`The mean of the ${n} values is ${md}.`, "mn-box-mean"],
          [`Exactly ${n / 4} of the ${n} values are ${q1}.`, "mn-box-exact"],
          [`More values are between ${q3} and ${mx} than between ${q1} and ${md}.`, "mn-box-share-length"],
          [`At least ${n / 2} of the ${n} values are ${q3} or more.`, "mn-box-share-half"],
          [`At most ${n / 4} of the ${n} values are ${md} or more.`, "mn-box-share-side"],
          [`The range of the ${n} values is ${q3 - q1}.`, "mn-box-iqr-as-range"],
        ];
        const T0 = choose(TRUE);
        // At least two of the three wrong choices share a form with the true statements.
        // and the true statement's own form always appears among them.
        const sameForm = FALSE_FORM.filter(f => /^At least/.test(f[0]));
        const first = choose(sameForm);
        const wrongs = [first].concat(shuf(FALSE_FORM.filter(f => f !== first)).slice(0, 1), shuf(FALSE.filter(f => !/^At least/.test(f[0]))).slice(0, 1));
        return mc({ d: "hard", topic: DD, hint: H, ctx: c.id + "-h", fig, stem: `The box plot summarizes ${n} ${c.items}. Which statement must be true?`, key: T0[0], wrongs,
          ex: ex(`A box plot shows the five-number summary only: it fixes the median, the quartiles and the extremes, not the mean or exact counts at a value.`,
            T0[1],
            `each other statement needs information a box plot doesn't give (the mean, or how many values equal a quartile), or misreads a length on the plot as a count.`,
            `Each quarter of a box plot holds about the same number of values, however long it looks; the box's width is the IQR, not the range.`) });
      }
      // Two box plots (hard): compare medians, IQRs, ranges.
      const A5 = pickInc(), B5 = pickInc();
      const { it, X } = axisItems(lo, lo + 10 * step, step, 170, 50, 296, c.axis);
      const draw = (f5, y) => [["seg", X(f5[0]), y, X(f5[1]), y], ["seg", X(f5[3]), y, X(f5[4]), y], ["poly", [X(f5[1]), y - 14, X(f5[3]), y - 14, X(f5[3]), y + 14, X(f5[1]), y + 14]], ["seg", X(f5[2]), y - 14, X(f5[2]), y + 14], ["seg", X(f5[0]), y - 7, X(f5[0]), y + 7], ["seg", X(f5[4]), y - 7, X(f5[4]), y + 7]];
      const G = c.G;
      const items = it.concat(draw(A5, 52), draw(B5, 120), [T(46, 56, G[0], "end"), T(46, 124, G[1], "end")]);
      const fig = { type: "geo", w: 320, h: 214, items, alt: `Two box plots of ${c.what2}, on an axis from ${lo} to ${lo + 10 * step} marked every ${step}. ${G[0]}: minimum ${A5[0]}, first quartile ${A5[1]}, median ${A5[2]}, third quartile ${A5[3]}, maximum ${A5[4]}. ${G[1]}: minimum ${B5[0]}, first quartile ${B5[1]}, median ${B5[2]}, third quartile ${B5[3]}, maximum ${B5[4]}.` };
      const iqrA = A5[3] - A5[1], iqrB = B5[3] - B5[1], rgA = A5[4] - A5[0], rgB = B5[4] - B5[0];
      if (iqrA === iqrB || rgA === rgB || A5[2] === B5[2]) return null;
      const stmts = [
        [`The median of ${G[0]} is ${A5[2] > B5[2] ? "greater" : "less"} than the median of ${G[1]}.`, true],
        [`The median of ${G[0]} is ${A5[2] > B5[2] ? "less" : "greater"} than the median of ${G[1]}.`, false, "mn-box-compare-median"],
        [`The interquartile range of ${G[0]} is ${iqrA > iqrB ? "greater" : "less"} than that of ${G[1]}.`, true],
        [`The interquartile range of ${G[0]} is ${iqrA > iqrB ? "less" : "greater"} than that of ${G[1]}.`, false, "mn-box-compare-iqr"],
        [`The range of ${G[0]} is ${rgA > rgB ? "greater" : "less"} than that of ${G[1]}.`, true],
        [`The range of ${G[0]} is ${rgA > rgB ? "less" : "greater"} than that of ${G[1]}.`, false, "mn-box-compare-range"],
      ];
      const trues = stmts.filter(s0 => s0[1]), falses = stmts.filter(s0 => !s0[1]);
      const key = choose(trues);
      const wrongs = shuf(falses).slice(0, 3).map(s0 => [s0[0], s0[2]]);
      return mc({ d: "hard", topic: DD, hint: H, ctx: c.id + "-2", fig, stem: `The box plots summarize the ${c.what2}. Which statement is true?`, key: key[0], wrongs,
        ex: ex(`Read the five-number summary of each plot, then compare the median (center line), the IQR (box width) and the range (whisker to whisker).`,
          `${G[0]}: median ${A5[2]}, IQR ${A5[3]} − ${A5[1]} = ${iqrA}, range ${A5[4]} − ${A5[0]} = ${rgA}. ${G[1]}: median ${B5[2]}, IQR ${B5[3]} − ${B5[1]} = ${iqrB}, range ${B5[4]} − ${B5[0]} = ${rgB}.`,
          `compare each pair of numbers directly.`, `The box shows the middle half of the data; its width is the IQR, while the whiskers set the range.`) });
    },
  });

  return { fams, rad };
};
