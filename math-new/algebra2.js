/*
 * Algebra families, part 2 (brief A3 hard, A4, A5, A6, A7). Template author:
 * xp-content-author, 2026-11-20. Original templates.
 */
"use strict";

module.exports = function (U) {
  const { ri, choose, shuf, fmt, money, fr, co, terms, sg, pn, ex, mc, typed, either, rstep, isInt, dec, gcd } = U;
  const LE = "linear-equations", SY = "systems";
  const fams = [];
  const add = (f) => fams.push(Object.assign({ domain: "Algebra" }, f));
  const tail = (l) => (l.length > 1 ? [l[0]].concat(shuf(l.slice(1))) : l);

  // ── A3 (hard) Compare two linear plans: when is one cheaper? ─────────────
  const PLANS = [
    { id: "gym", u: "visit", us: "visits", v: "v", a: "a day pass", A: [8, 15, 1], b: "a monthly membership", B: [30, 60, 5], bFee: [1, 4, 1],
      setup: (p, M, f) => `A recreation center sells day passes for ${money(p)} per visit. It also sells a monthly membership for ${money(M)} plus ${money(f)} per visit.`,
      ask: "What is the least number of visits in a month for which the membership costs less than buying day passes?" },
    { id: "bus", u: "ride", us: "rides", v: "r", a: "single fares", A: [2.25, 3.5, 0.25], b: "a weekly pass", B: [12, 24, 1], bFee: [0.25, 1, 0.25],
      setup: (p, M, f) => `A city bus charges ${money(p)} for each single ride. Riders with a weekly pass, which costs ${money(M)}, pay a reduced fare of ${money(f)} per ride.`,
      ask: "What is the least number of rides in a week for which the weekly pass costs less than paying for single rides?" },
    { id: "phone", u: "gigabyte", us: "gigabytes", v: "g", a: "Plan A", A: [8, 14, 1], b: "Plan B", B: [30, 55, 5], bFee: [2, 5, 1], base: [10, 25, 5],
      setup: (p, M, f, b0) => `Phone Plan A costs ${money(b0)} a month plus ${money(p)} for each gigabyte of data. Plan B costs ${money(M)} a month plus ${money(f)} for each gigabyte.`,
      ask: "What is the least whole number of gigabytes in a month for which Plan B costs less than Plan A?" },
    { id: "print", u: "copy", us: "copies", v: "c", a: "the library", A: [0.15, 0.3, 0.05], b: "a copy shop", B: [8, 20, 1], bFee: [0.04, 0.1, 0.02],
      setup: (p, M, f) => `The library charges ${money(p)} per printed copy. A copy shop charges a setup fee of ${money(M)} plus ${money(f)} per copy.`,
      ask: "What is the least number of copies for which the copy shop costs less than the library?" },
    { id: "stream", u: "movie", us: "movies", v: "m", a: "renting", A: [3, 6, 0.5], b: "a subscription", B: [8, 15, 1], bFee: [0.5, 1.5, 0.5],
      setup: (p, M, f) => `Renting a movie online costs ${money(p)}. Members of a film club pay ${money(M)} a month and then ${money(f)} for each movie they rent.`,
      ask: "What is the least number of movies a month for which the subscription costs less than renting each movie?" },
    { id: "pool", u: "swim", us: "swims", v: "s", a: "single entry", A: [4, 7, 0.5], b: "a season pass", B: [60, 120, 10], bFee: [0, 2, 1],
      setup: (p, M, f) => `A town pool charges ${money(p)} for each single entry. A season pass costs ${money(M)}${f ? ` plus ${money(f)} per swim` : ""}.`,
      ask: "What is the least number of swims in a season for which the season pass costs less than single entries?" },
    { id: "bike", u: "hour", us: "hours", v: "h", a: "Shop A", A: [6, 12, 1], b: "Shop B", B: [15, 30, 5], bFee: [3, 6, 1], base: [0, 10, 5],
      setup: (p, M, f, b0) => `Shop A rents bikes for ${b0 ? money(b0) + " plus " : ""}${money(p)} per hour. Shop B charges ${money(M)} plus ${money(f)} per hour.`,
      ask: "What is the least whole number of hours for which renting from Shop B costs less than renting from Shop A?" },
    { id: "parking", u: "day", us: "days", v: "d", a: "daily parking", A: [9, 16, 1], b: "a monthly permit", B: [90, 160, 10], bFee: [0, 3, 1],
      setup: (p, M, f) => `A downtown lot charges ${money(p)} per day. A monthly permit costs ${money(M)}${f ? ` plus ${money(f)} per day` : ""}.`,
      ask: "What is the least number of days in a month for which the monthly permit costs less than paying daily?" },
  ];
  add({
    name: "ineq-compare", seed: 20261123, topic: LE, targets: { easy: 0, medium: 20, hard: 60 }, typedShare: 0.35,
    gen(d, wantTyped) {
      const c = choose(PLANS);
      const p = dec(rstep(...c.A)), M = dec(rstep(...c.B)), f = c.bFee[1] ? dec(rstep(...c.bFee)) : 0, b0 = c.base ? dec(rstep(...c.base)) : 0;
      if (f >= p) return null;
      // A: b0 + p·n; B: M + f·n. B < A when n > (M − b0)/(p − f).
      const bound = dec((M - b0) / (p - f));
      if (bound <= 6 || bound > 200) return null;
      const keyN = Math.floor(bound + 1e-9) + 1;
      const H = "mn-ineq-compare";
      const stem = c.setup(p, M, f, b0) + " " + c.ask;
      const tie = isInt(bound);
      if (d === "medium" && !tie) return null;
      if (d === "hard" && (tie || f === 0)) return null;
      const A = (n) => dec(b0 + p * n), B = (n) => dec(M + f * n);
      const bt = isInt(bound * 100) ? fmt(bound) : fr(Math.round(dec(M - b0) * 100), Math.round(dec(p - f) * 100)) + " (about " + fmt(Math.round(bound * 10) / 10) + ")";
      // Two asks: the least n for which B is cheaper, or the greatest n for which A is cheaper.
      const askA = ri(0, 1) === 1;
      const keyA = Math.ceil(bound - 1e-9) - 1;
      const key = askA ? keyA : keyN;
      const ALESS = { gym: "paying for day passes costs less than the membership", bus: "paying single fares costs less than using the weekly pass", phone: "Plan A costs less than Plan B",
        print: "printing at the library costs less than using the copy shop", stream: "renting without the club membership costs less than joining the club", pool: "paying for single entries costs less than buying the season pass",
        bike: "renting from Shop A costs less than renting from Shop B", parking: "paying daily costs less than buying the monthly permit" };
      const stemA = c.setup(p, M, f, b0) + " " + `What is the greatest whole number of ${c.us} for which ${ALESS[c.id]}?`;
      const ineq = `${b0 ? fmt(b0) + " + " : ""}${co(p)}${c.v} ${askA ? "<" : ">"} ${fmt(M)}${f ? " + " + co(f) + c.v : ""}`;
      const exs = ex(`Write each cost as a linear expression in ${c.v}, then solve the inequality that says ${askA ? c.a : c.b} costs less.`,
        `${ineq}${f || b0 ? ` gives ${co(dec(p - f))}${c.v} ${askA ? "<" : ">"} ${fmt(dec(M - b0))}, so` : ", so"} ${c.v} ${askA ? "<" : ">"} ${bt}. The ${askA ? "greatest" : "least"} whole number ${askA ? "less" : "greater"} than that is ${key}.`,
        `at ${key} ${c.us}, ${c.a} costs ${money(A(key))} and ${c.b} costs ${money(B(key))}; at ${askA ? key + 1 : key - 1}, they cost ${money(A(askA ? key + 1 : key - 1))} and ${money(B(askA ? key + 1 : key - 1))}.`,
        tie ? `At exactly ${fmt(bound)} ${c.us} the two costs are equal, and "costs less" needs a strict inequality, so ${fmt(bound)} itself doesn't count.`
          : `Rounding ${fmt(Math.round(bound * 10) / 10)} the wrong way gives a number of ${c.us} at which the other option is cheaper.`);
      const wrongs = [];
      if (askA) wrongs.push([keyA + 1, tie ? "mn-ineq-tie" : "mn-ineq-roundup-cost"]); else wrongs.push([keyN - 1, tie ? "mn-ineq-tie" : "mn-ineq-rounddown"]);
      const adj = (v) => (askA ? Math.ceil(v - 1e-9) - 1 : Math.floor(v + 1e-9) + 1);
      if (f) wrongs.push([adj(dec((M - b0) / p)), "mn-ineq-one-rate"]);
      if (f) wrongs.push([adj(dec((M - b0) / f)), "mn-ineq-one-rate"]);
      if (b0) wrongs.push([adj(dec((M + b0) / (p - f))), "mn-ineq-addbase"]);
      // Round 5: leaving out the starting fee lands above the key (so the key is not always near the bottom).
      if (b0) wrongs.push([adj(dec(M / (p - f))), "mn-ineq-no-base"]);
      wrongs.push([adj(dec((M - b0) / (p + f))), "mn-ineq-rate-sum"]);
      const ok = wrongs.filter(w => w[0] > 0 && w[0] !== key && w[0] < 400);
      return either(wantTyped, { d, topic: LE, hint: H, ctx: c.id, stem: askA ? stemA : stem, key: String(key), answer: key, ex: exs, wrongs: ok.map(w => [String(w[0]), w[1]]) });

    },
  });

  // ── A4 Systems of linear inequalities and feasibility ───────────────────
  // x + y REL1 N and p·x + q·y REL2 R. kind "cv": count at most / value at least;
  // "vc": count at least / value at most; "cc": both at most (no extreme ask).
  const A4 = [
    { id: "bakesale", x: "m", y: "s", X: "muffins", Y: "smoothies", p: [2, 3, 1], q: [4, 6, 1], N: [80, 160, 10], kind: "cv", cash: true,
      setup: (p, q, N, R) => `A club sells muffins for ${money(p)} each and smoothies for ${money(q)} each at a school event. It can prepare at most ${N} items in total and wants to raise at least ${money(R)}.`,
      vars: "m muffins and s smoothies" },
    { id: "concert", x: "s", y: "g", X: "student tickets", Y: "general tickets", p: [6, 10, 1], q: [12, 20, 1], N: [200, 400, 20], kind: "cv", cash: true,
      setup: (p, q, N, R) => `A school concert hall has ${N} seats. Student tickets cost ${money(p)} and general tickets cost ${money(q)}. The organizers need ticket sales of at least ${money(R)} and can't sell more tickets than there are seats.`,
      vars: "s student tickets and g general tickets" },
    { id: "seeds", x: "f", y: "v", X: "flower packets", Y: "vegetable packets", p: [2, 3, 0.5], q: [3.5, 5, 0.5], N: [40, 90, 5], kind: "vc", cash: true,
      setup: (p, q, N, R) => `A garden club is ordering flower seed packets at ${money(p)} each and vegetable seed packets at ${money(q)} each. It needs at least ${N} packets and can spend at most ${money(R)}.`,
      vars: "f flower packets and v vegetable packets" },
    { id: "cafeteria", x: "w", y: "b", X: "wraps", Y: "bowls", p: [4, 5, 0.5], q: [6, 8, 0.5], N: [60, 150, 10], kind: "vc", cash: true,
      setup: (p, q, N, R) => `A cafeteria is ordering lunches for a field trip: wraps cost ${money(p)} each and grain bowls cost ${money(q)} each. It must order at least ${N} lunches and has a budget of at most ${money(R)}.`,
      vars: "w wraps and b grain bowls" },
    { id: "audio", x: "a", y: "c", X: "standard guides", Y: "deluxe guides", p: [3, 5, 1], q: [7, 10, 1], N: [50, 120, 10], kind: "cv", cash: true,
      setup: (p, q, N, R) => `A museum rents out standard audio guides for ${money(p)} and deluxe guides for ${money(q)}. It has ${N} devices in all, and its goal is at least ${money(R)} in rentals on Saturday.`,
      vars: "a standard guides and c deluxe guides rented on Saturday" },
    { id: "bikeshare", x: "d", y: "w", X: "day passes", Y: "weekly passes", p: [8, 12, 1], q: [25, 40, 5], N: [60, 150, 10], kind: "cv", cash: true,
      setup: (p, q, N, R) => `A bike-share kiosk sells day passes for ${money(p)} and weekly passes for ${money(q)}. On a festival weekend it can issue at most ${N} passes, and the operator wants at least ${money(R)} in sales.`,
      vars: "d day passes and w weekly passes" },
    { id: "robotics", x: "m", y: "s", X: "motors", Y: "sensors", p: [40, 60, 5], q: [15, 30, 5], N: [20, 50, 2], kind: "cc", unit: "grams",
      setup: (p, q, N, R) => `A robotics team is packing a parts kit with motors that weigh ${p} grams each and sensors that weigh ${q} grams each. The kit may hold at most ${N} parts and weigh at most ${fmt(R)} grams.`,
      vars: "m motors and s sensors" },
    { id: "farm", x: "c", y: "b", X: "acres of corn", Y: "acres of beans", p: [3, 6, 1], q: [1, 2.5, 0.5], N: [40, 120, 10], kind: "cc", unit: "hours",
      setup: (p, q, N, R) => `A farmer has at most ${N} acres to plant with corn and beans. Each acre of corn needs ${fmt(p)} hours of labor and each acre of beans needs ${fmt(q)} hours, and at most ${fmt(R)} hours of labor are available.`,
      vars: "c acres of corn and b acres of beans" },
    { id: "van", x: "s", y: "l", X: "small boxes", Y: "large boxes", p: [15, 25, 5], q: [40, 60, 5], N: [30, 80, 5], kind: "cc", unit: "pounds",
      setup: (p, q, N, R) => `A delivery van can carry at most ${N} boxes and at most ${fmt(R)} pounds. Small boxes weigh ${p} pounds each and large boxes weigh ${q} pounds each.`,
      vars: "s small boxes and l large boxes" },
  ];
  add({
    name: "ineq-system", seed: 20261124, topic: SY, targets: { easy: 0, medium: 60, hard: 60 }, typedShare: 0.25,
    gen(d, wantTyped) {
      const c = choose(A4);
      const p = dec(rstep(...c.p)), q = dec(rstep(...c.q)), N = rstep(...c.N);
      if (p === q) return null;
      const lo = Math.min(p, q), hi = Math.max(p, q);
      // R between N·lo and N·hi, a round amount.
      const R = dec(Math.round((N * lo + (N * hi - N * lo) * (0.25 + 0.5 * U.ri(0, 100) / 100)) / 10) * 10);
      if (R <= N * lo || R >= N * hi) return null;
      const rel1 = c.kind === "vc" ? "≥" : "≤", rel2 = c.kind === "cv" ? "≥" : "≤";
      const flip = (r) => (r === "≤" ? "≥" : "≤");
      const lhs2 = (a, b) => `${co(a)}${c.x} + ${co(b)}${c.y}`;
      const sys = (r1, r2, a, b, n1, n2) => `${c.x} + ${c.y} ${r1} ${fmt(n1)} and ${lhs2(a, b)} ${r2} ${fmt(n2)}`;
      const H = "mn-ineq-system";
      const sat = (x, y) => (rel1 === "≤" ? x + y <= N : x + y >= N) && (rel2 === "≤" ? p * x + q * y <= R + 1e-9 : p * x + q * y >= R - 1e-9);
      const setup = c.setup(p, q, N, R);
      const amt = c.cash ? "money" : c.unit === "hours" ? "labor hours" : "weight";
      const kind = d === "medium" ? choose(["which", "pair"]) : (c.kind === "cc" ? "pairhard" : choose(["extreme", "extreme", "pairhard"]));
      if (kind === "which") {
        const key = sys(rel1, rel2, p, q, N, R);
        const wrongs = [[sys(rel1, flip(rel2), p, q, N, R), "mn-ineq-dir"], [sys(rel1, rel2, q, p, N, R), "mn-ineq-swap-coef"],
          [sys(rel1, rel2, p, q, R, N), "mn-ineq-swap-totals"], [sys(flip(rel1), rel2, p, q, N, R), "mn-ineq-dir"]];
        return mc({ d, topic: SY, hint: H, ctx: c.id, stem: `${setup} Which system of inequalities represents this situation for ${c.vars}?`, key, wrongs: tail(wrongs),
          ex: ex(`Write one inequality for the number of items and one for the ${amt}, reading "at most" as ≤ and "at least" as ≥.`,
            `The count gives ${c.x} + ${c.y} ${rel1} ${fmt(N)}; each of the ${c.X} adds ${c.cash ? money(p) : fmt(p) + " " + c.unit} and each of the ${c.Y} adds ${c.cash ? money(q) : fmt(q) + " " + c.unit}, so ${lhs2(p, q)} ${rel2} ${fmt(R)}.`,
            `${c.x} = ${Math.round(N / 2)} and ${c.y} = ${Math.round(N / 4)} ${sat(Math.round(N / 2), Math.round(N / 4)) ? "fits the situation and satisfies the system" : "fails one of the conditions in the situation, and it fails one of the inequalities"}.`,
            `Each price or weight must multiply its own variable; matching ${fmt(p)} with ${c.y} describes a different situation.`) });
      }
      // Pairs: one that works, one that fails only the count, one that fails only the value, one that works only with the coefficients swapped.
      const cands = [];
      for (let x = 0; x <= N * 1.3; x += 1) for (let y = 0; y <= N * 1.3; y += 1) {
        if ((x + y) % 2 || (x % 5 && y % 5) || x < 2 || y < 2) continue;
        cands.push([x, y]);
      }
      // Round 5: keep every listed combination plausible for the setting (no total far beyond the limit).
      for (let i = cands.length - 1; i >= 0; i--) if (cands[i][0] + cands[i][1] > 1.25 * N || cands[i][0] + cands[i][1] < 0.5 * N) cands.splice(i, 1);
      const ok1 = (x, y) => (rel1 === "≤" ? x + y <= N : x + y >= N), ok2 = (x, y, a, b) => (rel2 === "≤" ? a * x + b * y <= R + 1e-9 : a * x + b * y >= R - 1e-9);
      const good = cands.filter(([x, y]) => ok1(x, y) && ok2(x, y, p, q) && x > 0 && y > 0);
      const fail1 = cands.filter(([x, y]) => !ok1(x, y) && ok2(x, y, p, q) && x > 0 && y > 0);
      const fail2 = cands.filter(([x, y]) => ok1(x, y) && !ok2(x, y, p, q) && x > 0 && y > 0);
      const swapOnly = cands.filter(([x, y]) => ok1(x, y) && !ok2(x, y, p, q) && ok2(x, y, q, p) && x > 0 && y > 0);
      if (!good.length || !fail1.length || !fail2.length) return null;
      const P = (pt) => `${pt[0]} ${c.X} and ${pt[1]} ${c.Y}`;
      if (kind === "pair" || kind === "pairhard") {
        // Hard: every wrong pair is close to the boundary (each fails by a small margin).
        const near = (arr, f) => arr.filter(f);
        let k = choose(good), w1 = choose(fail1), w2 = choose(fail2), w3 = swapOnly.length ? choose(swapOnly) : null;
        if (kind === "pairhard") {
          const g2 = near(good, ([x, y]) => Math.abs(x + y - N) <= N * 0.12 || Math.abs(p * x + q * y - R) <= R * 0.06);
          const f1 = near(fail1, ([x, y]) => Math.abs(x + y - N) <= N * 0.08), f2 = near(fail2, ([x, y]) => Math.abs(p * x + q * y - R) <= R * 0.06);
          if (!g2.length || !f1.length || !f2.length) return null;
          k = choose(g2); w1 = choose(f1); w2 = choose(f2);
          const s3 = swapOnly.filter(([x, y]) => Math.abs(p * x + q * y - R) <= R * 0.15);
          w3 = s3.length ? choose(s3) : null;
        }
        if (!w3) return null;
        const wrongs = [[P(w1), "mn-ineq-fails-one"], [P(w2), "mn-ineq-fails-one"], [P(w3), "mn-ineq-swap-coef-pair"]];
        const v = (pt) => (c.cash ? money(dec(p * pt[0] + q * pt[1])) : fmt(dec(p * pt[0] + q * pt[1])) + " " + c.unit);
        return mc({ d, topic: SY, hint: H, ctx: c.id, stem: `${setup} Which of the following combinations meets both conditions?`, key: P(k), wrongs,
          ex: ex(`Test each combination in both conditions: the number of items and the ${amt}.`,
            `${P(k)} is ${k[0] + k[1]} items ${rel1 === "≤" ? "(at most" : "(at least"} ${N}) and ${v(k)} (${rel2 === "≤" ? "at most" : "at least"} ${c.cash ? money(R) : fmt(R) + " " + c.unit}), so it meets both.`,
            `${P(w1)} is ${w1[0] + w1[1]} items, and ${P(w2)} comes to ${v(w2)}, so each of those fails one condition.`,
            `A combination can look right if the two ${c.cash ? "prices" : "rates"} are matched to the wrong items; ${P(w3)} works only that way.`) });
      }
      // extreme: least (cv) or greatest (vc) number of the higher-priced item.
      if (c.kind === "cc" || p >= q) return null;
      const bound = dec((R - p * N) / (q - p));
      if (bound <= 1) return null;
      const keyY = c.kind === "cv" ? Math.ceil(bound - 1e-9) : Math.floor(bound + 1e-9);
      if (isInt(bound) && ri(0, 2) > 0) return null;
      const ask = c.kind === "cv" ? `What is the least number of ${c.Y} that must be ${c.id === "seeds" || c.id === "cafeteria" ? "ordered" : "sold"} to meet both conditions?`
        : `What is the greatest number of ${c.Y} that can be ordered while meeting both conditions?`;
      const exs = ex(`Use up the item limit with the lower-${c.cash ? "priced" : "weight"} item, then see how many of the other item the second condition forces.`,
        `With ${c.x} = ${N} − ${c.y}: ${fmt(p)}(${N} − ${c.y}) + ${co(q)}${c.y} ${rel2} ${fmt(R)}, so ${co(dec(q - p))}${c.y} ${rel2} ${fmt(dec(R - p * N))} and ${c.y} ${rel2} ${fmt(bound)}; the ${c.kind === "cv" ? "least" : "greatest"} whole number is ${keyY}.`,
        `${N - keyY} ${c.X} and ${keyY} ${c.Y} come to ${money(dec(p * (N - keyY) + q * keyY))}.`,
        `Dividing ${money(R)} by ${money(q)} ignores the limit on the number of items; it is the price difference, ${money(dec(q - p))}, that matters.`);
      const wrongs = [[c.kind === "cv" ? Math.ceil(R / q) : Math.floor(R / q), "mn-ineq-ignore-limit"],
        [c.kind === "cv" ? Math.ceil(dec((R - p * N) / q)) : Math.floor(dec((R - p * N) / q)), "mn-ineq-no-diff"],
        [N - keyY, "mn-sys-other-var"]];
      if (!isInt(bound)) wrongs.unshift([c.kind === "cv" ? keyY - 1 : keyY + 1, c.kind === "cv" ? "mn-ineq-rounddown" : "mn-ineq-roundup"]);
      const okw = wrongs.filter(w => w[0] > 0 && w[0] !== keyY);
      return either(wantTyped, { d, topic: SY, hint: H, ctx: c.id, stem: `${setup} ${ask}`, key: String(keyY), answer: keyY, ex: exs, wrongs: tail(okw).map(w => [String(w[0]), w[1]]) });
    },
  });

  // ── A5 Systems with a parameter, or the number of solutions ─────────────
  function eqStd(a, b, c, xv, yv) { return `${terms([[a, xv || "x"], [b, yv || "y"]])} = ${fmt(c)}`; }
  function coprime3(a, b, c) { return gcd(gcd(a, b), c) === 1; }
  add({
    serve: false, /* withheld from the 2026-11-21 release (r5 hold); rework pending */ name: "sys-param", seed: 20261125, topic: SY, targets: { easy: 0, medium: 90, hard: 120 }, typedShare: 0.25,
    gen(d, wantTyped) {
      const H = "mn-sys-param";
      const vars = choose([["x", "y"], ["x", "y"], ["x", "y"], ["a", "b"], ["p", "q"]]);
      const [X, Y] = vars;
      const kinds = d === "medium" ? ["yform", "yform", "infinite", "which"] : ["infinite", "nosol", "nosol", "square", "ratio"];
      const kind = choose(kinds);
      if (kind === "yform") {
        // y = (n/m)x + b1 and kx − m'y = c: parallel when the slopes match.
        const sn = U.ri(1, 5) * choose([1, -1]), sd = choose([1, 2, 3, 4, 5]);
        if (gcd(sn, sd) !== 1) return null;
        const b1 = U.ri(-9, 9), mY = sd * choose([1, 2, 3]);
        const k = sn * mY / sd;
        const c2 = U.ri(-12, 12);
        if (c2 === 0 || !isInt(k) || k === 0) return null;
        // kx − mY·y = c2  ->  y = (k/mY)x − c2/mY; no solution needs −c2/mY ≠ b1.
        if (-c2 / mY === b1) return null;
        const slope = sd === 1 ? fmt(sn) : fr(sn, sd);
        const e1 = `${Y} = ${terms([[[sn, sd], X], [b1, ""]])}`, e2 = `k${X} − ${mY}${Y} = ${fmt(c2)}`;
        const stem = `In the system of equations  ${e1}  and  ${e2},  k is a constant. For what value of k does the system have no solution?`;
        const exs = ex(`A linear system has no solution when the lines are parallel and distinct: same slope, different y-intercepts.`,
          `Solving the second equation for ${Y} gives a line with slope k/${mY} and y-intercept ${fr(-c2, mY)}. Setting k/${mY} = ${slope} gives k = ${fmt(k)}.`,
          `with k = ${fmt(k)}, both lines have slope ${slope}, and their y-intercepts (${fmt(b1)} and ${fr(-c2, mY)}) differ.`,
          `The slope of the second line is k divided by ${mY}, not k itself; using k = ${slope} skips that step.`);
        const wrongs = [[slope, "mn-param-noscale"], [fmt(-k), "neg"], [fr(sn, sd * mY), "mn-param-scale-wrong-way"]];
        const s = { d, topic: SY, hint: H, stem, key: fmt(k), answer: k, ex: exs, wrongs: tail(wrongs.filter(w => w[0] !== fmt(k))) };
        return either(wantTyped, s);
      }
      if (kind === "infinite") {
        // a·x + b·y = c and s·a·x + s·b·y = s·c; one entry of the first written with k.
        const a = U.ri(1, 7) * choose([1, -1]), b = U.ri(1, 7) * choose([1, -1]), cst = U.ri(1, 15) * choose([1, -1]);
        if (!coprime3(a, b, cst) || Math.abs(a) === Math.abs(b)) return null;
        const s = choose(d === "medium" ? [2, 3, 4] : [-2, -3, 3, 4, 5]);
        const pos = choose(d === "medium" ? ["b", "a"] : ["b", "a", "c"]);
        const neg = d === "hard" && pos !== "c" && ri(0, 1) === 1;
        const val = pos === "a" ? a : pos === "b" ? b : cst;
        const k = neg ? -val : val;
        const kTerm = (neg ? "−" : "") + "k";
        let e1;
        if (pos === "a") e1 = `${kTerm}${X} ${b < 0 ? "−" : "+"} ${co(Math.abs(b))}${Y} = ${fmt(cst)}`;
        else if (pos === "b") e1 = `${terms([[a, X]])} ${neg ? "−" : "+"} k${Y} = ${fmt(cst)}`;
        else e1 = `${terms([[a, X], [b, Y]])} = k`;
        const e2 = eqStd(s * a, s * b, s * cst, X, Y);
        const stem = `In the system  ${e1}  and  ${e2},  k is a constant. For what value of k does the system have infinitely many solutions?`;
        const exs = ex(`The system has infinitely many solutions when one equation is a constant multiple of the other.`,
          `The ${pos === "a" ? Y + "-coefficients and the constants" : pos === "b" ? X + "-coefficients and the constants" : X + "- and " + Y + "-coefficients"} show the second equation is ${fmt(s)} times the first, so ${pos === "c" ? "k" : kTerm} = ${fmt(s * val)} ÷ ${pn(s)} = ${fmt(val)}${neg ? ", so k = " + fmt(k) : ""}.`,
          `with k = ${fmt(k)}, multiplying the first equation by ${fmt(s)} gives ${e2} exactly.`,
          `Copying the coefficient ${fmt(s * val)} from the second equation forgets to divide by the factor ${fmt(s)}.`);
        const wrongs = [[fmt((neg ? -1 : 1) * s * val), "mn-param-noscale"], [fmt(-k), "neg"], [fmt((neg ? -1 : 1) * s * s * val), "mn-param-scale-wrong-way"]];
        if (pos !== "c") wrongs.push([fmt((neg ? -1 : 1) * (pos === "a" ? b : a)), "mn-param-wrong-coef"]);
        return either(wantTyped, { d, topic: SY, hint: H, stem, key: fmt(k), answer: k, ex: exs, wrongs: tail(wrongs.filter(w => w[0] !== fmt(k))) });
      }
      if (kind === "nosol") {
        // a·x + b·y = c1 and s·a'·x + s·b·y = c2 with a = k.
        const a = U.ri(1, 6), b = U.ri(2, 9) * choose([1, -1]), s = choose([2, 3, 4, 5]);
        const c1 = U.ri(1, 15), c2 = U.ri(1, 30) * choose([1, -1]);
        if (gcd(a, b) !== 1 || c2 === s * c1 || a === s) return null;
        const e1 = `k${X} ${b < 0 ? "−" : "+"} ${co(Math.abs(b))}${Y} = ${fmt(c1)}`, e2 = eqStd(s * a, s * b, c2, X, Y);
        const stem = `In the system  ${e1}  and  ${e2},  k is a constant. For what value of k does the system have no solution?`;
        const cons = c2 * a / c1 / s;
        const exs = ex(`No solution means parallel lines that never meet: the ${X}- and ${Y}-coefficients are in the same ratio, but the constants are not.`,
          `The ${Y}-coefficients give the ratio ${fmt(s * b)} ÷ ${pn(b)} = ${s}, so k = ${fmt(s * a)} ÷ ${s} = ${a}. The constants ${fmt(c1)} and ${fmt(c2)} are not in the ratio ${s}, so the lines are distinct.`,
          `with k = ${a}, the slopes are both ${fr(-a, b)}, and the y-intercepts ${fr(c1, b)} and ${fr(c2, s * b)} differ.`,
          `Multiplying by the ratio instead of dividing (k = ${s * s * a}) or matching the ${X}-coefficients directly (k = ${s * a}) are the usual slips.`);
        const wrongs = [[fmt(s * s * a), "mn-param-scale-wrong-way"], [fmt(s * a), "mn-param-noscale"], [fmt(-a), "neg"]];
        if (!isInt(cons) || cons !== a) wrongs.push([fr(c2 * a, c1 * s) === fmt(a) ? "x" : fr(a * c1 * s, c2), "mn-param-constants"]);
        return either(wantTyped, { d, topic: SY, hint: H, stem, key: fmt(a), answer: a, ex: exs, wrongs: tail(wrongs.filter(w => w[0] !== fmt(a) && w[0] !== "x")) });
      }
      if (kind === "square") {
        // kx + p·y = c1 and q·x + ky = c2, with p·q a perfect square.
        const k0 = U.ri(2, 8);
        const divs = []; for (let t = 1; t <= k0 * k0; t++) if ((k0 * k0) % t === 0 && t !== k0) divs.push(t);
        const p = choose(divs), q = k0 * k0 / p;
        if (p > 30 || q > 30) return null;
        const c1 = U.ri(1, 12), c2 = c1 * q / k0;
        if (!isInt(c2)) return null;
        const askNo = ri(0, 1) === 1;
        const e1 = `k${X} + ${co(p)}${Y} = ${c1}`, e2 = `${co(q)}${X} + k${Y} = ${fmt(c2)}`;
        const key = askNo ? -k0 : k0;
        const stem = `In the system  ${e1}  and  ${e2},  k is a constant. For what value of k does the system have ${askNo ? "no solution" : "infinitely many solutions"}?`;
        const exs = ex(`Both "no solution" and "infinitely many" need the coefficients in proportion: k/${q} = ${p}/k, so k² = ${p * q} and k = ${k0} or k = −${k0}. Then the constants decide which is which.`,
          `With k = ${k0}, the ratio is ${k0}/${q} = ${fr(k0, q)}, and the constants give ${c1}/${fmt(c2)} = ${fr(c1, c2)}, the same: the equations are the same line. With k = −${k0}, the ratio is ${fr(-k0, q)}, which the constants don't match: parallel lines.`,
          `substitute k = ${fmt(key)} and compare the two equations directly.`,
          `Stopping at k² = ${p * q} (or picking the positive root without checking the constants) is the trap here.`);
        const wrongs = [[fmt(-key), askNo ? "mn-param-infinite" : "mn-param-nosolution"], [fmt(p * q), "mn-param-nosqrt"], [fmt(askNo ? -p * q : -k0 * k0), "mn-param-nosqrt"]];
        return either(wantTyped, { d, topic: SY, hint: H, stem, key: fmt(key), answer: key, ex: exs, wrongs: tail(wrongs) });
      }
      if (kind === "ratio") {
        // ax + by = c1 and m·x + n·y = c2 has no solution; a/b = m/n.
        const m = U.ri(1, 9) * choose([1, -1]), n = U.ri(1, 9) * choose([1, -1]);
        if (gcd(m, n) !== 1 || Math.abs(m) === Math.abs(n) || Math.abs(n) === 1) return null;
        const c1 = U.ri(2, 15), c2 = U.ri(2, 15);
        if (c1 === c2) return null;
        // Round 6: the constants are a and b, so the variables must have other names.
        if (X === "a" || X === "b" || Y === "a" || Y === "b") return null;
        const e1 = `a${X} + b${Y} = ${c1}`, e2 = eqStd(m, n, c2, X, Y);
        const stem = `In the system  ${e1}  and  ${e2},  a and b are nonzero constants. If the system has no solution, what is the value of a/b?`;
        const exs = ex(`No solution means the two lines are parallel, so their slopes are equal: −a/b = −${pn(m)}/${pn(n)}.`,
          `Equal slopes give a/b = ${fmt(m)}/${pn(n)} = ${fr(m, n)}.`,
          `a = ${fmt(m)}, b = ${fmt(n)} makes the left sides match, and the right sides ${c1} and ${c2} differ, so there is no solution.`,
          `The constants ${c1} and ${c2} don't decide the slope; a ratio built from them, or the reciprocal ${fr(n, m)}, answers a different question.`);
        const wrongs = [[fr(n, m), "mn-param-recip"], [fr(-m, n), "neg"], [fr(c1, c2), "mn-param-constants"]];
        return either(wantTyped, { d, topic: SY, hint: H, stem, key: fr(m, n), answer: [m, n], ex: exs, wrongs: tail(wrongs.filter(w => w[0] !== fr(m, n))) });
      }
      if (kind === "which") {
        // Which system has exactly one solution?
        const a = U.ri(1, 6), b = U.ri(1, 6) * choose([1, -1]), c1 = U.ri(1, 12);
        if (gcd(a, b) !== 1) return null;
        const s = choose([2, 3]);
        const one = [eqStd(a, b, c1, X, Y), eqStd(s * a, s * b + choose([1, -1]), U.ri(1, 30), X, Y)];
        const par = [eqStd(a, b, c1, X, Y), eqStd(s * a, s * b, s * c1 + choose([1, 2, -1]), X, Y)];
        const same = [eqStd(a, b, c1, X, Y), eqStd(s * a, s * b, s * c1, X, Y)];
        const par2 = [eqStd(a, b, c1, X, Y), eqStd(-a, -b, U.ri(1, 9), X, Y)];
        if (par2[1] === eqStd(-a, -b, -c1, X, Y)) return null;
        const J = (pair) => pair.join(" and ");
        return mc({ d, topic: SY, hint: H, stem: "Which of the following systems of equations has exactly one solution?", key: J(one),
          wrongs: [[J(par), "mn-sys-parallel"], [J(same), "mn-sys-same-line"], [J(par2), "mn-sys-parallel"]],
          ex: ex(`Two linear equations have exactly one solution when their lines have different slopes, so compare the ratio of the ${X}- and ${Y}-coefficients in each pair.`,
            `In ${J(one)}, the second equation's ${Y}-coefficient is not ${s} times the first's, so the slopes differ and the lines cross once.`,
            `in each other choice, the second left side is a multiple of the first: parallel lines (no solution) or the same line (infinitely many).`,
            `A system whose second equation is an exact multiple of the first is one line written twice, which has infinitely many solutions, not one.`) });
      }
      return null;
    },
  });

  // ── A6 Systems of linear equations in context ───────────────────────────
  const A6 = [
    { id: "devices", A: "tablets", B: "laptops", a: "tablet", b: "laptop", p: [150, 350, 25], q: [400, 700, 50], n: [20, 60, 1], buyer: "A school", verb: "bought", cash: true },
    { id: "concert", A: "student tickets", B: "general tickets", a: "student ticket", b: "general ticket", p: [5, 10, 1], q: [12, 22, 1], n: [150, 400, 5], buyer: "A community orchestra", verb: "sold", cash: true },
    { id: "bikeshare", A: "day passes", B: "weekend passes", a: "day pass", b: "weekend pass", p: [6, 12, 1], q: [18, 30, 2], n: [40, 120, 2], buyer: "A bike-share kiosk", verb: "sold", cash: true },
    { id: "bakesale", A: "cookie bags", B: "pies", a: "bag of cookies", b: "pie", p: [2, 5, 0.5], q: [8, 15, 1], n: [40, 120, 2], buyer: "A school bake sale", verb: "sold", cash: true },
    { id: "seeds", A: "flower seed packets", B: "vegetable seed packets", a: "flower seed packet", b: "vegetable seed packet", p: [1.5, 3, 0.25], q: [3.5, 6, 0.25], n: [30, 90, 2], buyer: "A garden club", verb: "ordered", cash: true },
    { id: "bus", A: "single-ride fares", B: "day passes", a: "single-ride fare", b: "day pass", p: [2, 3, 0.25], q: [6, 9, 0.5], n: [30, 80, 2], buyer: "A youth group", verb: "bought", cash: true },
    { id: "audio", A: "standard audio guides", B: "deluxe audio guides", a: "standard guide", b: "deluxe guide", p: [3, 6, 1], q: [8, 12, 1], n: [60, 200, 4], buyer: "A museum", verb: "rented out", cash: true },
    { id: "robotics", A: "motors", B: "sensors", a: "motor", b: "sensor", p: [8, 20, 1], q: [25, 45, 1], n: [20, 70, 2], buyer: "A robotics team", verb: "ordered", cash: true },
    { id: "gym", A: "day passes", B: "monthly memberships", a: "day pass", b: "monthly membership", p: [10, 18, 1], q: [35, 60, 5], n: [40, 150, 2], buyer: "A climbing gym", verb: "sold", cash: true },
    { id: "cafe", A: "sandwiches", B: "combo meals", a: "sandwich", b: "combo meal", p: [4, 7, 0.5], q: [8, 12, 0.5], n: [50, 160, 2], buyer: "A school cafeteria", verb: "sold", cash: true },
    { id: "nursery", A: "shrubs", B: "trees", a: "shrub", b: "tree", p: [12, 25, 1], q: [40, 80, 5], n: [20, 60, 1], buyer: "A park department", verb: "planted", cash: true },
  ];
  const BASE = { buys: "buy", sold: "sell", bought: "buy", ordered: "order", planted: "plant", "rented out": "rent out" };
  const sale = (c) => c.verb === "sold" || c.verb === "rented out";
  const plural = (n, one, many) => (n === 1 ? "1 " + one : fmt(n) + " " + many);
  add({
    name: "sys-context", seed: 20261126, topic: SY, targets: { easy: 0, medium: 120, hard: 100 }, typedShare: 0.35,
    gen(d, wantTyped) {
      const c = choose(A6);
      const p = dec(rstep(...c.p)), q = dec(rstep(...c.q)), n = rstep(...c.n);
      const y = U.ri(Math.ceil(n * 0.15), Math.floor(n * 0.85)), x = n - y;
      const T = dec(p * x + q * y);
      const H = "mn-sys-context";
      const kind = d === "medium" ? choose(["countB", "countA", "which"]) : choose(["relation", "orders", "diff"]);
      const priced = sale(c) ? "was" : "cost";
      const intro = `${c.buyer} ${c.verb} ${fmt(n)} ${c.A} and ${c.B} for a total of ${money(T)}. Each ${c.a} ${priced} ${money(p)}, and each ${c.b} ${priced} ${money(q)}.`;
      if (kind === "countB" || kind === "countA") {
        const askB = kind === "countB";
        const key = askB ? y : x;
        const stem = `${intro} How many ${askB ? c.B : c.A} did ${c.buyer.replace(/^A /, "the ")} ${BASE[c.verb]}?`;
        const exs = ex(`Write one equation for the number of items and one for the money, then eliminate a variable.`,
          `Let ${askB ? "b" : "a"} be the number of ${askB ? c.B : c.A}. Then ${askB ? `${fmt(p)}(${n} − b) + ${co(q)}b = ${fmt(T)}, so ${co(dec(q - p))}b = ${fmt(dec(T - p * n))} and b = ${y}` : `${co(p)}a + ${fmt(q)}(${n} − a) = ${fmt(T)}, so ${co(dec(q - p))}a = ${fmt(dec(q * n - T))} and a = ${x}`}.`,
          `${x} × ${money(p)} + ${y} × ${money(q)} = ${money(dec(p * x))} + ${money(dec(q * y))} = ${money(T)}.`,
          `After solving, make sure you report the item the question asks about; the other count is ${askB ? x : y}.`);
        const wrongs = [[askB ? x : y, "mn-sys-other-var"], [dec(T / (p + q)), "mn-sys-sum-price"], [askB ? dec((T - p * n) / q) : dec((q * n - T) / q), "mn-sys-no-diff"], [askB ? dec(T / q) : dec(T / p), "mn-sys-all-one-kind"]];
        const ok = wrongs.filter(w => w[0] > 0 && w[0] !== key && isInt(w[0]));
        return either(wantTyped, { d, topic: SY, hint: H, ctx: c.id, stem, key: String(key), answer: key, ex: exs, wrongs: tail(ok).map(w => [String(w[0]), w[1]]) });
      }
      if (kind === "which") {
        const stem = `${intro} Which system of equations can be used to find the number of ${c.A}, a, and the number of ${c.B}, b?`;
        const S = (l1, l2) => `${l1} and ${l2}`;
        const key = S(`a + b = ${fmt(n)}`, `${co(p)}a + ${co(q)}b = ${fmt(T)}`);
        const wrongs = [[S(`a + b = ${fmt(T)}`, `${co(p)}a + ${co(q)}b = ${fmt(n)}`), "mn-sys-swap-totals"], [S(`a + b = ${fmt(n)}`, `${co(q)}a + ${co(p)}b = ${fmt(T)}`), "mn-sys-swap-prices"],
          [S(`a + b = ${fmt(n)}`, `${p === 1 ? "a" : "a/" + fmt(p)} + ${q === 1 ? "b" : "b/" + fmt(q)} = ${fmt(T)}`), "mn-sys-divide-price"], [S(`a + b = ${fmt(n)}`, `${fmt(dec(p + q))}(a + b) = ${fmt(T)}`), "mn-sys-sum-price"]];
        return mc({ d, topic: SY, hint: H, ctx: c.id, stem, key, wrongs: tail(wrongs),
          ex: ex(`One equation counts the items; the other adds up the money for each kind (price × number).`,
            `There are ${fmt(n)} items, so a + b = ${fmt(n)}; the ${c.A} bring in ${co(p)}a dollars and the ${c.B} ${co(q)}b dollars, so ${co(p)}a + ${co(q)}b = ${fmt(T)}.`,
            `the actual numbers, a = ${x} and b = ${y}, satisfy both equations.`,
            `The total number of items and the total money must each go with its own equation; swapping them gives a system with no sensible solution.`) });
      }
      if (kind === "relation") {
        // The difference in price is given instead of both prices.
        const dlt = dec(q - p);
        const stem = `${c.buyer} ${c.verb} ${fmt(x)} ${c.A} and ${fmt(y)} ${c.B} for a total of ${money(T)}. Each ${c.b} ${sale(c) ? "was priced" : "cost"} ${money(dlt)} more than each ${c.a}. What was the price, in dollars, of one ${c.b}?`;
        const exs = ex(`Write the ${c.b}'s price in terms of the ${c.a}'s price, then solve one equation for the total.`,
          `If one ${c.a} costs t dollars, one ${c.b} costs t + ${fmt(dlt)}: ${x}t + ${y}(t + ${fmt(dlt)}) = ${fmt(T)}, so ${n}t = ${fmt(dec(T - y * dlt))}, t = ${fmt(p)}, and the ${c.b} costs ${fmt(p)} + ${fmt(dlt)} = ${fmt(q)}.`,
          `${x} × ${money(p)} + ${y} × ${money(q)} = ${money(T)}.`,
          `The extra ${money(dlt)} is paid once for each of the ${y} ${c.B}, not once in all; and the question asks for the ${c.b}, not the ${c.a}.`);
        const wrongs = [[p, "mn-sys-other-var"], [dec((T - dlt) / n + dlt), "mn-sys-d-once"], [dec(T / n), "mn-sys-average"], [dec(T / n + dlt), "mn-sys-average"]];
        const ok = wrongs.filter(w => w[0] > 0 && w[0] !== q && isInt(w[0] * 100)).map(w => [money(w[0]), w[1]]);
        return either(wantTyped, { d, topic: SY, hint: H, ctx: c.id, stem, key: money(q), answer: q, ex: exs, wrongs: tail(ok) });
      }
      if (kind === "orders") {
        // Two orders of the same two items (buyers only); ask for the price of one of each together.
        if (sale(c)) return null;
        const a1 = U.ri(2, 7), b1 = U.ri(1, 6), a2 = U.ri(1, 6), b2 = U.ri(2, 7);
        if (a1 * b2 - a2 * b1 === 0 || a1 === a2 || b1 === b2 || (a1 + a2) !== (b1 + b2)) return null;
        const T1 = dec(a1 * p + b1 * q), T2 = dec(a2 * p + b2 * q);
        const stem = `${c.buyer} placed two orders. The first was for ${plural(a1, c.a, c.A)} and ${plural(b1, c.b, c.B)} and cost ${money(T1)}. The second was for ${plural(a2, c.a, c.A)} and ${plural(b2, c.b, c.B)} and cost ${money(T2)}. Each ${c.a} has the same price, and so does each ${c.b}. What is the combined price, in dollars, of one ${c.a} and one ${c.b}?`;
        const s = a1 + a2;
        const exs = ex(`Look for a combination of the two orders that gives equal numbers of each item, instead of solving for each price.`,
          `Adding the orders gives ${s} of each item for ${money(T1)} + ${money(T2)} = ${money(dec(T1 + T2))}, so one of each costs ${money(dec(T1 + T2))} ÷ ${s} = ${money(dec(p + q))}.`,
          `solving fully gives ${money(p)} for a ${c.a} and ${money(q)} for a ${c.b}; together ${money(dec(p + q))}.`,
          `Stopping after finding one price answers only half the question.`);
        const wrongs = [[q, "mn-sys-one-var"], [p, "mn-sys-one-var"], [dec((T1 + T2) / (2 * s)), "mn-sys-average"], [dec(Math.abs(T1 - T2)), "mn-sys-subtract-orders"]];
        const ok = wrongs.filter(w => w[0] > 0 && w[0] !== dec(p + q) && isInt(w[0] * 100)).map(w => [money(w[0]), w[1]]);
        return either(wantTyped, { d, topic: SY, hint: H, ctx: c.id, stem, key: money(dec(p + q)), answer: dec(p + q), ex: exs, wrongs: tail(ok) });
      }
      if (kind === "diff") {
        if (x === y) return null;
        const more = y > x;
        const PART = { bought: "bought", sold: "sold", ordered: "ordered", planted: "planted", "rented out": "rented out" };
        const stem = `${intro} How many more ${more ? c.B : c.A} than ${more ? c.A : c.B} were ${PART[c.verb]}?`;
        const key = Math.abs(y - x);
        const exs = ex(`Solve the system for both counts, then subtract.`,
          `With b ${c.B}: ${fmt(p)}(${n} − b) + ${co(q)}b = ${fmt(T)} gives b = ${y}, so there were ${x} ${c.A}, and the difference is ${key}.`,
          `${x} + ${y} = ${n} and ${x} × ${fmt(p)} + ${y} × ${fmt(q)} = ${fmt(T)}.`,
          `Reporting one of the counts (${y} or ${x}) instead of their difference is the usual slip on a multi-step question.`);
        const wrongs = [[y, "mn-sys-one-var"], [x, "mn-sys-one-var"], [dec(q - p), "mn-sys-price-diff"], [dec((T - n * p) / q), "mn-sys-elim-divide"], [n, "mn-sys-total-not-diff"]];
        const ok = wrongs.filter(w => w[0] > 0 && w[0] !== key && isInt(w[0]));
        return either(wantTyped, { d, topic: SY, hint: H, ctx: c.id, stem, key: String(key), answer: key, ex: exs, wrongs: tail(ok).map(w => [String(w[0]), w[1]]) });
      }
      return null;
    },
  });

  // ── A7 Linear equations with no solution or infinitely many solutions ────
  add({
    name: "lin-count", seed: 20261127, topic: LE, targets: { easy: 0, medium: 60, hard: 60 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const H = "mn-lin-count";
      const v = choose(["x", "x", "x", "t", "n", "w"]);
      const kind = d === "medium" ? choose(["infK", "infK", "which"]) : choose(["noA", "noA", "infTwo"]);
      if (kind === "noA") {
        // a(v − p) + q·v = r·v + s has no solution when a + q = r (and −a·p ≠ s).
        const pp = U.ri(1, 9), q = U.ri(1, 6) * choose([1, -1]), a = U.ri(2, 9) * choose([1, -1]);
        const r = a + q, s = U.ri(-15, 15);
        if (r === 0 || q === 0 || -a * pp === s || s === 0 || Math.abs(r) === 1) return null;
        const stem = `In the equation  a(${v} − ${pp}) ${q < 0 ? "−" : "+"} ${co(Math.abs(q))}${v} = ${co(r)}${v} ${sg(s)},  a is a constant. For what value of a does the equation have no solution?`;
        const exs = ex(`An equation in one variable has no solution when the ${v}-terms cancel and leave a false statement.`,
          `Distribute: a${v} − ${co(pp)}a ${q < 0 ? "−" : "+"} ${co(Math.abs(q))}${v} = ${co(r)}${v} ${sg(s)}. The ${v}-coefficients match when a ${sg(q)} = ${fmt(r)}, so a = ${fmt(a)}.`,
          `with a = ${fmt(a)}, both sides have ${co(r)}${v}, and the constants are ${fmt(-a * pp)} and ${fmt(s)}, which differ, so no value of ${v} works.`,
          `Matching a with ${fmt(r)} alone forgets the ${co(q)}${v} already on the left side.`);
        const wrongs = [[r, "mn-count-forgot-term"], [r + q, "mn-count-sign"], [-a, "neg"], [s % pp === 0 ? -s / pp : null, "mn-count-constants"]].filter(w => w[0] !== null && w[0] !== a);
        return either(wantTyped, { d, topic: LE, hint: H, stem, key: fmt(a), answer: a, ex: exs, wrongs: tail(wrongs).map(w => [fmt(w[0]), w[1]]) });
      }
      if (kind === "infK") {
        // p(m·v + k) = (p·m)·v + c has infinitely many solutions: k = c/p.
        const p = U.ri(2, 7), m = U.ri(1, 6) * choose([1, -1]), k = U.ri(1, 12) * choose([1, -1]);
        if (Math.abs(m) === 1 && ri(0, 1)) return null;
        const c = p * k;
        const stem = `In the equation  ${p}(${terms([[m, v]])} + k) = ${co(p * m)}${v} ${sg(c)},  k is a constant. If the equation has infinitely many solutions, what is the value of k?`;
        const kk = k; // k appears as "+ k" in the stem
        const exs = ex(`Infinitely many solutions means both sides are the same expression once simplified.`,
          `${p}(${terms([[m, v]])} + k) = ${co(p * m)}${v} + ${p}k, and this equals ${co(p * m)}${v} ${sg(c)} for every ${v} exactly when ${p}k = ${fmt(c)}, so k = ${fmt(kk)}.`,
          `with k = ${fmt(kk)}, the left side expands to ${co(p * m)}${v} ${sg(c)}, the right side.`,
          `Setting k equal to ${fmt(c)} forgets that k is multiplied by ${p}.`);
        const wrongs = [[c, "mn-count-noscale"], [p * c, "mn-param-scale-wrong-way"], [-kk, "neg"], [isInt(c / (p * m)) ? c / (p * m) : null, "mn-count-wrong-divisor"]].filter(w => w[0] !== null && w[0] !== kk);
        return either(wantTyped, { d, topic: LE, hint: H, stem, key: fmt(kk), answer: kk, ex: exs, wrongs: tail(wrongs).map(w => [fmt(w[0]), w[1]]) });
      }
      if (kind === "infTwo") {
        // a·v + b = p(v + c) for all v: a = p, b = p·c. Ask a + b or a − b or ab.
        const p = U.ri(2, 9) * choose([1, -1]), c = U.ri(1, 9) * choose([1, -1]);
        const a = p, b = p * c;
        const ask = choose(["a + b", "a − b", "b − a"]);
        const val = ask === "a + b" ? a + b : ask === "a − b" ? a - b : b - a;
        const stem = `The equation  a${v} + b = ${fmt(p)}(${v} ${sg(c)})  is true for all values of ${v}, where a and b are constants. What is the value of ${ask}?`;
        const exs = ex(`An equation that is true for every value of ${v} has the same coefficients on both sides.`,
          `Expanding gives ${fmt(p)}(${v} ${sg(c)}) = ${co(p)}${v} ${sg(p * c)}, so a = ${fmt(a)} and b = ${fmt(b)}, and ${ask} = ${fmt(val)}.`,
          `${v} = 0 gives b = ${fmt(b)}, and ${v} = 1 gives a + b = ${fmt(a + b)}.`,
          `Reading b as ${fmt(c)} (the number inside the parentheses) forgets to multiply it by ${fmt(p)}.`);
        const comb = (aa, bb) => (ask === "a + b" ? aa + bb : ask === "a − b" ? aa - bb : bb - aa);
        const wrongs = [[comb(a, c), "mn-count-noscale"], [comb(1, c), "mn-count-noscale"], [comb(a, p + c), "mn-count-distribute"]].filter(w => w[0] !== val);
        return either(wantTyped, { d, topic: LE, hint: H, stem, key: fmt(val), answer: val, ex: exs, wrongs: tail(wrongs).map(w => [fmt(w[0]), w[1]]) });
      }
      if (kind === "which") {
        const a = U.ri(2, 8), b = U.ri(1, 9), c = U.ri(2, 5);
        // Key: no solution. c(a·v + b) = c·a·v + (c·b + e), e ≠ 0.
        const e = U.ri(1, 6) * choose([1, -1]);
        const L = `${c}(${a}${v} + ${b})`;
        const key = `${L} = ${co(c * a)}${v} ${sg(c * b + e)}`;
        const inf = `${L} = ${co(c * a)}${v} ${sg(c * b)}`;
        const one1 = `${L} = ${co(c * a + choose([1, -1]))}${v} ${sg(c * b + e)}`;
        const one2 = `${L} = ${co(a)}${v} ${sg(c * b + e)}`;
        if (c * b + e === c * b) return null;
        return mc({ d, topic: LE, hint: H, stem: "Which of the following equations has no solution?", key,
          wrongs: [[inf, "mn-count-identity-choice"], [one1, "mn-count-one"], [one2, "mn-count-distribute-choice"]],
          ex: ex(`Expand the left side and compare: no solution needs equal ${v}-coefficients but different constants.`,
            `${L} = ${co(c * a)}${v} + ${c * b}. In ${key}, the ${v}-terms match and the constants (${c * b} and ${fmt(c * b + e)}) don't, so it is never true.`,
            `subtracting ${co(c * a)}${v} from both sides leaves ${c * b} = ${fmt(c * b + e)}, a false statement.`,
            `Multiplying only the ${b} by ${c} (and not the ${a}${v}) makes ${one2} look like it has no solution, but its ${v}-coefficients differ, so it has exactly one.`) });
      }
      return null;
    },
  });

  return { fams };
};
