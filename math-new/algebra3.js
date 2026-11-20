/*
 * Algebra families, part 3 (brief A8, A9, A10, A11 and the perp rewrite).
 * Template author: xp-content-author, 2026-11-20. Original templates.
 */
"use strict";

module.exports = function (U) {
  const { ri, choose, shuf, fmt, money, fr, co, terms, sg, pn, tm, ex, mc, typed, either, rstep, isInt, dec, gcd } = U;
  const LE = "linear-equations", LG = "line-graphs";
  const fams = [];
  const add = (f) => fams.push(Object.assign({ domain: "Algebra" }, f));
  const tail = (l) => (l.length > 1 ? [l[0]].concat(shuf(l.slice(1))) : l);
  const fx = (m, b, name) => `${name || "f"}(x) = ${terms([[m, "x"], [b, ""]])}`;
  const fxf = (n, dd, b, name) => `${name || "f"}(x) = ${terms([[[n, dd], "x"], [b, ""]])}`;

  // ── A8 Linear function from a table or a graph ──────────────────────────
  const TAB_CTX = [
    { id: "tank", what: "the number of liters of water W in a tank t minutes after it starts filling", xh: "Time (minutes)", yh: "Water in tank (liters)", x: "t", y: "W", m: [5, 25, 5], b: [40, 200, 10], dx: [1, 2, 5], noun: "liters of water in the tank", xu: "minutes", fn: "W" },
    { id: "savings", what: "the amount S, in dollars, in a savings jar w weeks after a saving plan began", xh: "Week", yh: "Savings (dollars)", x: "w", y: "S", m: [10, 40, 5], b: [50, 300, 25], dx: [1, 2, 4], noun: "dollars saved", xu: "weeks", fn: "S" },
    { id: "cooling", what: "the temperature T, in degrees Celsius, of a cup of tea t minutes after it was poured", xh: "Time (minutes)", yh: "Temperature (°C)", x: "t", y: "T", m: [-4, -1, 1], b: [70, 95, 1], dx: [1, 2, 3], noun: "degrees Celsius", xu: "minutes", fn: "T" },
    { id: "distance", what: "a driver's distance D, in miles, from home h hours after noon", xh: "Time (hours)", yh: "Distance from home (miles)", x: "h", y: "D", m: [35, 65, 5], b: [10, 60, 5], dx: [1, 2], noun: "miles from home", xu: "hours", fn: "D" },
    { id: "candles", what: "the height L, in centimeters, of a candle after it has burned for h hours", xh: "Hours burned", yh: "Height (centimeters)", x: "h", y: "L", m: [-3, -1, 1], b: [20, 36, 2], dx: [1, 2], noun: "centimeters tall", xu: "hours", fn: "L" },
  ];
  add({
    name: "lin-table", seed: 20261128, topic: LG, targets: { easy: 30, medium: 80, hard: 0 }, typedShare: 0.4,
    gen(d, wantTyped) {
      const H = "mn-lin-table";
      const useCtx = d === "medium" && ri(0, 2) === 0;
      const graph = d === "medium" && !useCtx && ri(0, 1) === 0;
      if (graph) {
        // A line through two lattice points; ask a value off the grid.
        const m = choose([-3, -2, -1, 1, 2, 3, [1, 2], [-1, 2], [2, 3], [-2, 3], [3, 2], [-3, 2]]);
        const [mn, md] = Array.isArray(m) ? m : [m, 1];
        const b = U.ri(-4, 4);
        const X = choose([12, 15, 18, 20, -12, -15]) ;
        if (!isInt(mn * X / md)) return null;
        const val = mn * X / md + b;
        const fig = { type: "xy", x: [-6, 6, 1], y: [-6, 6, 1], curves: [{ k: "line", m: mn / md, b }], name: "y = f(x)" };
        // Need two lattice points in the window.
        let pts = 0; for (let x = -6; x <= 6; x++) { const y = mn * x / md + b; if (isInt(y) && y >= -6 && y <= 6) pts++; }
        if (pts < 2) return null;
        const stem = `The graph of the linear function f is shown. What is the value of f(${fmt(X)})?`;
        const exs = ex(`Read the y-intercept and the slope from points where the line crosses grid corners, then evaluate.`,
          `The line crosses the y-axis at ${fmt(b)} and ${mn < 0 ? "falls " + fmt(-mn) : "rises " + fmt(mn)} for every ${md} to the right, so f(x) = ${terms([[[mn, md], "x"], [b, ""]])} and f(${fmt(X)}) = ${fr(mn * X, md)} ${sg(b)} = ${fmt(val)}.`,
          `f(0) = ${fmt(b)} matches the graph, and f(${md}) = ${fmt(mn + b)} is on the line.`,
          `Using the run as the slope (or rise ÷ run upside down) gives a line through the y-intercept with the wrong steepness.`);
        const wrongs = [[dec(md * X / mn + b), "mn-table-recip"], [dec(mn * X / md - b), "mn-table-int-sign"], [dec(mn * X / md), "mn-model-nofee"], [dec(-mn * X / md + b), "mn-table-slope-sign"]];
        const ok = wrongs.filter(w => isInt(w[0] * 100) && w[0] !== val).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: LG, hint: H, stem, key: fmt(val), answer: val, ex: exs, fig, wrongs: tail(ok) });
      }
      if (useCtx) {
        const c = choose(TAB_CTX);
        const m = rstep(...c.m), b = rstep(...c.b), dx = choose(c.dx);
        const x0 = choose([1, 2, 3]) * dx;
        const xs = [0, 1, 2, 3].map(i => x0 + i * dx);
        const rows = xs.map(x => [fmt(x), fmt(m * x + b)]);
        const fig = { type: "table", title: c.yh.replace(/ \(.*\)$/, "") + " by " + c.xh.replace(/ \(.*\)$/, "").toLowerCase(), cols: [c.xh, c.yh], rows };
        const askB = ri(0, 1) === 0;
        if (askB) {
          const stem = `The table shows ${c.what} for several values of ${c.x}. The relationship is linear. What is the value of ${c.fn} when ${c.x} = 0?`;
          const exs = ex(`Find the rate from two rows, then step back to ${c.x} = 0.`,
            `Each step of ${dx} in ${c.x} changes ${c.fn} by ${fmt(m * dx)}, so the rate is ${fmt(m)} per unit. Going back ${x0} units from the first row: ${fmt(m * x0 + b)} − ${pn(m)} × ${x0} = ${fmt(b)}.`,
            `${fmt(b)} ${sg(m)} × ${fmt(xs[2])} = ${fmt(m * xs[2] + b)}, the third row.`,
            `Taking the change between rows (${fmt(m * dx)}) as the rate per unit forgets that the rows are ${dx} apart.`);
          const wrongs = [[m * x0 + b - m * dx * x0, "mn-table-norun"], [m * x0 + b - m, "mn-model-one-unit"], [m * x0 + b, "mn-model-first-value"], [b + 2 * m * x0, "mn-model-sign"]];
          const ok = wrongs.filter(w => w[0] !== b && w[0] > 0).map(w => [fmt(w[0]), w[1]]);
          return either(wantTyped, { d, topic: LG, hint: H, ctx: c.id, stem, key: fmt(b), answer: b, fig, ex: exs, wrongs: tail(ok) });
        }
        const X = xs[3] + choose([2, 3, 4]) * dx;
        const val = m * X + b;
        if (val <= 0) return null;
        const stem = `The table shows values of a linear function ${c.fn}, where ${c.x} is measured in ${c.xu}. What is the value of ${c.fn} when ${c.x} = ${fmt(X)}?`;
        const exs = ex(`Find the constant rate of change from the table, then extend the pattern.`,
          `${c.fn} changes by ${fmt(m * dx)} for each increase of ${dx} in ${c.x}, so the rate is ${fmt(m)} per unit. From ${c.x} = ${fmt(xs[3])}: ${fmt(m * xs[3] + b)} ${sg(m)} × ${X - xs[3]} = ${fmt(val)}.`,
          `${fmt(b)} ${sg(m)} × ${fmt(X)} = ${fmt(val)}, using the value at ${c.x} = 0.`,
          `Adding the row-to-row change once for each unit of ${c.x} counts the change ${dx} times too often.`);
        const wrongs = [[m * xs[3] + b + m * dx * (X - xs[3]), "mn-table-norun"], [dec((m * xs[0] + b) * X / xs[0]), "mn-model-ratio"], [m * X, "mn-model-nofee"]];
        const ok = wrongs.filter(w => w[0] !== val && w[0] > 0 && isInt(w[0] * 10)).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: LG, hint: H, ctx: c.id, stem, key: fmt(val), answer: val, fig, ex: exs, wrongs: tail(ok) });
      }
      // Abstract table.
      const m = U.ri(1, 7) * choose([1, -1]), b = U.ri(-9, 12);
      if (b === 0 || Math.abs(m) === Math.abs(b)) return null;
      if (d === "easy") {
        const xs = [0, 1, 2, 3];
        const fig = { type: "table", title: "Values of the linear function f", cols: ["x", "f(x)"], rows: xs.map(x => [fmt(x), fmt(m * x + b)]) };
        const key = fx(m, b);
        const wrongs = [[fx(b, m), "line-swap"], [fx(-m, b), "line-slope-sign"], [fx(m + b, 0), "mn-table-ratio"], [fx(m, m + b), "mn-model-int-point"]];
        const ok = wrongs.filter(w => w[0] !== key && !/f\(x\) = 0$/.test(w[0]));
        return mc({ d, topic: LG, hint: H, stem: "The table shows four values of x and their corresponding values of f(x), where f is a linear function. Which equation defines f?", key, fig,
          wrongs: tail(ok),
          ex: ex(`The value at x = 0 is the y-intercept; the change from one row to the next (x up by 1) is the slope.`,
            `f(0) = ${fmt(b)}, and f(x) changes by ${fmt(m)} each time x increases by 1, so ${key}.`,
            `${tm(m, 3)} ${sg(b)} = ${fmt(3 * m + b)}, the last row.`,
            `The slope is the change between rows, not a single row's f(x) divided by x.`) });
      }
      const dx = choose([2, 3]), x0 = U.ri(-3, 3);
      if (x0 === 0) return null;
      const xs = [0, 1, 2, 3].map(i => x0 + i * dx);
      if (xs.includes(0)) return null;
      const fig = { type: "table", title: "Values of the linear function f", cols: ["x", "f(x)"], rows: xs.map(x => [fmt(x), fmt(m * x + b)]) };
      const askEq = ri(0, 1) === 0;
      if (askEq) {
        const key = fx(m, b);
        const bn = m * x0 + b - m * dx * x0;
        const wrongs = [[fx(m * dx, bn), "mn-table-norun"], [fx(m, m * x0 + b), "mn-model-int-point"], [fx(-m, b + 2 * m * x0), "line-slope-sign"], [fx(b, m), "line-swap"]];
        const ok = wrongs.filter(w => w[0] !== key && !/f\(x\) = 0$/.test(w[0]) && !/= [−-]?\d+x$/.test(w[0]));
        return mc({ d, topic: LG, hint: H, stem: "The table shows several values of x and f(x) for the linear function f. Which equation defines f?", key, fig, wrongs: tail(ok),
          ex: ex(`Slope = (change in f(x)) ÷ (change in x) between two rows; then use one row to find the y-intercept.`,
            `From x = ${fmt(xs[0])} to x = ${fmt(xs[1])}, f(x) changes by ${fmt(m * dx)}, so the slope is ${fmt(m * dx)} ÷ ${dx} = ${fmt(m)}. Then ${fmt(m * x0 + b)} = ${tm(m, fmt(x0))} + b gives b = ${fmt(b)}.`,
            `${tm(m, fmt(xs[3]))} ${sg(b)} = ${fmt(m * xs[3] + b)}, the last row.`,
            `The x-values go up by ${dx}, not 1, so the change between rows is ${dx} times the slope.`) });
      }
      const stem = `The table shows several values of x and f(x) for the linear function f. What is the value of f(0)?`;
      const wrongs = [[m * x0 + b - m * dx * x0, "mn-table-norun"], [m * x0 + b, "mn-model-first-value"], [m * x0 + b + m * x0, "mn-model-sign"], [m * x0 + b - m, "mn-model-one-unit"]];
      const ok = wrongs.filter(w => w[0] !== b).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: LG, hint: H, stem, key: fmt(b), answer: b, fig, wrongs: tail(ok),
        ex: ex(`Find the slope from two rows, then move along the line to x = 0.`,
          `The slope is ${fmt(m * dx)} ÷ ${dx} = ${fmt(m)}. From x = ${fmt(x0)}, f(0) = ${fmt(m * x0 + b)} − ${tm(m, fmt(x0))} = ${fmt(b)}.`,
          `${tm(m, fmt(xs[1]))} ${sg(b)} = ${fmt(m * xs[1] + b)}, the second row.`,
          `The x-values are ${dx} apart, so the change between rows is not the slope itself.`) });
    },
  });

  // ── A9 Solve a formula for a variable ───────────────────────────────────
  const FORM_CTX = [
    { id: "kayak", y: "C", x: "h", m: [8, 18, 1], b: [10, 30, 5], form: "A", text: (e) => `The cost C, in dollars, of renting a kayak for h hours is given by ${e}.` },
    { id: "shipping", y: "S", x: "w", m: [2.5, 6, 0.5], b: [4, 12, 1], form: "A", text: (e) => `A shipping company charges S dollars to send a package that weighs w pounds, where ${e}.` },
    { id: "taxi", y: "F", x: "m", m: [1.75, 3.25, 0.25], b: [2, 5, 0.5], form: "A", text: (e) => `The fare F, in dollars, for a taxi ride of m miles is ${e}.` },
    { id: "storage", y: "U", x: "p", m: [0.02, 0.08, 0.01], b: [12, 30, 2], form: "A", text: (e) => `The storage U, in gigabytes, used on a phone with p photos on it is estimated by ${e}.` },
    { id: "painter", y: "t", x: "A", m: [80, 150, 10], b: [0.5, 2, 0.5], form: "C", text: (e) => `A painter estimates the time t, in hours, needed to paint a surface of A square feet with ${e}.` },
    { id: "hike", y: "T", x: "d", m: [2, 4, 1], b: [0.5, 1.5, 0.5], form: "C", text: (e) => `A guidebook estimates the time T, in hours, for a hike of d miles as ${e}.` },
    { id: "pressure", y: "P", x: "d", m: [0.4, 0.5, 0.1], b: [14, 15, 1], form: "A", text: (e) => `The pressure P, in pounds per square inch, at a depth of d feet below the surface of a lake is modeled by ${e}.` },
    { id: "membership", y: "M", x: "n", m: [6, 15, 1], b: [20, 60, 5], form: "B", text: (e) => `A club's cost M, in dollars, for a trip with n members is ${e}, where a grant covers the costs of the first ${(e.match(/− (\d+)\)/) || [0, 2])[1]} members.` },
    { id: "profit", y: "P", x: "n", m: [3, 12, 1], b: [50, 300, 25], form: "Aminus", text: (e) => `The profit P, in dollars, that a food stand makes from selling n meals in a day is ${e}.` },
    { id: "battery", y: "B", x: "t", m: [4, 12, 1], b: [80, 100, 5], form: "Aminus2", text: (e) => `The charge B, in percent, left on a tablet t hours after it is unplugged is ${e}.` },
  ];
  // Symbolic formulas (hard): [stem, key, [[wrong, code]×3], explanation parts].
  const SYM = [
    ["F = (9/5)C + 32", "C", "C = (5/9)(F − 32)", [["C = (5/9)F − 32", "mn-formula-order"], ["C = (9/5)(F − 32)", "mn-formula-noinvert"], ["C = (5/9)(F + 32)", "mn-formula-sign"]],
      "Subtract 32 from both sides, then multiply by 5/9: F − 32 = (9/5)C, so C = (5/9)(F − 32).", "with C = 100, F = 212, and (5/9)(212 − 32) = 100.", "Undoing the operations in the wrong order (multiplying before subtracting 32) gives (5/9)F − 32."],
    ["A = (1/2)h(b + c)", "b", "b = 2A/h − c", [["b = 2A − hc", "mn-formula-order"], ["b = A/(2h) − c", "mn-formula-noinvert"], ["b = 2A/h + c", "mn-formula-sign"]],
      "Multiply by 2 and divide by h: 2A/h = b + c. Then subtract c: b = 2A/h − c.", "with h = 2, b = 3, c = 5, A = 8, and 2(8)/2 − 5 = 3.", "Dividing by 2h instead of multiplying by 2 treats the 1/2 the wrong way."],
    ["v = u + at", "a", "a = (v − u)/t", [["a = v/t − u", "mn-formula-order"], ["a = (v + u)/t", "mn-formula-sign"], ["a = t(v − u)", "mn-formula-noinvert"]],
      "Subtract u, then divide by t: at = v − u, so a = (v − u)/t.", "with u = 2, a = 3, t = 4, v = 14, and (14 − 2)/4 = 3.", "Dividing only v by t (v/t − u) undoes the operations in the wrong order."],
    ["S = 180(n − 2)", "n", "n = S/180 + 2", [["n = (S + 2)/180", "mn-formula-order"], ["n = S/180 − 2", "mn-formula-sign"], ["n = 180S + 2", "mn-formula-noinvert"]],
      "Divide by 180 first, then add 2: S/180 = n − 2, so n = S/180 + 2.", "a pentagon has n = 5 and S = 540; 540/180 + 2 = 5.", "Adding 2 before dividing by 180 reverses the order of the steps."],
    ["A = P(1 + rt)", "t", "t = (A − P)/(Pr)", [["t = (A − 1)/(Pr)", "mn-formula-distribute"], ["t = A/(Pr) − P", "mn-formula-order"], ["t = (A − P)/r", "mn-formula-partial"]],
      "Expand: A = P + Prt. Subtract P and divide by Pr: t = (A − P)/(Pr).", "with P = 100, r = 0.05, t = 2, A = 110, and (110 − 100)/(100 × 0.05) = 2.", "Subtracting 1 instead of P comes from dividing only part of the right side by P."],
    ["P = 2(l + w)", "w", "w = P/2 − l", [["w = P − 2l", "mn-formula-partial"], ["w = 2P − l", "mn-formula-noinvert"], ["w = P/2 + l", "mn-formula-sign"]],
      "Divide by 2, then subtract l: P/2 = l + w, so w = P/2 − l.", "with l = 5, w = 3, P = 16, and 16/2 − 5 = 3.", "Writing w = P − 2l forgets that w is also doubled; it would need to be divided by 2 as well."],
    ["A = P + Prt", "P", "P = A/(1 + rt)", [["P = A(1 + rt)", "mn-formula-noinvert"], ["P = A/(rt)", "mn-formula-partial"], ["P = A − rt", "mn-formula-distribute"]],
      "Factor P out of the right side: A = P(1 + rt). Then divide by (1 + rt): P = A/(1 + rt).", "with P = 200, r = 0.1, t = 3, A = 260, and 260/(1 + 0.3) = 200.", "A = P + Prt has P in two terms, so P must be factored out first; writing P = A − Prt would leave P on both sides."],
    ["1/f = 1/a + 1/b", "f", "f = ab/(a + b)", [["f = a + b", "mn-formula-recip-sum"], ["f = (a + b)/(ab)", "mn-formula-recip"], ["f = ab", "mn-formula-partial"]],
      "Add the fractions: 1/a + 1/b = (b + a)/(ab). Then take the reciprocal of both sides: f = ab/(a + b).", "with a = 3 and b = 6, 1/3 + 1/6 = 1/2, so f = 2, and 18/9 = 2.", "The reciprocal of a sum is not the sum of the reciprocals, so f = a + b is wrong."],
    ["K = (1/2)mv²", "v (v > 0)", "v = √(2K/m)", [["v = 2K/m", "mn-formula-nosqrt"], ["v = √(K/(2m))", "mn-formula-noinvert"], ["v = √(2Km)", "mn-formula-noinvert"]],
      "Multiply by 2 and divide by m: v² = 2K/m. Then take the positive square root: v = √(2K/m).", "with m = 2 and v = 3, K = 9, and √(18/2) = 3.", "Stopping at 2K/m gives v², not v."],
    ["V = πr²h", "h", "h = V/(πr²)", [["h = V − πr²", "mn-formula-subtract"], ["h = πr²/V", "mn-formula-recip"], ["h = V/(πr)", "mn-formula-partial"]],
      "h is multiplied by πr², so divide both sides by πr²: h = V/(πr²).", "with r = 1 and h = 4, V = 4π, and 4π/π = 4.", "Subtracting πr² undoes an addition, but h is multiplied by πr²."],
    ["M = (a + b + c)/3", "c", "c = 3M − a − b", [["c = M/3 − a − b", "mn-formula-noinvert"], ["c = 3M + a + b", "mn-formula-sign"], ["c = 3(M − a − b)", "mn-formula-order"]],
      "Multiply by 3: 3M = a + b + c. Then subtract a and b: c = 3M − a − b.", "with a = 2, b = 4, c = 9, M = 5, and 15 − 2 − 4 = 9.", "Subtracting a and b before multiplying by 3 makes c = 3(M − a − b), which subtracts them three times."],
    ["S = (n/2)(a + l)", "l", "l = 2S/n − a", [["l = 2S − na", "mn-formula-partial"], ["l = S/(2n) − a", "mn-formula-noinvert"], ["l = 2S/n + a", "mn-formula-sign"]],
      "Multiply by 2/n: 2S/n = a + l. Then subtract a: l = 2S/n − a.", "with n = 4, a = 1, l = 7, S = 16, and 2(16)/4 − 1 = 7.", "Multiplying by n/2 instead of 2/n turns the coefficient the wrong way up."],
    ["P = I²R", "I (I > 0)", "I = √(P/R)", [["I = P/R", "mn-formula-nosqrt"], ["I = √(PR)", "mn-formula-noinvert"], ["I = √P − R", "mn-formula-subtract"]],
      "Divide by R: I² = P/R. Then take the positive square root: I = √(P/R).", "with I = 3 and R = 2, P = 18, and √(18/2) = 3.", "P/R is I², not I; the square root is the last step."],
    ["A = 2πr² + 2πrh", "h", "h = (A − 2πr²)/(2πr)", [["h = A/(2πr) − 2πr²", "mn-formula-order"], ["h = (A − 2πr²)/(2π)", "mn-formula-partial"], ["h = A − 2πr² − 2πr", "mn-formula-subtract"]],
      "Subtract 2πr², then divide by 2πr: 2πrh = A − 2πr², so h = (A − 2πr²)/(2πr).", "with r = 1 and h = 3, A = 2π + 6π = 8π, and (8π − 2π)/(2π) = 3.", "Dividing only A by 2πr (and not the 2πr² too) undoes the steps in the wrong order."],
    ["x = (y + 3)/(y − 2)", "y", "y = (2x + 3)/(x − 1)", [["y = (x + 3)/(x − 2)", "mn-formula-swap-letters"], ["y = (2x − 3)/(x + 1)", "mn-formula-sign"], ["y = 2x + 3", "mn-formula-partial"]],
      "Multiply by (y − 2): xy − 2x = y + 3. Collect the y-terms: xy − y = 2x + 3, so y(x − 1) = 2x + 3 and y = (2x + 3)/(x − 1).", "with y = 7, x = 10/5 = 2, and (4 + 3)/(2 − 1) = 7.", "Collecting the y-terms on one side and factoring out y is the step that is easy to miss; an answer that still contains y hasn't solved for it."],
    ["q = (p − c)/c", "c", "c = p/(q + 1)", [["c = p(q + 1)", "mn-formula-noinvert"], ["c = p/q − 1", "mn-formula-order"], ["c = p/q", "mn-formula-partial"]],
      "Multiply by c: qc = p − c. Add c and factor: c(q + 1) = p, so c = p/(q + 1).", "with c = 4 and p = 10, q = 6/4 = 1.5, and 10/2.5 = 4.", "Stopping at c = p − qc leaves c on both sides; collect the c-terms and factor c out."],
    ["T = (D − 1500)/150 + 2", "D", "D = 150(T − 2) + 1500", [["D = 150T − 2 + 1500", "mn-formula-order"], ["D = (T − 2)/150 + 1500", "mn-formula-noinvert"], ["D = 150(T + 2) + 1500", "mn-formula-sign"]],
      "Subtract 2, multiply by 150, then add 1500: D = 150(T − 2) + 1500.", "D = 1800 gives T = 300/150 + 2 = 4, and 150(2) + 1500 = 1800.", "The steps are undone in reverse order, so the 2 is subtracted before multiplying by 150."],
    ["y = (3x − 4)/5", "x", "x = (5y + 4)/3", [["x = (5y − 4)/3", "mn-formula-sign"], ["x = 5y/3 + 4", "mn-formula-order"], ["x = (3y + 4)/5", "mn-formula-swap-letters"]],
      "Multiply by 5, add 4, then divide by 3: 5y = 3x − 4, so x = (5y + 4)/3.", "x = 3 gives y = 1, and (5 + 4)/3 = 3.", "Adding 4 after dividing by 3 undoes the steps in the wrong order."],
    ["E = mgh + (1/2)mv²", "h", "h = (E − (1/2)mv²)/(mg)", [["h = E/(mg) − (1/2)mv²", "mn-formula-order"], ["h = (E − (1/2)mv²)/g", "mn-formula-partial"], ["h = E − (1/2)mv² − mg", "mn-formula-subtract"]],
      "First subtract (1/2)mv², then divide by mg: mgh = E − (1/2)mv², so h = (E − (1/2)mv²)/(mg).", "with m = 2, g = 10, h = 3, v = 2, E = 60 + 4 = 64, and (64 − 4)/20 = 3.", "Dividing E alone by mg leaves the (1/2)mv² term without the same division."],
    ["d = (n/2)(2a + (n − 1)k)", "a", "a = d/n − (n − 1)k/2", [["a = 2d/n − (n − 1)k", "mn-formula-partial"], ["a = d/n + (n − 1)k/2", "mn-formula-sign"], ["a = 2d − (n − 1)k/n", "mn-formula-order"]],
      "Multiply by 2/n: 2d/n = 2a + (n − 1)k. Then subtract (n − 1)k and divide by 2: a = d/n − (n − 1)k/2.", "with n = 3, a = 1, k = 2, d = (3/2)(2 + 4) = 9, and 9/3 − 2 = 1.", "Forgetting to divide the last step by 2 gives 2a, not a."],
  ];
  add({
    name: "lit-formula", seed: 20261129, topic: LE, targets: { easy: 0, medium: 70, hard: 40 }, typedShare: 0.15,
    gen(d, wantTyped) {
      const H = "mn-formula";
      if (d === "hard") {
        // Symbolic formulas, plus "factor out" models with numbers.
        if (ri(0, 1) === 0) {
          const f = choose(SYM);
          const [formula, solveFor, key, wrongs, step, check, trap] = f;
          const v = solveFor.split(" ")[0];
          const stem = `The formula  ${formula}  relates the variables shown. Which equation correctly expresses ${solveFor.includes("(") ? v + ", for " + solveFor.replace(/^.*\((.*)\)$/, "$1") + "," : v} in terms of the other variables?`;
          return mc({ d, topic: LE, hint: H, ctx: "sym-" + v + formula.length, stem, key, wrongs,
            ex: ex(`Undo the operations on ${v} in reverse order, doing the same thing to both sides each time.`, step, check, trap + (U.words(step + check + trap) < 25 ? " Substituting simple numbers into the original formula is a quick way to test each choice." : "")) });
        }
        // Sale price S = L − rL (r a decimal rate): L = S/(1 − r). Or total T = n + kn (with tax).
        const c = choose([
          { id: "sale", txt: (r) => `A store's sale price S, in dollars, for an item with list price L is S = L − ${r}L.`, y: "S", x: "L", sign: -1, ask: "Which equation gives the list price L in terms of the sale price S?" },
          { id: "tax", txt: (r) => `The total cost T, in dollars, of a purchase with price p, including sales tax, is T = p + ${r}p.`, y: "T", x: "p", sign: 1, ask: "Which equation gives the price p in terms of the total cost T?" },
          { id: "tip", txt: (r) => `The total bill B, in dollars, for a meal that costs m dollars, with the tip added, is B = m + ${r}m.`, y: "B", x: "m", sign: 1, ask: "Which equation gives the cost of the meal m in terms of the total bill B?" },
          { id: "grow", txt: (r) => `A town planner models next year's population N from this year's population P with N = P + ${r}P.`, y: "N", x: "P", sign: 1, ask: "Which equation gives this year's population P in terms of next year's population N?" },
          { id: "shrink", txt: (r) => `After drying, a batch of fruit that weighed w grams fresh weighs D = w − ${r}w grams.`, y: "D", x: "w", sign: -1, ask: "Which equation gives the fresh weight w in terms of the dried weight D?" },
        ]);
        // Realistic rates for each context.
        const r = choose({ sale: [0.15, 0.2, 0.25, 0.3, 0.35, 0.4], tax: [0.05, 0.06, 0.07, 0.08], tip: [0.15, 0.18, 0.2], grow: [0.02, 0.03, 0.04, 0.05], shrink: [0.3, 0.35, 0.4, 0.5, 0.6] }[c.id]);
        const f = dec(1 + c.sign * r);
        const key = `${c.x} = ${c.y}/${fmt(f)}`;
        const wrongs = [[`${c.x} = ${c.y} ${c.sign < 0 ? "+" : "−"} ${co(r)}${c.y}`, "mn-formula-percent-back"], [`${c.x} = ${co(f)}${c.y}`, "mn-formula-noinvert"], [`${c.x} = ${c.y}/${fmt(r)}`, "mn-formula-partial"]];
        return mc({ d, topic: LE, hint: H, ctx: "fac-" + c.id, stem: c.txt(r) + " " + c.ask, key, wrongs,
          ex: ex(`${c.x} appears in two terms, so factor it out before dividing.`,
            `${c.y} = ${c.x}(1 ${c.sign < 0 ? "−" : "+"} ${fmt(r)}) = ${co(f)}${c.x}, so ${c.x} = ${c.y}/${fmt(f)}.`,
            `with ${c.x} = 100, ${c.y} = ${fmt(100 * f)}, and ${fmt(100 * f)}/${fmt(f)} = 100.`,
            `${c.sign < 0 ? "Adding" : "Subtracting"} ${co(r)}${c.y} takes the percent of the wrong amount: the ${fmt(r * 100)}% was of ${c.x}, not of ${c.y}.`) });
      }
      const c = choose(FORM_CTX);
      const m = dec(rstep(...c.m)), b = dec(rstep(...c.b));
      if (m === 1) return null;
      const Y = c.y, X = c.x;
      let eqn, key, wrongs, step, check;
      if (c.form === "A" || c.form === "Aminus") {
        const s = c.form === "A" ? 1 : -1;
        eqn = `${Y} = ${co(m)}${X} ${s > 0 ? "+" : "−"} ${fmt(b)}`;
        key = `${X} = (${Y} ${s > 0 ? "−" : "+"} ${fmt(b)})/${fmt(m)}`;
        wrongs = [[`${X} = ${Y}/${fmt(m)} ${s > 0 ? "−" : "+"} ${fmt(b)}`, "mn-formula-order"], [`${X} = (${Y} ${s > 0 ? "+" : "−"} ${fmt(b)})/${fmt(m)}`, "mn-formula-sign"], [`${X} = ${fmt(m)}(${Y} ${s > 0 ? "−" : "+"} ${fmt(b)})`, "mn-formula-noinvert"]];
        step = `First ${s > 0 ? "subtract" : "add"} ${fmt(b)}: ${Y} ${s > 0 ? "−" : "+"} ${fmt(b)} = ${co(m)}${X}. Divide by ${fmt(m)}: ${key}.`;
        const xv = 10; check = `${X} = ${xv} gives ${Y} = ${fmt(dec(m * xv + s * b))}, and (${fmt(dec(m * xv + s * b))} ${s > 0 ? "−" : "+"} ${fmt(b)})/${fmt(m)} = ${xv}.`;
      } else if (c.form === "Aminus2") {
        eqn = `${Y} = ${fmt(b)} − ${co(m)}${X}`;
        key = `${X} = (${fmt(b)} − ${Y})/${fmt(m)}`;
        wrongs = [[`${X} = (${Y} − ${fmt(b)})/${fmt(m)}`, "mn-formula-sign"], [`${X} = ${fmt(b)} − ${Y}/${fmt(m)}`, "mn-formula-order"], [`${X} = ${fmt(m)}(${fmt(b)} − ${Y})`, "mn-formula-noinvert"]];
        step = `First add ${co(m)}${X} and subtract ${Y}: ${co(m)}${X} = ${fmt(b)} − ${Y}. Divide by ${fmt(m)}: ${key}.`;
        check = `${X} = 5 gives ${Y} = ${fmt(dec(b - 5 * m))}, and (${fmt(b)} − ${fmt(dec(b - 5 * m))})/${fmt(m)} = 5.`;
      } else if (c.form === "B") {
        const k0 = U.ri(2, 6);
        eqn = `${Y} = ${fmt(m)}(${X} − ${k0})`;
        key = `${X} = ${Y}/${fmt(m)} + ${k0}`;
        wrongs = [[`${X} = (${Y} + ${k0})/${fmt(m)}`, "mn-formula-order"], [`${X} = ${Y}/${fmt(m)} − ${k0}`, "mn-formula-sign"], [`${X} = ${co(m)}${Y} + ${k0}`, "mn-formula-noinvert"]];
        step = `First divide by ${fmt(m)}: ${Y}/${fmt(m)} = ${X} − ${k0}. Then add ${k0}: ${key}.`;
        check = `${X} = 10 gives ${Y} = ${fmt(m * (10 - k0))}, and ${fmt(m * (10 - k0))}/${fmt(m)} + ${k0} = 10.`;
      } else {
        // C: Y = X/m + b
        eqn = `${Y} = ${X}/${fmt(m)} + ${fmt(b)}`;
        key = `${X} = ${fmt(m)}(${Y} − ${fmt(b)})`;
        wrongs = [[`${X} = ${co(m)}${Y} − ${fmt(b)}`, "mn-formula-order"], [`${X} = (${Y} − ${fmt(b)})/${fmt(m)}`, "mn-formula-noinvert"], [`${X} = ${fmt(m)}(${Y} + ${fmt(b)})`, "mn-formula-sign"]];
        step = `First subtract ${fmt(b)}: ${Y} − ${fmt(b)} = ${X}/${fmt(m)}. Multiply by ${fmt(m)}: ${key}.`;
        check = `${X} = ${fmt(m * 4)} gives ${Y} = ${fmt(dec(4 + b))}, and ${fmt(m)}(${fmt(dec(4 + b))} − ${fmt(b)}) = ${fmt(m * 4)}.`;
      }
      // Medium: rearrange, or the change in X for a given change in Y.
      if (ri(0, 2) === 0 && (c.form === "A" || c.form === "Aminus" || c.form === "C" || c.form === "B")) {
        const dY = c.form === "C" ? choose([2, 3, 4]) : dec(m * choose([2, 3, 4, 5, 6]));
        const cst = c.form === "B" ? eqn.match(/− (\d+)\)$/)[1] * 1 : b;
        const dX = c.form === "C" ? dec(dY * m) : dec(dY / m);
        const stem = `${c.text(eqn)} Based on this formula, if ${Y} increases by ${fmt(dY)}, by how much does ${X} increase?`;
        const wrongs2 = [[c.form === "C" ? dec(dY / m) : dec(dY * m), "mn-formula-noinvert"], [Math.abs(dec(dY - cst)), "mn-formula-constant"], [fmt(dY), "mn-formula-same-change"]]
          .map(w => [typeof w[0] === "number" ? fmt(w[0]) : w[0], w[1]]).filter(w => w[0] !== fmt(dX) && w[0] !== "0");
        return either(wantTyped, { d, topic: LE, hint: H, ctx: c.id + "-chg", stem, key: fmt(dX), answer: dX, wrongs: tail(wrongs2),
          ex: ex(`Solve for ${X}; the number multiplying ${Y} tells how ${X} changes when ${Y} changes. The constant doesn't affect a change.`,
            `${key}, so each increase of 1 in ${Y} ${c.form === "C" ? "adds " + fmt(m) : "adds 1/" + fmt(m)} to ${X}; an increase of ${fmt(dY)} adds ${fmt(dX)}.`,
            check, `The constant ${fmt(cst)} cancels when you compare two values, so it plays no part in the change.`) });
      }
      return mc({ d, topic: LE, hint: H, ctx: c.id, stem: `${c.text(eqn)} Which equation gives ${X} in terms of ${Y}?`, key, wrongs,
        ex: ex(`Undo the operations on ${X} in reverse order.`, step, check, `Dividing before undoing the ${c.form === "C" ? "added constant" : "constant term"} (or multiplying where you should divide) is the usual slip.`) });
    },
  });

  // ── A10 Absolute value in context, and |ax − b| = c ──────────────────────
  const TOL = [
    { id: "rods", v: "L", c: [100, 150, 5], t: [0.5, 2, 0.5], u: "centimeters", txt: (c, t) => `A machine cuts metal rods that are supposed to be ${fmt(c)} centimeters long. A rod passes inspection if its length L, in centimeters, is within ${fmt(t)} centimeter${t === 1 ? "" : "s"} of that length.`, what: "lengths L of rods that pass inspection" },
    { id: "thermo", v: "T", c: [64, 72, 1], t: [2, 4, 1], u: "degrees Fahrenheit", txt: (c, t) => `A thermostat is set to ${c}°F. The heating system keeps the room temperature T, in degrees Fahrenheit, within ${t} degrees of the setting.`, what: "room temperatures T the system allows" },
    { id: "cereal", v: "w", c: [400, 600, 10], t: [5, 12, 1], u: "grams", txt: (c, t) => `A cereal box is labeled ${c} grams. The factory accepts a box if its weight w, in grams, differs from the label by no more than ${t} grams.`, what: "weights w the factory accepts" },
    { id: "bottle", v: "v", c: [330, 750, 10], t: [3, 8, 1], u: "milliliters", txt: (c, t) => `A bottling machine is set to fill ${c}-milliliter bottles. A bottle is accepted if the volume v, in milliliters, is at most ${t} milliliters away from ${c}.`, what: "volumes v that are accepted" },
    { id: "oven", v: "F", c: [325, 450, 25], t: [10, 20, 5], u: "degrees Fahrenheit", txt: (c, t) => `An oven set to ${c}°F actually heats to a temperature F, in degrees Fahrenheit, that is within ${t} degrees of the setting.`, what: "possible oven temperatures F" },
    { id: "lap", v: "s", c: [70, 90, 1], t: [1.5, 4, 0.5], u: "seconds", txt: (c, t) => `A swim coach wants every lap time s, in seconds, to be within ${fmt(t)} seconds of a target of ${c} seconds.`, what: "lap times s that meet the coach's goal" },
    { id: "loaf", v: "g", c: [700, 900, 50], t: [15, 30, 5], u: "grams", txt: (c, t) => `A bakery sells loaves labeled ${c} grams. A loaf is sold only if its weight g, in grams, is no more than ${t} grams from the label.`, what: "weights g of loaves that are sold" },
    { id: "ph", v: "p", c: [7.2, 7.6, 0.1], t: [0.1, 0.3, 0.1], u: "", txt: (c, t) => `A pool's pH level p is safe when it is within ${fmt(t)} of ${fmt(c)}.`, what: "safe pH levels p" },
    { id: "box", v: "x", c: [30, 48, 2], t: [0.25, 1, 0.25], u: "inches", txt: (c, t) => `A shipping box is specified to be ${c} inches long. A box is usable if its length x, in inches, differs from ${c} by at most ${fmt(t)} inch${t === 1 ? "" : "es"}.`, what: "lengths x of usable boxes" },
  ];
  add({
    name: "abs-context", seed: 20261130, topic: LE, targets: { easy: 0, medium: 60, hard: 0 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const H = "mn-abs";
      const abstract = ri(0, 2) === 0;
      if (abstract) {
        const a = U.ri(1, 5), b = U.ri(-12, 12), cc = U.ri(2, 15);
        if (b === 0 || (a === 1 && ri(0, 1))) return null;
        const r1 = (b + cc) / a, r2 = (b - cc) / a;
        if (!isInt(r1) || !isInt(r2)) return null;
        const ask = choose(["sum", "diff", "neg"]);
        if (ask === "neg" && r2 >= 0) return null;
        const eq = `|${co(a)}x ${b < 0 ? "+" : "−"} ${Math.abs(b)}| = ${cc}`;
        const keyV = ask === "sum" ? r1 + r2 : ask === "diff" ? r1 - r2 : r2;
        const stem = ask === "sum" ? `What is the sum of the solutions to the equation  ${eq}?` : ask === "diff" ? `The equation  ${eq}  has two solutions. What is the positive difference between them?` : `What is the negative solution to the equation  ${eq}?`;
        const exs = ex(`|E| = ${cc} means E = ${cc} or E = −${cc}; solve both linear equations.`,
          `${co(a)}x ${b < 0 ? "+" : "−"} ${Math.abs(b)} = ${cc} gives x = ${fmt(r1)}; ${co(a)}x ${b < 0 ? "+" : "−"} ${Math.abs(b)} = −${cc} gives x = ${fmt(r2)}.${ask === "sum" ? ` The sum is ${fmt(r1 + r2)}.` : ask === "diff" ? ` The difference is ${fmt(r1 - r2)}.` : ""}`,
          `|${a === 1 ? "" : a + "·"}(${fmt(r2)}) ${b < 0 ? "+" : "−"} ${Math.abs(b)}| = |${fmt(a * r2 - b)}| = ${cc}.`,
          `The two solutions are not opposites of each other unless the expression inside is just ${co(a)}x; ${cc} = −${cc} has to be solved, not guessed.`);
        const wrongs = ask === "sum" ? [[r1, "mn-abs-one"], [0, "mn-abs-opposites"], [r1 - r2, "mn-abs-diff-sum"]] : ask === "diff" ? [[r1 + r2, "mn-abs-diff-sum"], [cc, "mn-abs-nodivide"], [r1, "mn-abs-one"]] : [[-r1, "mn-abs-opposites"], [(-b - cc) / a, "mn-abs-sign"], [r1, "mn-abs-one"]];
        const ok = wrongs.filter(w => w[0] !== keyV && isInt(w[0])).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: LE, hint: H, stem, key: fmt(keyV), answer: keyV, ex: exs, wrongs: tail(ok) });
      }
      const c = choose(TOL);
      const C = dec(rstep(...c.c)), t = dec(rstep(...c.t));
      const kind = Number.isInteger(t) && Number.isInteger(C) && ri(0, 1) === 0 ? "count" : "which";
      const V = c.v;
      if (kind === "which") {
        const key = `|${V} − ${fmt(C)}| ≤ ${fmt(t)}`;
        const wrongs = shuf([[`|${V} + ${fmt(C)}| ≤ ${fmt(t)}`, "mn-abs-sign"], [`|${V} − ${fmt(t)}| ≤ ${fmt(C)}`, "mn-abs-swap"], [`|${V} − ${fmt(C)}| ≥ ${fmt(t)}`, "mn-abs-dir"], [`|${V} − ${fmt(C)}| ≤ ${fmt(dec(2 * t))}`, "mn-abs-double-tol"], [`|${V} − ${fmt(C)}| ≤ ${fmt(dec(t / 2))}`, "mn-abs-half-tol"], [`|${V} − ${fmt(C)}| < ${fmt(t)}`, "mn-abs-strict-ineq"]]).slice(0, 3);
        return mc({ d, topic: LE, hint: H, ctx: c.id, stem: `${c.txt(C, t)} Which inequality describes all ${c.what}?`, key, wrongs,
          ex: ex(`"Within t of C" means the distance from ${V} to C is at most t, and that distance is |${V} − C|.`,
            `The distance from ${V} to ${fmt(C)} is |${V} − ${fmt(C)}|, and it can be at most ${fmt(t)}: ${key}.`,
            `the endpoints ${fmt(dec(C - t))} and ${fmt(dec(C + t))} each give |${V} − ${fmt(C)}| = ${fmt(t)}, which is allowed.`,
            `≥ would describe the values that are too far from the target, the ones that fail.`) });
      }
      // Three versions, so the key is not always the largest choice: endpoints included
      // (2t + 1), endpoints excluded ("less than", 2t − 1), or a center halfway between
      // whole numbers (2t).
      const ver = t >= 2 ? choose(["incl", "strict"]) : "incl";
      const Cv = ver === "half" ? dec(C + 0.5) : C;
      const lo = dec(Cv - t), hi = dec(Cv + t);
      const first = ver === "strict" ? lo + 1 : Math.ceil(lo), last = ver === "strict" ? hi - 1 : Math.floor(hi);
      const n = last - first + 1;
      const txt = ver === "strict" ? c.txt(Cv, t).replace(/within|no more than|at most|differs from (.*?) by at most/, (m0, g) => (g ? "differs from " + g + " by less than" : m0 === "within" ? "less than" : "less than")) : c.txt(Cv, t);
      if (ver === "strict" && txt === c.txt(Cv, t)) return null;
      if (/less than [\d.]+ (degrees|seconds|centimeters|grams|milliliters|inches) of /.test(txt)) return null;
      const stem = `${txt} How many whole-number values of ${V} meet this condition?`;
      const cond = ver === "strict" ? `${fmt(lo)} < ${V} < ${fmt(hi)}` : `${fmt(lo)} ≤ ${V} ≤ ${fmt(hi)}`;
      const wrongs = ver === "incl" ? [[2 * t, "mn-abs-endpoints"], [t + 1, "mn-abs-one-side"], [hi, "mn-abs-max-value"], [2 * t - 1, "mn-abs-strict"]]
        : [[2 * t + 1, "mn-abs-strict-incl"], [2 * t, "mn-abs-endpoints"], [t, "mn-abs-one-side"], [hi, "mn-abs-max-value"]];
      return either(wantTyped, { d, topic: LE, hint: H, ctx: c.id + "-n", stem, key: String(n), answer: n, wrongs: shuf(wrongs.filter(w => w[0] !== n)).map(w => [String(w[0]), w[1]]),
        ex: ex(`Turn the absolute-value condition into a compound inequality, ${cond}, then count the whole numbers in that interval.`,
          `The whole numbers that fit run from ${first} to ${last}, so there are ${last} − ${first} + 1 = ${n}.`,
          `${first} is ${fmt(dec(Cv - first))} below ${fmt(Cv)}, and ${last} is ${fmt(dec(last - Cv))} above it, both ${ver === "strict" ? "less than" : "at most"} ${fmt(t)} away.`,
          ver === "strict" ? `"Less than" leaves out the endpoints ${fmt(lo)} and ${fmt(hi)} themselves.` : `Subtracting the endpoints (${fmt(hi)} − ${fmt(lo)} = ${2 * t}) counts the gaps between the numbers, not the numbers.`) });
    },
  });

  // ── A11 Lines in the xy-plane: parallel, perpendicular, intercepts ───────
  // Slopes as reduced fractions [n, d], d > 0.
  const rs = (n, dd) => { if (dd < 0) { n = -n; dd = -dd; } const g = gcd(n, dd) || 1; return [n / g, dd / g]; };
  const sl = ([n, dd]) => fr(n, dd);
  const slx = (sA, inner) => (sA[1] === 1 ? tm(sA[0], inner) : `(${fr(sA[0], sA[1])})(${inner})`);
  const yEq = (s, bN, bD) => `y = ${terms([[s, "x"], [[bN, bD || 1], ""]])}`;
  add({
    name: "lines-xy", seed: 20261131, topics: [LE, LG], topic: LE, targets: { easy: 0, medium: 120, hard: 120 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const H = "mn-lines";
      const P = [U.ri(-6, 6) || 2, U.ri(-6, 6)];
      const kinds = d === "medium" ? ["parSI", "perpSI", "figPar", "figPoint"] : ["perpStd", "perpStd", "paramPerp", "figPerpX", "xintStd"];
      const kind = choose(kinds);
      if (kind === "paramPerp") {
        // a·x + b·y = c1 and k·x + e·y = c2 are perpendicular: (−a/b)(−k/e) = −1  ->  k = −b·e/a.
        const a = U.ri(1, 9), b = U.ri(1, 9) * choose([1, -1]), e = U.ri(1, 9) * choose([1, -1]);
        const k = -b * e / a;
        if (!isInt(k) || k === 0 || Math.abs(a) === Math.abs(b)) return null;
        const c1 = U.ri(1, 12), c2 = U.ri(1, 12);
        const stem = `In the xy-plane, the graphs of  ${terms([[a, "x"], [b, "y"]])} = ${c1}  and  kx ${e < 0 ? "−" : "+"} ${co(Math.abs(e))}y = ${c2}  are perpendicular lines, where k is a constant. What is the value of k?`;
        const par = a * e / b, sgnOnly = -a * e / b, rec = b * e / a;
        const exs = ex(`Write each slope from standard form (slope = −(x-coefficient)/(y-coefficient)); perpendicular slopes multiply to −1.`,
          `The slopes are ${fr(-a, b)} and −k/${pn(e)}. Setting (${fr(-a, b)})(−k/${pn(e)}) = −1 gives k = ${fmt(k)}.`,
          `with k = ${fmt(k)}, the second slope is ${fr(-k, e)}, and ${fr(-a, b)} × ${fr(-k, e)} = −1.`,
          `Equal slopes would make the lines parallel; perpendicular slopes are negative reciprocals.`);
        const wrongs = [[par, "mn-perp-par"], [sgnOnly, "mn-perp-sign"], [rec, "mn-perp-recip"]];
        const ok = wrongs.filter(w => w[0] !== k).map(w => [isInt(w[0]) ? fmt(w[0]) : fr(Math.round(w[0] * b * a), b * a), w[1]]);
        return either(wantTyped, { d, topic: LE, hint: H, stem, key: fmt(k), answer: k, ex: exs, wrongs: ok });
      }
      if (kind === "parSI" || kind === "perpSI" || kind === "perpStd" || kind === "xintStd") {
        // Given line: slope s0 (from y = s0x + b0 or a·x + b·y = c).
        let s0, given;
        if (kind === "perpStd" || kind === "xintStd") {
          const a = U.ri(1, 6) * choose([1, -1]), b = U.ri(1, 6);
          if (gcd(a, b) !== 1 || a === b) return null;
          s0 = rs(-a, b);
          given = `${terms([[a, "x"], [b, "y"]])} = ${fmt(U.ri(-12, 12) || 5)}`;
        } else {
          s0 = rs(U.ri(1, 5) * choose([1, -1]), choose([1, 1, 2, 3]));
          given = yEq(s0, U.ri(-8, 8) || 3);
        }
        const perp = kind !== "parSI";
        const s1 = perp ? rs(-s0[1], s0[0]) : s0;
        // Line through P with slope s1: y-intercept = P1 − s1·P0.
        const bN = P[1] * s1[1] - s1[0] * P[0], bD = s1[1];
        const key = yEq(s1, bN, bD);
        const intercept = (sl0) => [P[1] * sl0[1] - sl0[0] * P[0], sl0[1]];
        const lineWith = (sl0) => { const [n2, d2] = intercept(sl0); return yEq(sl0, n2, d2); };
        const alt = [[s0, "perp-same"], [rs(-s0[0], s0[1]), "perp-sign"], [rs(s0[1], s0[0]), "perp-recip"]];
        const name = perp ? "perpendicular" : "parallel";
        if (kind === "xintStd") {
          // x-intercept of k: 0 = s1·x + b  ->  x = −b/s1.
          const xn = -bN * s1[1], xd = bD * s1[0];
          const xi = rs(xn, xd);
          if (Math.abs(xi[0]) > 60 || xi[1] > 9) return null;
          const stem = `Line k is perpendicular to the line  ${given}  and passes through the point (${fmt(P[0])}, ${fmt(P[1])}). What is the x-coordinate of the x-intercept of line k?`;
          const exs = ex(`Find the given line's slope, take the negative reciprocal, write line k through the point, then set y = 0.`,
            `The given slope is ${sl(s0)}, so k has slope ${sl(s1)}: ${key}. Setting y = 0 gives x = ${fr(xi[0], xi[1])}.`,
            `the slope from (${fr(xi[0], xi[1])}, 0) to (${fmt(P[0])}, ${fmt(P[1])}) is ${sl(s1)}.`,
            `Reading the y-intercept instead of the x-intercept, or using the parallel slope ${sl(s0)}, are the common slips.`);
          const wrongs = [[fr(bN, bD), "mn-lines-yint"], [(() => { const [n2, d2] = intercept(s0); const t = rs(-n2 * s0[1], d2 * s0[0]); return fr(t[0], t[1]); })(), "mn-perp-par-int"],
            [(() => { const sg2 = rs(s0[1], s0[0]); const [n2, d2] = intercept(sg2); const t = rs(-n2 * sg2[1], d2 * sg2[0]); return fr(t[0], t[1]); })(), "mn-perp-recip-int"]];
          const ok = wrongs.filter(w => w[0] !== fr(xi[0], xi[1]));
          return either(wantTyped, { d, topic: LE, hint: H, stem, key: fr(xi[0], xi[1]), answer: xi, ex: exs, wrongs: ok });
        }
        const stem = `Line k is ${name} to the line  ${given}  and passes through the point (${fmt(P[0])}, ${fmt(P[1])}). Which equation defines line k?`;
        const wrongs = perp ? alt.map(([sl0, code]) => [lineWith(sl0), code]) : [[lineWith(rs(-s0[1], s0[0])), "mn-lines-perp-not-par"], [yEq(s0, P[1], 1), "mn-lines-y-as-int"], [lineWith(rs(-s0[0], s0[1])), "mn-lines-par-sign"]];
        const ok = wrongs.filter(w => w[0] !== key);
        const exs = ex(`${perp ? "Perpendicular lines have slopes that are negative reciprocals" : "Parallel lines have equal slopes"}; then use the point to find the y-intercept.`,
          `The given line has slope ${sl(s0)}${kind === "perpStd" ? " (solve for y)" : ""}, so line k has slope ${sl(s1)}. Then ${fmt(P[1])} = ${slx(s1, fmt(P[0]))} + b gives b = ${fr(bN, bD)}, so ${key}.`,
          `substituting x = ${fmt(P[0])} in ${key} gives y = ${fmt(P[1])}.`,
          perp ? `Changing only the sign, or only flipping the fraction, gives a line that is not perpendicular.` : `The y-coordinate of the point is not the y-intercept unless the point is on the y-axis.`);
        if (wantTyped) {
          const stemT = `Line k is ${name} to the line  ${given}  and passes through the point (${fmt(P[0])}, ${fmt(P[1])}). What is the y-coordinate of the y-intercept of line k?`;
          const q = typed({ d, topic: LE, hint: H, stem: stemT, answer: [bN, bD], ex: exs });
          if (q) return q;
        }
        return mc({ d, topic: LE, hint: H, stem, key, wrongs: ok, ex: exs });
      }
      // Figure items: a line through lattice points.
      const m0 = choose([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2], [2, 3], [-2, 3], [3, 2], [-3, 2]]);
      const b0 = U.ri(-4, 4);
      let lattice = 0; for (let x = -6; x <= 6; x++) { const y = m0[0] * x / m0[1] + b0; if (isInt(y) && Math.abs(y) <= 6) lattice++; }
      if (lattice < 2) return null;
      const fig = { type: "xy", x: [-6, 6, 1], y: [-6, 6, 1], curves: [{ k: "line", m: m0[0] / m0[1], b: b0 }] };
      if (kind === "figPar") {
        const Q = [U.ri(-9, 9), U.ri(-9, 9)];
        if (Q[1] === 0 || Q[0] === 0) return null;
        const bN = Q[1] * m0[1] - m0[0] * Q[0], bD = m0[1];
        const xi = rs(-bN, m0[0]);   // x-intercept of the parallel line: −b/m
        if (m0[0] === 0 || xi[1] > 6) return null;
        const keyT = fr(xi[0], xi[1]);
        const stem = `Line k (not shown) is parallel to the line shown and passes through the point (${fmt(Q[0])}, ${fmt(Q[1])}). What is the x-coordinate of the x-intercept of line k?`;
        const exs = ex(`Read the slope from the graph, write line k through the given point with that slope, then set y = 0.`,
          `The line shown ${m0[0] < 0 ? "falls " + fmt(-m0[0]) : "rises " + fmt(m0[0])} for every ${m0[1]} to the right, so its slope is ${fr(m0[0], m0[1])}; k: y = ${slx(m0, Q[0] ? "x " + sg(-Q[0]) : "x")} ${sg(Q[1])}. Setting y = 0 gives x = ${keyT}.`,
          `from (${keyT}, 0) to (${fmt(Q[0])}, ${fmt(Q[1])}), the slope is ${fr(m0[0], m0[1])}.`,
          `The x-intercept of the line shown belongs to a different line; k only shares its slope.`);
        const xiShown = rs(-b0 * m0[1], m0[0]);
        const wrongs = [[fr(xiShown[0], xiShown[1]), "mn-lines-shown-int"], [fr(bN, bD), "mn-lines-yint"], [(() => { const t = rs(-(Q[1] * m0[0] + m0[1] * Q[0]), -m0[1]); const sl2 = rs(-m0[1], m0[0]); const n2 = Q[1] * sl2[1] - sl2[0] * Q[0]; const t2 = rs(-n2 * sl2[1], sl2[1] * sl2[0]); return fr(t2[0], t2[1]); })(), "mn-lines-perp-not-par"]];
        const ok = wrongs.filter(w => w[0] !== keyT);
        return either(wantTyped, { d, topic: LG, hint: H, stem, key: keyT, answer: xi, fig, ex: exs, wrongs: ok });
      }
      if (kind === "figPoint") {
        // Which point lies on line k, perpendicular to the line shown at its y-intercept?
        const s1 = rs(-m0[1], m0[0]);
        const pt = (t) => [t * s1[1], b0 + t * s1[0]];
        const good = pt(choose([2, -2, 3, -3]));
        const parPt = [good[0], b0 + good[0] * m0[0] / m0[1]], signPt = [good[0], b0 - good[0] * s1[0] / s1[1]], recPt = [good[0], b0 + good[0] * (-m0[0] / m0[1])];
        if (![parPt, signPt, recPt].every(p => isInt(p[1]))) return null;
        const T = (p) => `(${fmt(p[0])}, ${fmt(p[1])})`;
        return mc({ d, topic: LG, hint: H, fig, stem: "Line k (not shown) is perpendicular to the line shown and crosses it at the y-axis. Which of the following points lies on line k?", key: T(good),
          wrongs: [[T(parPt), "mn-perp-par-int"], [T(signPt), "mn-perp-sign-int"], [T(recPt), "mn-perp-recip-int"]].filter(w => w[0] !== T(good)),
          ex: ex(`Line k has the negative reciprocal slope and the same y-intercept as the line shown; test each point in k's equation.`,
            `The line shown has slope ${fr(m0[0], m0[1])} and y-intercept ${fmt(b0)}, so k is y = ${terms([[s1, "x"], [b0, ""]])}. At x = ${fmt(good[0])}, y = ${fmt(good[1])}.`,
            `the slope from (0, ${fmt(b0)}) to ${T(good)} is ${fr(s1[0], s1[1])}, and ${fr(s1[0], s1[1])} × ${fr(m0[0], m0[1])} = −1.`,
            `A point on a line with the same slope as the line shown is on a parallel line, not a perpendicular one.`) });
      }
      // figPerpX (hard): k ⟂ the line shown, through a point; ask its y-intercept.
      const Q = [U.ri(-8, 8), U.ri(-8, 8)];
      if (Q[0] === 0) return null;
      const s1 = rs(-m0[1], m0[0]);
      const bN = Q[1] * s1[1] - s1[0] * Q[0], bD = s1[1];
      const keyT = fr(bN, bD);
      const stem = `Line k (not shown) passes through the point (${fmt(Q[0])}, ${fmt(Q[1])}) and is perpendicular to the line shown. What is the y-coordinate of the point where line k crosses the y-axis?`;
      const exs = ex(`Read the slope from the graph, take the negative reciprocal, and use the point to find k's y-intercept.`,
        `The line shown has slope ${fr(m0[0], m0[1])}, so k has slope ${fr(s1[0], s1[1])}. Then ${fmt(Q[1])} = ${slx(s1, fmt(Q[0]))} + b, so b = ${keyT}.`,
        `from (0, ${keyT}) to (${fmt(Q[0])}, ${fmt(Q[1])}), the slope is ${fr(s1[0], s1[1])}.`,
        `The y-intercept of the line shown (${fmt(b0)}) belongs to a different line.`);
      const bWith = (sl0) => fr(Q[1] * sl0[1] - sl0[0] * Q[0], sl0[1]);
      const wrongs = [[bWith(rs(m0[0], m0[1])), "mn-perp-par-int"], [bWith(rs(-m0[0], m0[1])), "mn-perp-sign-int"], [bWith(rs(m0[1], m0[0])), "mn-perp-recip-int"], [fmt(b0), "mn-lines-shown-int"]];
      const ok = wrongs.filter(w => w[0] !== keyT);
      return either(wantTyped, { d, topic: LG, hint: H, stem, key: keyT, answer: [bN, bD], fig, ex: exs, wrongs: tail(ok) });
    },
  });

  return { fams };
};
