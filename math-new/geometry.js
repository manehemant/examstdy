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
      const kind = d === "medium" ? choose(["centerStd", "radiusStd", "whichEq"]) : choose(["radiusGen", "radiusGen", "centerGen", "pointOn", "diameter"]);
      if (kind === "centerStd") {
        return mc({ d, topic: GE, hint: H, stem: `In the xy-plane, the graph of  ${std}  is a circle. What are the coordinates of its center?`, key: P(h, k),
          wrongs: [[P(-h, -k), "mn-circ-center-sign"], [P(h, -k), "mn-circ-center-one-sign"], [P(-h, k), "mn-circ-center-one-sign"], [P(k, h), "mn-circ-swap"]].filter(w => w[0] !== P(h, k)),
          ex: ex(`In (x − h)² + (y − k)² = r², the center is (h, k).`, `x ${sg(-h)} is x − ${pn(h)} and y ${sg(-k)} is y − ${pn(k)}, so the center is ${P(h, k)}.`,
            `substituting x = ${fmt(h)}, y = ${fmt(k)} makes both squares 0, the center.`, `The center's coordinates have the opposite signs of the numbers written inside the parentheses.`) });
      }
      if (kind === "radiusStd") {
        const stem = `In the xy-plane, the graph of  ${std}  is a circle. What is the radius of the circle?`;
        return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(r), answer: r, wrongs: [[fmt(r * r), "mn-circ-r2"], [fmt(2 * r), "mn-circ-diameter"], [fmt(r * r / 2), "mn-circ-half-r2"]].filter(w => w[0] !== fmt(r)),
          ex: ex(`The right side of (x − h)² + (y − k)² = r² is the radius squared.`, `r² = ${r * r}, so r = ${r}.`, `${r}² = ${r * r}.`, `${r * r} is r², not r.`) });
      }
      if (kind === "whichEq") {
        const key = std;
        const wrongs = [[`(x ${sg(h)})² + (y ${sg(k)})² = ${r * r}`, "mn-circ-center-sign"], [`(x ${sg(-h)})² + (y ${sg(-k)})² = ${r}`, "mn-circ-r-not-r2"], [`(x ${sg(-h)})² + (y ${sg(-k)})² = ${4 * r * r}`, "mn-circ-diameter-sq"]].map(w => [w[0].replace("(x )", "x").replace("(y )", "y"), w[1]]);
        return mc({ d, topic: GE, hint: H, stem: `Which equation represents the circle in the xy-plane with center ${P(h, k)} and radius ${r}?`, key, wrongs,
          ex: ex(`Use (x − h)² + (y − k)² = r² with the center (h, k) and the radius r.`, `h = ${fmt(h)}, k = ${fmt(k)}, r² = ${r * r}: ${key}.`, `the point ${P(h + r, k)}, ${r} units right of the center, satisfies the equation.`,
            `The right side is r², not r, and the signs inside the parentheses are opposite to the center's coordinates.`) });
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
  add({
    name: "radians", seed: 20261171, topic: GE, targets: { easy: 0, medium: 40, hard: 50 }, typedShare: 0.25,
    gen(d, wantTyped) {
      const H = "mn-radians";
      const kind = d === "medium" ? choose(["arc", "convert", "convertBack"]) : choose(["sector", "findAngle", "context", "arcToRad"]);
      const angs = [[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [1, 1], [5, 4], [4, 3], [3, 2], [5, 3], [7, 6], [7, 4]];
      if (kind === "arc") {
        const [n, dd] = choose(angs), r = choose([2, 3, 4, 6, 8, 9, 10, 12]);
        const keyN = n * r, keyD = dd;
        const key = piT(keyN, keyD);
        const wrongs = [[piT(2 * n * r, dd), "mn-rad-double"], [piT(n * r * r, dd), "mn-rad-area"], [fr(n * r, dd), "mn-rad-drop-pi"], [piT(n * r, 2 * dd), "mn-rad-half-arc"]];
        return mc({ d, topic: GE, hint: H, stem: `A circle has radius ${r}. What is the length of the arc intercepted by a central angle of ${piT(n, dd)} radians?`, key, wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`In radians, arc length = radius × angle: s = rθ.`, `s = ${r} × ${piT(n, dd)} = ${key}.`, `a full turn is 2π radians, which gives the whole circumference 2π(${r}) = ${piT(2 * r)}; ${piT(n, dd)} is ${fr(n, 2 * dd)} of a turn.`,
            `s = rθ works only with the angle in radians; and r²θ/2 is the sector's area, not the arc.`) });
      }
      if (kind === "convert") {
        const [n, dd] = choose(angs), deg = 180 * n / dd;
        const key = piT(n, dd);
        const wrongs = [[piT(n, 2 * dd), "mn-rad-360"], [fr(n, dd), "mn-rad-drop-pi"], [piT(deg), "mn-rad-no-divide"]];
        return mc({ d, topic: GE, hint: H, stem: `What is the measure, in radians, of an angle of ${fmt(deg)}°?`, key, wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`180° = π radians, so multiply degrees by π/180.`, `${fmt(deg)} × π/180 = ${key}.`, `${key} × 180/π = ${fmt(deg)}°.`, `Using 360° = π instead of 180° = π halves the result; dropping π gives a number of radians that is too small by a factor of π.`) });
      }
      if (kind === "convertBack") {
        const [n, dd] = choose(angs), deg = 180 * n / dd;
        const stem = `An angle measures ${piT(n, dd)} radians. What is its measure in degrees?`;
        return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(deg) + "°", answer: deg, wrongs: [[fmt(2 * deg) + "°", "mn-rad-360"], [fr(n, dd) + "°", "mn-rad-coef-only"], [fmt(dec(n / dd * 3.14 * 100) / 100) + "°", "mn-rad-pi-as-number"]].filter(w => w[0] !== fmt(deg) + "°"),
          ex: ex(`π radians = 180°, so replace π with 180°.`, `${piT(n, dd)} = ${fr(n, dd)} × 180° = ${fmt(deg)}°.`, `${fmt(deg)} ÷ 180 = ${fr(n, dd)}, the coefficient of π.`, `π radians is half a turn (180°), not a full turn (360°).`) });
      }
      if (kind === "sector") {
        const [n, dd] = choose(angs.filter(a => a[0] / a[1] < 2)), r = choose([2, 3, 4, 6, 8, 10, 12]);
        const keyN = n * r * r, keyD = 2 * dd;
        const key = piT(keyN, keyD);
        const wrongs = [[piT(n * r, dd), "mn-rad-arc-not-area"], [piT(n * r * r, dd), "mn-rad-no-half"], [piT(r * r * n, 360 * dd), "mn-rad-degree-formula"]];
        return mc({ d, topic: GE, hint: H, stem: `A sector of a circle with radius ${r} has a central angle of ${piT(n, dd)} radians. What is the area of the sector?`, key, wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`The sector is θ/(2π) of the circle, so its area is (θ/(2π)) × πr² = (1/2)r²θ.`, `(1/2)(${r})²(${piT(n, dd)}) = ${key}.`, `the whole circle's area is ${piT(r * r)}, and ${fr(n, 2 * dd)} of it is ${key}.`,
            `rθ = ${piT(n * r, dd)} is the arc length, not the area; forgetting the 1/2 doubles the area.`) });
      }
      if (kind === "findAngle") {
        const [n, dd] = choose(angs), r = choose([3, 4, 5, 6, 8, 9, 10, 12]);
        const s = piT(n * r, dd);
        const stem = `In a circle with radius ${r}, an arc has length ${s}. What is the measure, in radians, of the central angle that intercepts the arc?`;
        const key = piT(n, dd);
        const wrongs = [[piT(n * r * r, dd), "mn-rad-multiply-r"], [piT(n, dd * r), "mn-rad-divide-r2"], [piT(n * r, dd), "mn-rad-arc-as-angle"]];
        return mc({ d, topic: GE, hint: H, stem, key, wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`From s = rθ, θ = s/r.`, `θ = ${s} ÷ ${r} = ${key}.`, `${r} × ${key} = ${s}.`, `The question asks for radians; ${fmt(180 * n / dd)}° is the same angle in degrees, not the requested unit.`) });
      }
      if (kind === "context") {
        const C = choose([
          { id: "wheel", txt: (r, a) => `A bicycle wheel has a radius of ${r} inches. A point on the tire turns through an angle of ${a} radians. How far, in inches, does the point travel along the circle?` },
          { id: "track", txt: (r, a) => `A curved section of a running track is an arc of a circle with radius ${r} meters. The arc subtends an angle of ${a} radians at the center. What is the length, in meters, of this section?` },
          { id: "pendulum", txt: (r, a) => `A pendulum ${r} centimeters long swings through an angle of ${a} radians. What is the length, in centimeters, of the arc its tip travels?` },
          { id: "sprinkler", txt: (r, a) => `A lawn sprinkler sprays water ${r} feet and rotates through ${a} radians. What is the length, in feet, of the outer edge of the watered region?` },
        ]);
        const r = choose([12, 15, 18, 20, 24, 30, 36, 40]), a = choose([0.5, 0.75, 1.2, 1.5, 2, 2.5]);
        const s = dec(r * a);
        const stem = C.txt(r, a);
        return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem, key: fmt(s), answer: s, wrongs: [[dec(r * a * Math.PI / 180), "mn-rad-as-degrees"], [dec(r * r * a / 2), "mn-rad-area"], [dec(2 * r * a), "mn-rad-double"]].filter(w => w[0] !== s && isInt(w[0] * 100)).map(w => [fmt(w[0]), w[1]]),
          ex: ex(`With the angle in radians, the arc length is s = rθ; no conversion and no π are needed.`, `s = ${r} × ${fmt(a)} = ${fmt(s)}.`, `${fmt(a)} radians is about ${Math.round(a * 180 / Math.PI)}°, so the arc is about ${Math.round(a * 180 / Math.PI)}/360 of the circumference ${fmt(Math.round(2 * Math.PI * r))}.`,
            `Treating ${fmt(a)} as degrees (and converting) gives a far shorter arc.`) });
      }
      // arcToRad (hard): sector perimeter
      const [n, dd] = choose(angs.filter(a => a[0] / a[1] <= 1)), r = choose([3, 4, 6, 9, 12]);
      const arcN = n * r;
      const stem = `A sector has radius ${r} and a central angle of ${piT(n, dd)} radians. What is the perimeter of the sector, including its two radii?`;
      const key = `${2 * r} + ${piT(arcN, dd)}`;
      const wrongs = [[piT(arcN, dd), "mn-rad-arc-only"], [`${r} + ${piT(arcN, dd)}`, "mn-rad-one-radius"], [`${2 * r} + ${piT(n * r * r, 2 * dd)}`, "mn-rad-area"]];
      return mc({ d, topic: GE, hint: H, stem, key, wrongs,
        ex: ex(`A sector's perimeter is two radii plus the arc, and the arc is rθ.`, `2(${r}) + ${r} × ${piT(n, dd)} = ${key}.`, `the arc ${piT(arcN, dd)} is about ${fmt(Math.round(arcN / dd * Math.PI * 10) / 10)}, so the perimeter is about ${fmt(Math.round((2 * r + arcN / dd * Math.PI) * 10) / 10)}.`,
          `The arc alone leaves out the two straight edges; using the sector's area instead of the arc mixes up length and area.`) });
    },
  });

  // ── G4 Complementary angles and trig ratios in context ───────────────────
  const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [6, 8, 10], [12, 16, 20]];
  add({
    name: "trig-ratios", seed: 20261172, topic: GE, targets: { easy: 0, medium: 50, hard: 50 }, typedShare: 0.25,
    gen(d, wantTyped) {
      const H = "mn-trig";
      const [a, b, c] = choose(TRI);
      const kind = d === "medium" ? choose(["comp", "comp", "ladder", "ramp", "compEq"]) : choose(["compVar", "fromOne", "fromOne", "ramp2"]);
      if (kind === "comp") {
        const f = choose(["sin", "cos"]), g = f === "sin" ? "cos" : "sin";
        const x = choose(["x", "A"]);
        const v = fr(a, c);
        const stem = x === "x" ? `In a right triangle, ${f}(x°) = ${v}. What is the value of ${g}((90 − x)°)?` : `In right triangle ABC, angle C is a right angle and ${f} A = ${v}. What is the value of ${g} B?`;
        const key = v;
        const wrongs = [[fr(b, c), "mn-trig-other-ratio"], [fr(c, a), "mn-trig-recip"], [fr(a, b), "mn-trig-tan"], [fr(c - a, c), "mn-trig-one-minus"], [fr(a, a + b), "mn-trig-sum-legs"], [fr(b, a), "mn-trig-tan-recip"]];
        return either(wantTyped, { d, topic: GE, hint: H, stem, key, answer: [a, c], wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`The two acute angles of a right triangle are complementary, and the sine of one equals the cosine of the other.`,
            x === "x" ? `${g}((90 − x)°) = ${f}(x°) = ${v}.` : `A and B add to 90°, so ${g} B = ${f} A = ${v}: the side opposite A is the side adjacent to B.`,
            `with legs ${a} and ${b} and hypotenuse ${c}, both ratios use the same two sides, ${a} and ${c}.`,
            `${fr(b, c)} would be ${g} of the same angle, not of its complement.`) });
      }
      if (kind === "ladder") {
        const C = choose([
          { id: "ladder", txt: (L, cv) => `A ${L}-foot ladder leans against a wall. The cosine of the angle between the ladder and the ground is ${cv}. How far, in feet, is the base of the ladder from the wall?`, f: "cos" },
          { id: "kite", txt: (L, cv) => `A kite string ${L} meters long is pulled tight. The sine of the angle the string makes with the level ground is ${cv}. How high, in meters, is the kite above the point where the string is held?`, f: "sin" },
          { id: "roof", txt: (L, cv) => `A roof rafter is ${L} feet long. The cosine of the angle between the rafter and the horizontal ceiling joist is ${cv}. What is the horizontal distance, in feet, covered by the rafter?`, f: "cos" },
          { id: "zip", txt: (L, cv) => `A zip line ${L} meters long runs straight from a platform down to the ground. The sine of the angle it makes with the ground is ${cv}. How high, in meters, is the platform?`, f: "sin" },
        ]);
        const k = choose([1, 2, 3, 4, 5]);
        const L = c * k;
        const cv = fr(a, c);
        const val = a * k;
        const wrongs = [[b * k, "mn-trig-other-ratio"], [dec(c * c * k / a), "mn-trig-divide"], [dec(L * c / a), "mn-trig-divide"], [L - a * k > 0 ? L - a * k : null, "mn-trig-subtract"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] !== val && isInt(w[0] * 100)).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem: C.txt(L, cv), key: fmt(val), answer: val, wrongs: ok,
          ex: ex(`${C.f === "cos" ? "Cosine is adjacent ÷ hypotenuse" : "Sine is opposite ÷ hypotenuse"}, and the ${C.id === "ladder" || C.id === "roof" ? "ladder or rafter" : "string or line"} is the hypotenuse.`,
            `${C.f}(angle) = side ÷ ${L}, so side = ${L} × ${cv} = ${fmt(val)}.`, `the other leg is ${fmt(b * k)}, and ${fmt(val)}² + ${fmt(b * k)}² = ${fmt(L)}².`,
            `Dividing the hypotenuse by the ratio (instead of multiplying) gives a leg longer than the hypotenuse, which is impossible.`) });
      }
      if (kind === "compVar") {
        // sin(ax + b)° = cos(cx + e)° with the angles complementary: solve for x.
        const x = U.ri(5, 25), p = U.ri(2, 4), q = U.ri(1, 3), e1 = U.ri(-10, 20);
        const e2 = 90 - (p + q) * x - e1;
        const A1 = p * x + e1, A2 = q * x + e2;
        if (A1 <= 0 || A2 <= 0 || A1 >= 90) return null;
        const stem = `In a right triangle, the measures of the two acute angles are (${terms([[p, "x"], [e1, ""]])})° and (${terms([[q, "x"], [e2, ""]])})°. If sin((${terms([[p, "x"], [e1, ""]])})°) = cos((${terms([[q, "x"], [e2, ""]])})°), what is the value of x?`;
        const sumWrong = (180 - e1 - e2) / (p + q), eqWrong = (e2 - e1) / (p - q);
        const wrongs = [[isInt(sumWrong) ? sumWrong : null, "mn-trig-supplementary"], [p !== q && isInt(eqWrong) && eqWrong > 0 ? eqWrong : null, "mn-trig-equal-angles"], [A1, "mn-trig-angle-not-x"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] !== x).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(x), answer: x, wrongs: ok,
          ex: ex(`sin(A) = cos(B) for acute angles exactly when A + B = 90°.`, `(${terms([[p, "x"], [e1, ""]])}) + (${terms([[q, "x"], [e2, ""]])}) = 90 gives ${co(p + q)}x ${sg(e1 + e2)} = 90, so x = ${x}.`,
            `the angles are ${A1}° and ${A2}°, which add to 90°.`, `Setting the two angles equal (or making them add to 180°) uses the wrong relationship.`) });
      }
      if (kind === "fromOne") {
        const f = choose(["sin", "cos"]);
        const v = f === "sin" ? fr(a, c) : fr(b, c);
        const askQ = ri(0, 1) === 1;
        const stem = `In right triangle PQR, angle R is a right angle and ${f} P = ${v}. What is the value of tan ${askQ ? "Q" : "P"}?`;
        if (askQ) {
          const keyQ = fr(b, a);
          const wq = [[fr(a, b), "mn-trig-tan-other-angle"], [f === "sin" ? fr(c, a) : fr(c, b), "mn-trig-recip"], [fr(b, c), "mn-trig-cos-not-tan"], [fr(a + b, a), "mn-trig-sum-legs-q"]];
          return either(wantTyped, { d, topic: GE, hint: H, stem, key: keyQ, answer: [b, a], wrongs: wq.filter(w => w[0] !== keyQ),
            ex: ex(`Sketch the triangle from the given ratio, find the third side with the Pythagorean theorem, then use tan Q = (side opposite Q) ÷ (side adjacent to Q).`,
              `${f} P = ${v} gives sides ${a} (opposite P), ${b} (adjacent to P) and hypotenuse ${c}. The side opposite Q is the one adjacent to P, so tan Q = ${b}/${a} = ${keyQ}.`,
              `tan P × tan Q = (${a}/${b})(${b}/${a}) = 1, as it must for complementary angles.`, `tan Q is the reciprocal of tan P; using tan P answers for the wrong angle.`) });
        }
        const key = fr(a, b);
        const wrongs = [[fr(b, a), "mn-trig-tan-recip"], [f === "sin" ? fr(b, c) : fr(a, c), "mn-trig-other-ratio"], [fr(a, c - b > 0 ? c - b : 1), "mn-trig-subtract-sides"], [fr(a, a + b), "mn-trig-sum-legs"], [fr(c, b), "mn-trig-recip"]];
        return either(wantTyped, { d, topic: GE, hint: H, stem, key, answer: [a, b], wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`Draw the triangle with sides that fit the given ratio, find the missing side with the Pythagorean theorem, then form tan = opposite ÷ adjacent.`,
            `${f} P = ${v} gives ${f === "sin" ? `opposite ${a} and hypotenuse ${c}` : `adjacent ${b} and hypotenuse ${c}`}; the third side is √(${c}² − ${f === "sin" ? a : b}²) = ${f === "sin" ? b : a}. tan P = ${a}/${b} = ${key}.`,
            `${a}² + ${b}² = ${c}².`, `tan P is opposite over adjacent; flipping it gives tan Q instead.`) });
      }
      if (kind === "ramp") {
        const C = choose([
          { id: "ramp", txt: (run, rise) => `A wheelchair ramp rises ${fmt(rise)} meters over a horizontal distance of ${fmt(run)} meters. What is the tangent of the angle the ramp makes with the ground?`, f: (run, rise) => [rise, run] },
          { id: "slide", txt: (run, rise) => `A playground slide drops ${fmt(rise)} feet over a horizontal distance of ${fmt(run)} feet. What is the tangent of the angle between the slide and the ground?`, f: (run, rise) => [rise, run] },
          { id: "trail", txt: (run, rise) => `A straight trail climbs ${fmt(rise)} meters while covering a horizontal distance of ${fmt(run)} meters. What is the tangent of the angle of the trail above the horizontal?`, f: (run, rise) => [rise, run] },
        ]);
        const k = choose([0.1, 0.2, 0.5, 1, 2]);
        const rise = dec(a * k), run = dec(b * k), hyp = dec(c * k);
        const key = fr(a, b);
        const wrongs = [[fr(b, a), "mn-trig-tan-recip"], [fr(a, c), "mn-trig-sin-not-tan"], [fr(b, c), "mn-trig-cos-not-tan"], [fr(a, a + b), "mn-trig-sum-legs"], [fr(c, b), "mn-trig-hyp-over-adj"]];
        return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem: C.txt(run, rise), key, answer: [a, b], wrongs,
          ex: ex(`Tangent = opposite ÷ adjacent: the rise over the horizontal run.`, `tan = ${fmt(rise)} ÷ ${fmt(run)} = ${key}.`, `the ramp itself is the hypotenuse, √(${fmt(rise)}² + ${fmt(run)}²) = ${fmt(hyp)}, which is not used for the tangent.`,
            `Dividing by the length of the ramp gives the sine, not the tangent.`) });
      }
      if (kind === "ramp2") {
        const k = choose([0.1, 0.2, 0.5, 1, 2]);
        const rise = dec(a * k), hyp = dec(c * k);
        const C = choose([{ id: "ramp2", t: `A straight ramp is ${fmt(hyp)} meters long and rises ${fmt(rise)} meters from bottom to top.` }, { id: "slide2", t: `A straight slide is ${fmt(hyp)} feet long, and its top is ${fmt(rise)} feet above the ground.` }, { id: "cable", t: `A cable ${fmt(hyp)} meters long runs straight from the top of a ${fmt(rise)}-meter pole to a stake in level ground.` }]);
        const key = fr(a, b);
        const wrongs = [[fr(a, c), "mn-trig-sin-not-tan"], [fr(b, a), "mn-trig-tan-recip"], [fr(b, c), "mn-trig-cos-not-tan"], [fr(a, c - a), "mn-trig-subtract-sides"]];
        return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem: `${C.t} What is the tangent of the angle ${C.id === "cable" ? "the cable makes with the ground" : "it makes with the horizontal"}?`, key, answer: [a, b], wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`The tangent needs the horizontal run, which isn't given: find it with the Pythagorean theorem first.`, `run = √(${fmt(hyp)}² − ${fmt(rise)}²) = ${fmt(dec(b * k))}, so tan = ${fmt(rise)} ÷ ${fmt(dec(b * k))} = ${key}.`,
            `${fmt(rise)}² + ${fmt(dec(b * k))}² = ${fmt(hyp)}².`, `Dividing the rise by the length of the ${C.id === "cable" ? "cable" : "ramp"} gives the sine, not the tangent.`) });
      }
      // compEq: sin(x) = cos(y), find y given x (degrees)
      const xv = U.ri(12, 78);
      const stem = `For acute angles x° and y°, sin(x°) = cos(y°). If x = ${xv}, what is the value of y?`;
      return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(90 - xv), answer: 90 - xv, wrongs: [[fmt(xv), "mn-trig-equal-angles"], [fmt(180 - xv), "mn-trig-supplementary"], [fmt(90 + xv), "mn-trig-add-90"]].filter(w => w[0] !== fmt(90 - xv)),
        ex: ex(`For acute angles, sin(x°) = cos(y°) exactly when x + y = 90.`, `y = 90 − ${xv} = ${90 - xv}.`, `sin(${xv}°) ≈ ${fmt(Math.round(Math.sin(xv * Math.PI / 180) * 1000) / 1000)} and cos(${90 - xv}°) ≈ ${fmt(Math.round(Math.cos((90 - xv) * Math.PI / 180) * 1000) / 1000)}.`, `Equal angles give sin = cos only at 45°; the general rule is that the angles are complementary.`) });
    },
  });

  // ── G5 Volume: cone, sphere, composite solids ─────────────────────────────
  add({
    name: "volume", seed: 20261173, topic: GE, targets: { easy: 0, medium: 39, hard: 70 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const H = "mn-volume";
      const kind = d === "medium" ? choose(["cone", "sphere", "coneD"]) : choose(["pour", "composite", "scale", "sphereFromV", "hemiTank"]);
      if (kind === "cone" || kind === "coneD") {
        const r = U.ri(2, 9), h = 3 * U.ri(1, 6);
        const giveD = kind === "coneD";
        const key = piT(r * r * h, 3);
        const stem = `A cone has a ${giveD ? "diameter of " + 2 * r : "radius of " + r} centimeters and a height of ${h} centimeters. What is the volume of the cone, in cubic centimeters?`;
        const wrongs = [[piT(r * r * h), "mn-vol-no-third"], [piT(4 * r * r * h, 3), "mn-vol-diameter"], [piT(r * h, 3), "mn-vol-no-square"], [piT(2 * r * h, 3), "mn-vol-double-r"]];
        return mc({ d, topic: GE, hint: H, stem, key, wrongs: (giveD ? wrongs : wrongs.filter(w => w[1] !== "mn-vol-diameter")).filter(w => w[0] !== key),
          ex: ex(`V = (1/3)πr²h for a cone${giveD ? ", with the radius half the diameter" : ""}.`, `${giveD ? `r = ${2 * r}/2 = ${r}. ` : ""}(1/3)π(${r})²(${h}) = (1/3)π(${r * r})(${h}) = ${key}.`,
            `a cylinder with the same base and height holds ${piT(r * r * h)}, three times as much.`, `Leaving out the 1/3 gives the cylinder's volume${giveD ? "; using the diameter as the radius makes the volume 4 times too big" : ""}.`) });
      }
      if (kind === "sphere") {
        const r = U.ri(1, 9) * (ri(0, 1) ? 1 : 3);
        if (r > 12) return null;
        const key = piT(4 * r * r * r, 3);
        const wrongs = [[piT(4 * r * r, 3), "mn-vol-r2-not-r3"], [piT(4 * r * r), "mn-vol-surface"], [piT(4 * r * r * r), "mn-vol-no-third"], [piT(r * r * r, 3), "mn-vol-no-four"]];
        return mc({ d, topic: GE, hint: H, stem: `A ball in the shape of a sphere has a radius of ${r} inches. What is the volume of the ball, in cubic inches?`, key, wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`V = (4/3)πr³ for a sphere.`, `(4/3)π(${r})³ = (4/3)π(${r * r * r}) = ${key}.`, `the volume grows with the cube of the radius, so doubling r would multiply it by 8.`, `4πr² is the surface area, not the volume.`) });
      }
      if (kind === "pour") {
        const C = choose([
          { id: "funnel", a: "A cone-shaped funnel", b: "a cylindrical jar" },
          { id: "cup", a: "A paper cup shaped like a cone", b: "a cylindrical glass" },
          { id: "mold", a: "A cone-shaped mold", b: "a cylindrical container" },
        ]);
        const r = U.ri(2, 8), h = U.ri(3, 15), R = r * choose([1, 1, 2]);
        const hc = r * r * h / (3 * R * R);
        const stem = `${C.a} with a radius of ${r} centimeters and a height of ${h} centimeters is filled with water. All the water is poured into ${C.b} with a radius of ${R} centimeters. How high, in centimeters, does the water reach in the ${C.b.split(" ").slice(-1)[0]}?`;
        const wrongs = [[r * r * h / (R * R), "mn-vol-no-third"], [h / 3, R === r ? "mn-vol-ignore-radius" : "mn-vol-ignore-radius"], [r * h / (3 * R), "mn-vol-no-square"], [h, "mn-vol-same-height"]];
        const ok = wrongs.filter(w => !close(w[0], hc)).filter((w, i, arr) => arr.findIndex(z => close(z[0], w[0])) === i).map(w => [fr(Math.round(w[0] * 12), 12), w[1]]);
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
        const wrongs = [[piT(3 * r * r * h + 4 * r * r * r, 3), "mn-vol-whole-sphere"], [piT(r * r * h), "mn-vol-cylinder-only"], [piT(3 * r * r * h + r * r * r, 3), "mn-vol-half-wrong"], [piT(r * r * h + 2 * r * r, 1), "mn-vol-hemi-area"]];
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
        const wrongs = [[V * kn / kd, "mn-sim-linear-volume"], [V * kn * kn / (kd * kd), "mn-sim-area-not-volume"], [V + (kn / kd - 1) * V * 3, "mn-sim-add-scale"]];
        const ok = wrongs.filter(w => isInt(w[0] * 100) && w[0] !== V2 && w[0] > 0).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: GE, hint: H, ctx: C.id, stem: C.t(V, sTxt), key: fmt(V2), answer: V2, wrongs: ok,
          ex: ex(`When every length is multiplied by k, area is multiplied by k² and volume by k³.`, `k = ${sTxt}, so k³ = ${fr(kn * kn * kn, kd * kd * kd)} and the volume is ${V} × ${fr(kn * kn * kn, kd * kd * kd)} = ${fmt(V2)}.`,
            `a cube of side 1 scaled by ${sTxt} has volume (${sTxt})³ = ${fr(kn * kn * kn, kd * kd * kd)}.`, `Multiplying the volume by ${sTxt} (or by its square) applies the scale factor as if volume were a length or an area.`) });
      }
      if (kind === "sphereFromV") {
        const r = U.ri(1, 9) * choose([1, 3]);
        if (r > 15) return null;
        const VN = 4 * r * r * r, VD = 3;
        const stem = `A sphere has a volume of ${piT(VN, VD)} cubic units. What is the radius of the sphere?`;
        const wrongs = [[Math.sqrt(VN / VD) % 1 === 0 ? Math.sqrt(VN / VD) : null, "mn-vol-sqrt-not-cbrt"], [r * r, "mn-vol-square-answer"], [Math.cbrt(VN) % 1 === 0 ? Math.cbrt(VN) : null, "mn-vol-no-third"], [2 * r, "mn-vol-diameter-answer"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] !== r).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: GE, hint: H, stem, key: fmt(r), answer: r, wrongs: ok,
          ex: ex(`Set (4/3)πr³ equal to the volume and solve for r: divide by (4/3)π, then take the cube root.`, `(4/3)πr³ = ${piT(VN, VD)} gives r³ = ${r * r * r}, so r = ${r}.`, `(4/3)π(${r})³ = ${piT(VN, VD)}.`, `The last step is a cube root, not a square root.`) });
      }
      // hemiTank: a hemispherical bowl filled from a cylinder: number of pours
      const R = U.ri(3, 9), r = U.ri(1, 3), h = U.ri(2, 6);
      const bowl = 2 * R * R * R / 3, cup = r * r * h;
      const nP = Math.ceil(bowl / cup - 1e-9);
      if (nP > 60 || nP < 3 || isInt(bowl / cup)) return null;
      const stem = `A bowl is a hemisphere with an inside radius of ${R} inches. It is filled using a cylindrical cup with an inside radius of ${r} inches and a height of ${h} inches. What is the least number of full cups needed to fill the bowl completely?`;
      const wrongs = [[Math.ceil(2 * bowl / cup), "mn-vol-whole-sphere"], [Math.floor(bowl / cup), "mn-vol-round-down"], [Math.ceil(bowl * 3 / cup), "mn-vol-cone-cup"]];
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
      const s = U.ri(2, 12);
      // Vertices: C right angle at origin, A on the x-axis, B on the y-axis.
      let pts, sides, angA;
      if (type === "30") { pts = [[s * Math.sqrt(3), 0], [0, s], [0, 0]]; sides = { BC: [s, 1], AC: [s, 3], AB: [2 * s, 1] }; angA = "30°"; }
      else { pts = [[s, 0], [0, s], [0, 0]]; sides = { BC: [s, 1], AC: [s, 1], AB: [s, 2] }; angA = "45°"; }
      const S = (k) => rad(sides[k][0], sides[k][1]);
      const kinds = d === "medium" ? (type === "30" ? [["AB", "BC"], ["BC", "AB"], ["BC", "AC"]] : [["AC", "AB"], ["AB", "AC"]]) : (type === "30" ? [["AC", "BC"], ["AC", "AB"], ["AB", "AC"], ["area", "AB"]] : [["perim", "AB"], ["area", "AB"]]);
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
          const wrongs = type === "30"
            ? [[rad(s * s, 3), "mn-srt-area-no-half"], [rad(s * s, 1), "mn-srt-wrong-ratio"], [rad(2 * s * s, 3), "mn-srt-hyp-as-leg"]]
            : [[fmt(s * s), "mn-srt-area-no-half"], [`${s * s}√2/2`.replace(/^(\d+)√2\/2$/, (m0, a) => (+a % 2 === 0 ? (+a / 2) + "√2" : m0)), "mn-srt-hyp-as-leg"], [fmt(2 * s * s), "mn-srt-hyp-squared"]];
          return mc({ d, topic: GF, hint: H, fig, stem: `In the triangle shown, what is the area of triangle ABC?`, key, wrongs: wrongs.filter(w => w[0] !== key),
            ex: ex(`Use the side ratios of a ${type === "30" ? "30°-60°-90° triangle (1 : √3 : 2)" : "45°-45°-90° triangle (1 : 1 : √2)"} to find both legs, then area = (1/2) × leg × leg.`,
              type === "30" ? `The hypotenuse is ${2 * s}, so the short leg BC is ${s} and the long leg AC is ${rad(s, 3)}. Area = (1/2)(${s})(${rad(s, 3)}) = ${key}.` : `The hypotenuse is ${rad(s, 2)}, so each leg is ${s}. Area = (1/2)(${s})(${s}) = ${key}.`,
              `the legs ${type === "30" ? `${s} and ${rad(s, 3)}` : `${s} and ${s}`} satisfy the Pythagorean theorem with the hypotenuse.`,
              `The area of a triangle is half of base times height; leaving out the 1/2 doubles it.`) });
        }
        const key = `${2 * s} + ${rad(s, 2)}`;
        const wrongs = [[`${3 * s}`, "mn-srt-hyp-equal-leg"], [`${s} + ${rad(2 * s, 2)}`, "mn-srt-hyp-as-leg"], [`${2 * s} + ${2 * s}`.replace(/^(\d+) \+ \1$/, (m0, a) => fmt(4 * s)), "mn-srt-wrong-ratio"]];
        return mc({ d, topic: GF, hint: H, fig, stem: `In the triangle shown, what is the perimeter of triangle ABC?`.replace("hypotenuse", "hypotenuse"), key: key, wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`A 45°-45°-90° triangle has legs that are equal and a hypotenuse √2 times a leg.`, `The given side ${S(given)} is the hypotenuse, so each leg is ${s}. Perimeter = ${s} + ${s} + ${rad(s, 2)} = ${key}.`,
            `${s}² + ${s}² = 2(${s})² = (${rad(s, 2)})².`, `The hypotenuse is longer than each leg, so it can't equal one of them.`) });
      }
      const [an, ar] = sides[ask];
      const key = rad(an, ar);
      // Named errors, by what is asked and what is given.
      let wrongs;
      if (type === "30") {
        if (ask === "BC") wrongs = [[rad(s, 3), "mn-srt-swap-legs"], [rad(s, 2), "mn-srt-wrong-ratio"], [fmt(2 * s), "mn-srt-hyp-not-leg"]].concat(given === "AC" ? [[fmt(3 * s), "mn-srt-mult-div"]] : []);
        else if (ask === "AC") wrongs = [[fmt(s), "mn-srt-swap-legs"], [rad(s, 2), "mn-srt-wrong-ratio"], [fmt(2 * s), "mn-srt-hyp-not-leg"], [rad(2 * s, 3), "mn-srt-double-wrong-leg"]];
        else wrongs = [[rad(2 * s, 3), "mn-srt-double-wrong-leg"], [rad(s, 2), "mn-srt-wrong-ratio"], [rad(s, 3), "mn-srt-leg-not-hyp"]].concat(given === "AC" ? [[fmt(3 * s), "mn-srt-mult-div"]] : []);
      } else {
        if (ask === "AB") wrongs = [[fmt(2 * s), "mn-srt-double-leg"], [fmt(s), "mn-srt-hyp-equal-leg"], [rad(s, 3), "mn-srt-wrong-ratio"]];
        else wrongs = [[fmt(2 * s), "mn-srt-mult-div"], [rad(s, 2), "mn-srt-hyp-equal-leg"], [s % 2 === 0 ? fmt(s / 2) : `${s}/2`, "mn-srt-half-hyp-45"]];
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
      const kind = d === "medium" ? choose(["findBC", "findDE", "findDB"]) : choose(["findBC2", "area", "areaTrap", "shadow"]);
      const lbl = (P, Q, txt, off) => { const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; return T(m[0] + (off || [0, 0])[0], m[1] + (off || [0, 0])[1], txt); };
      const note = "In the figure, D lies on AB, E lies on AC, and DE is parallel to BC.";
      if (kind === "findBC" || kind === "findDE" || kind === "findDB" || kind === "findBC2") {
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
    { id: "commute", rng: [5, 5, 15], items: "commute times, in minutes, of workers", what: "commute times, in minutes, of a group of workers", axis: "Commute time (minutes)" },
    { id: "exercise", rng: [5, 5, 20], items: "daily exercise times, in minutes, reported by students", what: "minutes of daily exercise reported by a group of students", axis: "Exercise (minutes)" },
    { id: "rain", rng: [10, 10, 40], items: "monthly rainfall totals, in millimeters, for a city", what: "monthly rainfall, in millimeters, in a city over several years", axis: "Rainfall (millimeters)" },
    { id: "points", rng: [5, 40, 60], items: "point totals from games played by a basketball team", what: "points scored per game by a basketball team", axis: "Points per game" },
    { id: "seedlings", rng: [2, 2, 8], items: "seedling heights, in centimeters, measured in a greenhouse", what: "heights, in centimeters, of seedlings in a greenhouse", axis: "Height (centimeters)" },
    { id: "recycle", rng: [5, 10, 30], items: "weekly amounts of recycling, in kilograms, collected at a school", what: "kilograms of recycling collected each week at a school", axis: "Recycling (kilograms)" },
    { id: "sleep", rng: [0.5, 4, 5], items: "nightly amounts of sleep, in hours, reported by students", what: "hours of sleep reported by a group of students", axis: "Sleep (hours)" },
    { id: "quiz", rng: [2, 2, 6], items: "quiz scores from a class", what: "quiz scores in a class", axis: "Quiz score" },
  ];
  function axisItems(lo, hi, step, y, x0, x1, label) {
    const X = (v) => r1(x0 + (v - lo) / (hi - lo) * (x1 - x0));
    const it = [["seg", x0, y, x1, y]];
    for (let v = lo; v <= hi + 1e-9; v += step) { it.push(["seg", X(v), y - 4, X(v), y + 4]); it.push(T(X(v), y + 18, fmt(v))); }
    if (label) it.push(T((x0 + x1) / 2, y + 34, label));
    return { it, X };
  }
  add({
    name: "box-dot", seed: 20261176, topic: DD, domain: "Problem-Solving and Data Analysis", targets: { easy: 0, medium: 50, hard: 40 }, typedShare: 0.25,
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
      if (d === "medium" || ri(0, 1) === 0) {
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
        // hard single-plot: which must be true
        const n = choose([20, 24, 40, 60, 80]);
        const keyTxt = `At least ${n / 2} of the ${n} values are ${md} or more.`;
        const wrongs = [[`The mean of the data is ${md}.`, "mn-box-mean"], [`Exactly ${n / 4} of the values are ${q1}.`, "mn-box-exact"], [`More values are between ${q3} and ${mx} than between ${q1} and ${md}.`, "mn-box-share-length"]];
        return mc({ d: "hard", topic: DD, hint: H, ctx: c.id + "-h", fig, stem: `The box plot summarizes ${n} ${c.items}. Which statement must be true?`, key: keyTxt, wrongs,
          ex: ex(`A box plot shows the five-number summary only: it fixes the median and quartiles, not the mean or exact counts at a value.`,
            `The median is ${md}, so at least half of the ${n} values, ${n / 2}, are ${md} or more.`,
            `each of the other statements needs information a box plot doesn't give (the mean, or how many values equal a quartile), or misreads length as count.`,
            `Each quarter of a box plot holds about the same number of values, however long it looks.`) });
      }
      // Two box plots (hard): compare medians, IQRs, ranges.
      const A5 = pickInc(), B5 = pickInc();
      const { it, X } = axisItems(lo, lo + 10 * step, step, 170, 50, 296, c.axis);
      const draw = (f5, y) => [["seg", X(f5[0]), y, X(f5[1]), y], ["seg", X(f5[3]), y, X(f5[4]), y], ["poly", [X(f5[1]), y - 14, X(f5[3]), y - 14, X(f5[3]), y + 14, X(f5[1]), y + 14]], ["seg", X(f5[2]), y - 14, X(f5[2]), y + 14], ["seg", X(f5[0]), y - 7, X(f5[0]), y + 7], ["seg", X(f5[4]), y - 7, X(f5[4]), y + 7]];
      const G = choose([["Group A", "Group B"], ["Class 1", "Class 2"], ["Site P", "Site Q"], ["Year 1", "Year 2"]]);
      const items = it.concat(draw(A5, 52), draw(B5, 120), [T(46, 56, G[0], "end"), T(46, 124, G[1], "end")]);
      const fig = { type: "geo", w: 320, h: 214, items, alt: `Two box plots of ${c.what}, on an axis from ${lo} to ${lo + 10 * step} marked every ${step}. ${G[0]}: minimum ${A5[0]}, first quartile ${A5[1]}, median ${A5[2]}, third quartile ${A5[3]}, maximum ${A5[4]}. ${G[1]}: minimum ${B5[0]}, first quartile ${B5[1]}, median ${B5[2]}, third quartile ${B5[3]}, maximum ${B5[4]}.` };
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
      return mc({ d: "hard", topic: DD, hint: H, ctx: c.id + "-2", fig, stem: `The box plots summarize the ${c.what} for two groups. Which statement is true?`, key: key[0], wrongs,
        ex: ex(`Read the five-number summary of each plot, then compare the median (center line), the IQR (box width) and the range (whisker to whisker).`,
          `${G[0]}: median ${A5[2]}, IQR ${A5[3]} − ${A5[1]} = ${iqrA}, range ${A5[4]} − ${A5[0]} = ${rgA}. ${G[1]}: median ${B5[2]}, IQR ${B5[3]} − ${B5[1]} = ${iqrB}, range ${B5[4]} − ${B5[0]} = ${rgB}.`,
          `compare each pair of numbers directly.`, `The box shows the middle half of the data; its width is the IQR, while the whiskers set the range.`) });
    },
  });

  return { fams, rad };
};
