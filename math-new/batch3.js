/*
 * Batch 3 (2026-11-20, owner decision: medium and hard only). Template author:
 * xp-content-author. Original templates written from the skill statements.
 *  - lin-meet: two linear quantities in context, when are they equal (Algebra, hard)
 *  - rates-hard, pct-hard: more hard contexts for unit rates and percents (PSDA)
 *  - cond-prob: "given that" probability and expected counts (PSDA)
 *  - prob-context: probability rewrites (complement, "or", without replacement,
 *    items to add for a target probability) in new contexts (PSDA)
 *  - scat-model: residuals from a stated model, and choosing a linear or
 *    exponential model for a scatterplot (PSDA, figures)
 *  - typed-*: typed-answer versions drawn from earlier families' templates,
 *    to raise the typed share of medium and hard cells (their own streams).
 */
"use strict";

module.exports = function (U, earlier) {
  const { ri, choose, shuf, fmt, money, fr, co, terms, sg, pn, ex, mc, typed, either, rstep, isInt, dec } = U;
  const fams = [];
  const add = (f) => fams.push(f);
  const tail = (l) => (l.length > 1 ? [l[0]].concat(shuf(l.slice(1))) : l);

  // ── lin-meet: when do two linear quantities become equal? ─────────────────
  const MEET = [
    { id: "tanks", u: "minutes", q: "liters", txt: (a, ra, b, rb) => `Tank A holds ${fmt(a)} liters of water and is being drained at ${ra} liters per minute. At the same moment, Tank B holds ${fmt(b)} liters and is being filled at ${rb} liters per minute.`, sa: -1, sb: 1, ask: "After how many minutes will the two tanks hold the same amount of water?", askV: "How many liters will each tank hold at that moment?" },
    { id: "savers", u: "weeks", q: "dollars", txt: (a, ra, b, rb) => `Ana has $${fmt(a)} saved and adds $${ra} each week. Bo has $${fmt(b)} saved and adds $${rb} each week.`, sa: 1, sb: 1, ask: "After how many weeks will Ana and Bo have saved the same amount?", askV: "How much money, in dollars, will each of them have saved at that time?" },
    { id: "candles", u: "hours", q: "centimeters", txt: (a, ra, b, rb) => `Two candles are lit at the same time. The first is ${fmt(a)} centimeters tall and burns ${ra} centimeters per hour. The second is ${fmt(b)} centimeters tall and burns ${rb} centimeters per hour.`, sa: -1, sb: -1, ask: "After how many hours will the two candles be the same height?", askV: "How tall, in centimeters, will each candle be at that time?" },
    { id: "hikers", u: "minutes", q: "meters", txt: (a, ra, b, rb) => `One hiker starts at an elevation of ${fmt(a)} meters and descends ${ra} meters per minute. Another starts at ${fmt(b)} meters and climbs ${rb} meters per minute.`, sa: -1, sb: 1, ask: "After how many minutes will the two hikers be at the same elevation?", askV: "At what elevation, in meters, will they both be at that time?" },
    { id: "plans", u: "months", q: "dollars", txt: (a, ra, b, rb) => `Gym A charges a $${fmt(a)} joining fee and $${ra} per month. Gym B charges a $${fmt(b)} joining fee and $${rb} per month.`, sa: 1, sb: 1, ask: "After how many months will the total amounts paid at the two gyms be equal?", askV: "What will that equal total be, in dollars?" },
    { id: "plants", u: "days", q: "centimeters", txt: (a, ra, b, rb) => `A bean plant is ${fmt(a)} centimeters tall and grows ${fmt(ra)} centimeters per day. A sunflower is ${fmt(b)} centimeters tall and grows ${fmt(rb)} centimeters per day.`, sa: 1, sb: 1, ask: "After how many days will the two plants be the same height?", askV: "How tall, in centimeters, will each plant be at that time?" },
    { id: "batteries", u: "hours", q: "percent", txt: (a, ra, b, rb) => `A laptop's battery is at ${a}% and drops ${ra} percentage points per hour. A tablet's battery is at ${b}% and drops ${rb} percentage points per hour.`, sa: -1, sb: -1, ask: "After how many hours will the two batteries show the same charge?", askV: "What will that charge be, in percent?" },
    { id: "readers", u: "days", q: "pages", txt: (a, ra, b, rb) => `Kofi has ${fmt(a)} pages left in his book and reads ${ra} pages a day. Lin has ${fmt(b)} pages left in hers and reads ${rb} pages a day.`, sa: -1, sb: -1, ask: "After how many days will Kofi and Lin have the same number of pages left?", askV: "How many pages will each of them have left at that time?" },
  ];
  add({
    name: "lin-meet", seed: 20261180, topic: "systems", domain: "Algebra", targets: { medium: 0, hard: 90 }, typedShare: 0.45,
    gen(d, wantTyped) {
      const H = "mn-lin-meet";
      const c = choose(MEET);
      const t = U.ri(3, 15);
      let ra = U.ri(2, 15), rb = U.ri(2, 15);
      if (c.id === "batteries") { ra = U.ri(5, 15); rb = U.ri(5, 15); }
      if (c.id === "plants") { ra = choose([0.5, 1, 1.5, 2, 2.5]); rb = choose([1, 1.5, 2, 3, 3.5]); }
      if (c.sa === c.sb && ra === rb) return null;
      // Choose the value V at time t, then the starting amounts.
      const V = U.ri(20, 80) * (c.id === "batteries" ? 1 : 5);
      const a = dec(V - c.sa * ra * t), b = dec(V - c.sb * rb * t);
      if (a <= 0 || b <= 0 || a === b || (c.id === "batteries" && (a > 100 || b > 100))) return null;
      const askV = ri(0, 2) === 0;
      const key = askV ? V : t;
      const A = (x) => dec(a + c.sa * ra * x), B = (x) => dec(b + c.sb * rb * x);
      const rel = c.sa === c.sb ? `|${fmt(ra)} − ${fmt(rb)}|` : `${fmt(ra)} + ${fmt(rb)}`;
      const exs = ex(`Write each quantity as a linear expression in the time t, set the two equal, and solve; then substitute if the value is asked for.`,
        `${fmt(a)} ${c.sa > 0 ? "+" : "−"} ${co(ra)}t = ${fmt(b)} ${c.sb > 0 ? "+" : "−"} ${co(rb)}t, so the gap of ${fmt(Math.abs(a - b))} closes at ${rel} = ${fmt(Math.abs(c.sa * ra - c.sb * rb))} per unit of time: t = ${t}${askV ? `, and each is then ${fmt(V)}` : ""}.`,
        `at t = ${t}: ${fmt(a)} ${c.sa > 0 ? "+" : "−"} ${fmt(dec(ra * t))} = ${fmt(A(t))} and ${fmt(b)} ${c.sb > 0 ? "+" : "−"} ${fmt(dec(rb * t))} = ${fmt(B(t))}.`,
        c.sa === c.sb ? `When both change in the same direction, the gap closes at the difference of the rates, not their sum.` : `When one goes up and the other goes down, the gap closes at the sum of the rates, not their difference.`);
      const gap = Math.abs(a - b);
      const wrongT = c.sa === c.sb ? gap / (ra + rb) : gap / Math.abs(ra - rb || 1);
      const wrongs = askV ? [[t, "mn-meet-time-not-value"], [dec(a + c.sa * ra * wrongT), "mn-meet-rate-combo"], [dec(Math.abs(a - b)), "mn-meet-gap"], [dec((a + b) / 2), "mn-meet-average"]]
        : [[dec(wrongT), "mn-meet-rate-combo"], [dec(gap), "mn-meet-gap"], [V, "mn-meet-value-not-time"], [dec(gap / Math.max(ra, rb)), "mn-meet-one-rate"]];
      const ok = wrongs.filter(w => w[0] > 0 && w[0] !== key && isInt(w[0] * 100)).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d: "hard", topic: "systems", hint: H, ctx: c.id + (askV ? "-v" : ""), stem: `${c.txt(a, ra, b, rb)} ${askV ? "At some moment the two amounts are equal. " + c.askV : c.ask}`, key: fmt(key), answer: key, wrongs: ok, ex: exs });
    },
  });

  // ── rates-hard: more multi-step rate contexts ────────────────────────────
  const RH = [
    { id: "syrup", txt: (r) => `A sap evaporator turns 40 liters of maple sap into 1 liter of syrup. A farm collects ${r} liters of sap per hour. How many hours of collecting does it take to make 18 liters of syrup?`, f: (r) => 720 / r, r: [12, 90, 6], w: (r) => [[18 / r, "mn-rate-skip-ratio"], [720 * r, "mn-rate-invert"], [40 / r, "mn-rate-one-unit"]] },
    { id: "density", txt: (r) => `A metal has a density of ${r} grams per cubic centimeter and costs $0.05 per gram. What is the cost, in dollars, of a solid block of the metal measuring 2 cm by 5 cm by 10 cm?`, f: (r) => 100 * r * 0.05, r: [2, 11, 1], w: (r) => [[100 * 0.05, "mn-rate-skip-density"], [100 * r, "mn-rate-grams-not-cost"], [100 / r * 0.05, "mn-rate-invert"]] },
    { id: "speed", txt: (r) => `A train travels at ${r} kilometers per hour. How many meters does it travel in 30 seconds?`, f: (r) => r * 1000 / 3600 * 30, r: [36, 144, 36], w: (r) => [[r * 30, "mn-rate-no-convert"], [r * 1000 / 60 * 30, "mn-rate-one-convert"], [r / 3600 * 30, "mn-rate-forgot-km"]] },
    { id: "heart", txt: (r) => `A resting heart beats ${r} times per minute. About how many times does it beat in 6 hours?`, f: (r) => r * 360, r: [55, 90, 5], w: (r) => [[r * 6, "mn-rate-no-convert"], [r * 60, "mn-rate-one-hour"], [r * 3600 * 6, "mn-rate-extra-convert"]] },
    { id: "irrigate", txt: (r) => `A field of 3 hectares needs 25 millimeters of water. One hectare is 10,000 square meters, and 1 millimeter of water over 1 square meter is 1 liter. A pump delivers ${r} liters per minute. How many hours does the pump need?`, f: (r) => 750000 / r / 60, r: [250, 1250, 250], w: (r) => [[750000 / r, "mn-rate-no-convert"], [250000 / r / 60, "mn-rate-one-hectare"], [7500 / r / 60, "mn-rate-forgot-hectare"]] },
    { id: "printer2", txt: (r) => `A print shop has 3 printers that each print ${r} pages per minute. How many minutes will it take them, working together, to print 450 copies of a 12-page booklet?`, f: (r) => 5400 / (3 * r), r: [20, 60, 10], w: (r) => [[5400 / r, "mn-rate-one-machine"], [450 / (3 * r), "mn-rate-copies-not-pages"], [5400 * 3 / r, "mn-rate-multiply-machines"]] },
  ];
  add({
    name: "rates-hard", seed: 20261181, topic: "ratios", domain: "Problem-Solving and Data Analysis", targets: { medium: 0, hard: 40 }, typedShare: 0.45,
    gen(d, wantTyped) {
      const c = choose(RH);
      const r = rstep(...c.r);
      const key = dec(c.f(r));
      if (!isInt(key * 100) || key <= 0) return null;
      const ok = c.w(r).map(w => [dec(w[0]), w[1]]).filter(w => w[0] > 0 && w[0] !== key && isInt(w[0] * 100)).map(w => [fmt(w[0]), w[1]]);
      const stem = c.txt(r);
      return either(wantTyped, { d: "hard", topic: "ratios", hint: "mn-rates", ctx: c.id, stem, key: fmt(key), answer: key, wrongs: ok,
        ex: ex(`Chain the rates so that each unit you don't want cancels, one conversion at a time.`, rhStep(c.id, r, key),
          `the units of the final product are the units the question asks for.`,
          `Leaving out one link in the chain, or flipping a rate, is the usual error; estimate the size of the answer to catch it.`) });
    },
  });
  function rhStep(id, r, k) {
    return {
      syrup: `18 liters of syrup needs 18 × 40 = 720 liters of sap, and 720 ÷ ${r} = ${fmt(k)} hours.`,
      density: `The block is 2 × 5 × 10 = 100 cubic centimeters, so it has a mass of 100 × ${r} = ${100 * r} grams, costing ${100 * r} × $0.05 = ${money(k)}.`,
      speed: `${r} km/h = ${r} × 1,000 m ÷ 3,600 s = ${fmt(dec(r / 3.6))} m/s, and in 30 seconds that is ${fmt(k)} meters.`,
      heart: `6 hours is 360 minutes, so ${r} × 360 = ${fmt(k)} beats.`,
      irrigate: `3 hectares is 30,000 square meters; 25 mm over it is 30,000 × 25 = 750,000 liters; 750,000 ÷ ${r} = ${fmt(dec(750000 / r))} minutes = ${fmt(k)} hours.`,
      printer2: `450 × 12 = 5,400 pages; the 3 printers together print ${3 * r} pages per minute, so 5,400 ÷ ${3 * r} = ${fmt(k)} minutes.`,
    }[id] || "";
  }

  // ── pct-hard: more hard percent contexts ─────────────────────────────────
  add({
    name: "pct-hard", seed: 20261182, topic: "percentages", domain: "Problem-Solving and Data Analysis", targets: { medium: 0, hard: 30 }, typedShare: 0.45,
    gen(d, wantTyped) {
      const kind = choose(["markup", "markup", "taxtip", "shrink"]);
      if (kind === "markup") {
        const cost = choose([20, 40, 60, 80, 120, 150, 200]), m = choose([25, 40, 50, 60, 80, 100]), s = choose([10, 20, 25, 30, 40]);
        const price = cost * (1 + m / 100), sale = dec(price * (1 - s / 100));
        if (!isInt(sale * 100)) return null;
        const profitPct = dec((sale - cost) / cost * 100);
        if (!isInt(profitPct * 10) || profitPct <= 0) return null;
        const stem = `A store buys a lamp for $${cost} and marks the price up ${m}%. During a sale, it takes ${s}% off the marked price. The sale price is what percent greater than the store's cost?`;
        const wrongs = [[m - s, "mn-pct-net"], [dec((sale - cost) / sale * 100), "mn-pct-base"], [dec((1 + m / 100) * (1 - s / 100) * 100), "mn-exp-factor-as-rate"]];
        return either(wantTyped, { d: "hard", topic: "percentages", hint: "mn-pct2", stem, key: fmt(profitPct) + "%", answer: profitPct, wrongs: wrongs.filter(w => w[0] !== profitPct && isInt(w[0] * 10)).map(w => [fmt(w[0]) + "%", w[1]]),
          ex: ex(`Track the price through both changes, then compare the result with the cost.`, `Marked price: ${cost} × ${dec(1 + m / 100)} = ${fmt(price)}. Sale price: ${fmt(price)} × ${dec(1 - s / 100)} = ${fmt(sale)}. Compared with the cost: (${fmt(sale)} − ${cost}) ÷ ${cost} = ${fmt(profitPct)}%.`,
            `${cost} × ${dec(1 + profitPct / 100)} = ${fmt(sale)}.`, `The ${s}% discount is of the marked price, not of the cost, so the two percents don't simply subtract.`) });
      }
      if (kind === "taxtip") {
        const meal = choose([40, 60, 80, 120, 160, 200]), tax = choose([5, 8, 10]), tip = choose([15, 18, 20]);
        const total = dec(meal * (1 + tax / 100) * (1 + tip / 100));
        if (!isInt(total * 100)) return null;
        const stem = `A restaurant bill is the price of the meal plus ${tax}% sales tax. A diner then leaves a tip of ${tip}% of the bill, including the tax. The diner pays ${money(total)} in all. What was the price of the meal, in dollars, before tax and tip?`;
        const wrongs = [[dec(total / (1 + (tax + tip) / 100)), "mn-pct-net"], [dec(total * (1 - tax / 100) * (1 - tip / 100)), "mn-pct-undo-same"], [dec(total / (1 + tip / 100)), "mn-pct-one-step"]];
        return either(wantTyped, { d: "hard", topic: "percentages", hint: "mn-pct2", stem, key: money(meal), answer: meal, wrongs: wrongs.filter(w => w[0] !== meal && isInt(w[0] * 100)).map(w => [money(w[0]), w[1]]),
          ex: ex(`The total is the meal times ${dec(1 + tax / 100)} times ${dec(1 + tip / 100)}; divide by both factors.`, `${fmt(total)} ÷ (${dec(1 + tax / 100)} × ${dec(1 + tip / 100)}) = ${fmt(total)} ÷ ${dec((1 + tax / 100) * (1 + tip / 100))} = ${fmt(meal)}.`,
            `${meal} × ${dec(1 + tax / 100)} = ${fmt(dec(meal * (1 + tax / 100)))}, and × ${dec(1 + tip / 100)} = ${fmt(total)}.`, `Adding the ${tax}% and ${tip}% into one ${tax + tip}% ignores that the tip is taken on the taxed amount.`) });
      }
      const w0 = choose([200, 400, 500, 800, 1000]), loss = choose([20, 25, 40, 50, 60]), gain = choose([10, 20, 25]);
      const w1 = w0 * (1 - loss / 100), w2 = dec(w1 * (1 + gain / 100));
      const net = dec((w2 - w0) / w0 * 100);
      if (!isInt(net * 10)) return null;
      const stem = `A batch of clay weighs ${w0} grams. It loses ${loss}% of its weight as it dries, and then a glaze adds ${gain}% to the dried weight. By what percent did the weight change from the start to the end?`;
      const wrongs = [[gain - loss, "mn-pct-net"], [dec((w2 - w0) / w2 * 100), "mn-pct-base"], [dec(w2 / w0 * 100), "mn-exp-factor-as-rate"]];
      const pctTxt = (v) => (v < 0 ? "a decrease of " + fmt(-v) + "%" : "an increase of " + fmt(v) + "%");
      return either(wantTyped && net > 0, { d: "hard", topic: "percentages", hint: "mn-pct2", stem, key: pctTxt(net), answer: net, wrongs: wrongs.filter(w => w[0] !== net && isInt(w[0] * 10) && Math.abs(w[0]) < 100).map(w => [pctTxt(w[0]), w[1]]),
        ex: ex(`Multiply the factors for the two changes and compare the result with 1.`, `${dec(1 - loss / 100)} × ${dec(1 + gain / 100)} = ${dec(w2 / w0)}, so the weight went from ${w0} to ${fmt(w2)} grams: ${pctTxt(net)}.`,
          `${w0} → ${fmt(w1)} → ${fmt(w2)}.`, `The ${gain}% gain is on the smaller, dried weight, so it doesn't cancel ${gain} points of the ${loss}% loss.`) });
    },
  });

  // ── cond-prob: "given that" and expected counts ──────────────────────────
  // Bp/Bs: plural and singular "in group B"; Ap/As/An: plural, singular and negated "has trait A"; Ag: the A group as a noun.
  const CP = [
    { id: "club", pop: "students surveyed at a high school", who: "students", Bp: "are in the robotics club", Bs: "is in the robotics club", Ap: "are juniors", As: "is a junior", An: "is not a junior", Ag: "juniors", N: [200, 600, 20] },
    { id: "library", pop: "adults surveyed in a town", who: "adults", Bp: "have a library card", Bs: "has a library card", Ap: "are under 30 years old", As: "is under 30 years old", An: "is 30 or older", Ag: "adults under 30", N: [300, 900, 30] },
    { id: "driving", pop: "people who took a driving test", who: "people", Bp: "used a practice app", Bs: "used the practice app", Ap: "passed the test", As: "passed the test", An: "did not pass the test", Ag: "people who passed", N: [150, 500, 10] },
    { id: "fert", pop: "tomato plants in a trial", who: "plants", Bp: "were given a new fertilizer", Bs: "was given the new fertilizer", Ap: "flowered by June", As: "flowered by June", An: "did not flower by June", Ag: "plants that flowered by June", N: [120, 400, 10] },
    { id: "commute", pop: "commuters surveyed in a city", who: "commuters", Bp: "are under 40 years old", Bs: "is under 40 years old", Ap: "bike to work", As: "bikes to work", An: "does not bike to work", Ag: "commuters who bike", N: [400, 1200, 40] },
    { id: "lunch", pop: "students in a cafeteria survey", who: "students", Bp: "are ninth graders", Bs: "is a ninth grader", Ap: "chose the salad bar", As: "chose the salad bar", An: "did not choose the salad bar", Ag: "students who chose the salad bar", N: [200, 500, 20] },
    { id: "museum", pop: "visitors who answered an exit survey", who: "visitors", Bp: "visited the space exhibit", Bs: "visited the space exhibit", Ap: "rated the museum excellent", As: "rated the museum excellent", An: "did not rate the museum excellent", Ag: "visitors who rated it excellent", N: [250, 800, 25] },
    { id: "team", pop: "players in a youth soccer league", who: "players", Bp: "are left-footed", Bs: "is left-footed", Ap: "play defense", As: "plays defense", An: "does not play defense", Ag: "defenders", N: [150, 450, 15] },
    { id: "volunteer", pop: "volunteers at a food bank", who: "volunteers", Bp: "are students", Bs: "is a student", Ap: "worked more than 10 hours", As: "worked more than 10 hours", An: "did not work more than 10 hours", Ag: "volunteers who worked more than 10 hours", N: [100, 400, 10] },
  ];
  add({
    name: "cond-prob", seed: 20261183, topic: "probability", domain: "Problem-Solving and Data Analysis", targets: { medium: 50, hard: 70 }, typedShare: 0.35,
    gen(d, wantTyped) {
      const H = "mn-cond-prob";
      const c = choose(CP);
      const N = rstep(...c.N);
      const nB = Math.round(N * U.ri(25, 60) / 100 / 5) * 5, nAB = Math.round(nB * U.ri(20, 80) / 100), nAnB = Math.round((N - nB) * U.ri(15, 70) / 100);
      if (nB <= 0 || nAB <= 0 || nAnB <= 0 || nB >= N || nAB >= nB) return null;
      const nA = nAB + nAnB;
      const intro = `Of ${fmt(N)} ${c.pop}, ${fmt(nB)} ${c.Bp}. Of those ${fmt(nB)}, ${fmt(nAB)} ${c.Ap}. Of the other ${fmt(N - nB)}, ${fmt(nAnB)} ${c.Ap}.`;
      const P = (n, dd) => fr(n, dd);
      const kind = d === "medium" ? choose(["givenB", "givenNot"]) : choose(["givenA", "expected", "givenA"]);
      if (kind === "givenB" || kind === "givenNot") {
        const notA = kind === "givenNot";
        const keyN = notA ? nB - nAB : nAB;
        const stem = `${intro} If one of these ${c.who} is chosen at random, what is the probability that the one chosen ${notA ? c.An : c.As}, given that it ${c.Bs}?`.replace("that it is", "that the one chosen is").replace(/given that it (\w)/, "given that the one chosen $1");
        const key = P(keyN, nB);
        const wrongs = [[P(keyN, N), "mn-cp-whole"], [notA ? P(nB - nAB, N - nA) : P(nAB, nA), "mn-cp-reverse"], [P(nB, N), "mn-cp-group-share"], [P(notA ? nAB : nB - nAB, nB), "mn-cp-complement"]];
        const ok = wrongs.filter(w => w[0] !== key).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i);
        return either(wantTyped, { d, topic: "probability", hint: H, ctx: c.id, stem, key, answer: [keyN, nB], wrongs: ok,
          ex: ex(`"Given that" restricts the choice to one group: divide by that group's size, not by everyone.`, `${fmt(nB)} ${c.Bp}; of them, ${fmt(keyN)} ${notA ? "do not fit the description" : c.Ap}. The probability is ${fmt(keyN)}/${fmt(nB)}${key === keyN + "/" + nB ? "" : " = " + key}.`,
            `the denominator is ${fmt(nB)}, the size of the group named after "given that".`, `Dividing by all ${fmt(N)} answers a different question: the chance of being in both groups.`) });
      }
      if (kind === "givenA") {
        const key = P(nAB, nA);
        const stem = `${intro} If one of the ${c.Ag} is chosen at random, what is the probability that the one chosen ${c.Bs}?`;
        const wrongs = [[P(nAB, nB), "mn-cp-reverse"], [P(nAB, N), "mn-cp-whole"], [P(nA, N), "mn-cp-group-share"], [P(nAnB, nA), "mn-cp-complement"]];
        const ok = wrongs.filter(w => w[0] !== key).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i);
        return either(wantTyped, { d: "hard", topic: "probability", hint: H, ctx: c.id + "-a", stem, key, answer: [nAB, nA], wrongs: ok,
          ex: ex(`The choice is made from the ${c.Ag}, so first count that whole group from both parts of the data, then see how many of them ${c.Bp.replace(/^are /, "are ")}.`,
            `There are ${fmt(nAB)} + ${fmt(nAnB)} = ${fmt(nA)} ${c.Ag}, and ${fmt(nAB)} of them ${c.Bp}. The probability is ${fmt(nAB)}/${fmt(nA)}${key === nAB + "/" + nA ? "" : " = " + key}.`,
            `the denominator is ${fmt(nA)}, the size of the group the choice is made from.`,
            `${fmt(nAB)}/${fmt(nB)} reverses the condition: it is the probability for a member of the other group.`) });
      }
      const M = choose([500, 1000, 1200, 1500, 2000, 3000]);
      const exp = dec(M * nAB / N);
      if (!isInt(exp * 10)) return null;
      const stem = `${intro} Suppose a group of ${fmt(M)} ${c.who} has the same proportions. How many of them would be expected to be in both categories: they ${c.Bp.replace(/^(are|have|were|used|visited) /, "$1 ")} and they ${c.Ap}?`;
      const wrongs = [[dec(M * nAB / nB), "mn-cp-cond-not-joint"], [dec(M * nB / N), "mn-cp-group-share-count"], [dec(M * nA / N), "mn-cp-group-share-count"], [nAB, "mn-cp-sample-count"]];
      const ok = wrongs.filter(w => w[0] !== exp && isInt(w[0] * 10)).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d: "hard", topic: "probability", hint: H, ctx: c.id + "-e", stem, key: fmt(exp), answer: exp, wrongs: ok,
        ex: ex(`Find the share of the whole group that is in both categories, then apply it to the new group.`, `${fmt(nAB)} of ${fmt(N)} are in both, a share of ${fr(nAB, N)}; ${fmt(M)} × ${fr(nAB, N)} = ${fmt(exp)}.`,
          `${fmt(exp)} ÷ ${fmt(M)} = ${fmt(nAB)} ÷ ${fmt(N)}.`, `Using ${fmt(nAB)}/${fmt(nB)}, the share within one group, gives the expected count only among those already known to be in that group.`) });
    },
  });

  // ── prob-context: probability rewrites ───────────────────────────────────
  const PC = [
    { id: "raffle", what: "raffle tickets", kinds: ["sold by ninth graders", "sold by tenth graders", "sold by eleventh graders"], one: "ticket" },
    { id: "playlist", what: "songs on a playlist", kinds: ["jazz songs", "folk songs", "pop songs"], one: "song" },
    { id: "seeds", what: "seeds in a packet", kinds: ["red pepper seeds", "green pepper seeds", "yellow pepper seeds"], one: "seed" },
    { id: "parking", what: "parking spaces in a lot", kinds: ["compact spaces", "standard spaces", "van spaces"], one: "space" },
    { id: "puzzles", what: "puzzles in a game app", kinds: ["word puzzles", "number puzzles", "logic puzzles"], one: "puzzle" },
    { id: "marbles", what: "beads in a craft kit", kinds: ["glass beads", "wooden beads", "clay beads"], one: "bead" },
    { id: "books", what: "books on a cart", kinds: ["mysteries", "biographies", "science books"], one: "book" },
    { id: "shirts", what: "shirts in a box", kinds: ["small shirts", "medium shirts", "large shirts"], one: "shirt" },
  ];
  add({
    name: "prob-context", seed: 20261184, topic: "probability", domain: "Problem-Solving and Data Analysis", targets: { medium: 50, hard: 50 }, typedShare: 0.35,
    gen(d, wantTyped) {
      const H = "mn-prob2";
      const c = choose(PC);
      const n = [U.ri(3, 15), U.ri(3, 15), U.ri(3, 15)], T = n[0] + n[1] + n[2];
      const list = `${n[0]} ${c.kinds[0]}, ${n[1]} ${c.kinds[1]} and ${n[2]} ${c.kinds[2]}`;
      const intro = `A collection of ${c.what} has ${list}.`;
      const kind = d === "medium" ? choose(["not", "or"]) : choose(["noreplace", "add", "add"]);
      if (kind === "not" || kind === "or") {
        const i = U.ri(0, 2), j = (i + 1) % 3;
        const keyN = kind === "not" ? T - n[i] : n[i] + n[j];
        const stem = kind === "not" ? `${intro} If one ${c.one} is chosen at random, what is the probability that it is not one of the ${c.kinds[i].replace(/^sold by .*$/, "tickets " + c.kinds[i])}?` : `${intro} If one ${c.one} is chosen at random, what is the probability that it is one of the ${c.kinds[i]} or one of the ${c.kinds[j]}?`;
        const key = fr(keyN, T);
        const wrongs = kind === "not" ? [[fr(n[i], T), "mn-prob2-complement"], [fr(T - n[i], n[i]), "mn-prob2-odds"], [fr(n[(i + 1) % 3], T), "mn-prob2-one-other"]] : [[fr(n[i] * n[j], T * T), "mn-prob2-multiply"], [fr(n[i], T), "mn-prob2-one-other"], [fr(n[i] + n[j], T - n[i] - n[j]), "mn-prob2-odds"]];
        const ok = wrongs.filter(w => w[0] !== key).filter((w, k, arr) => arr.findIndex(z => z[0] === w[0]) === k);
        return either(wantTyped, { d, topic: "probability", hint: H, ctx: c.id, stem, key, answer: [keyN, T], wrongs: ok,
          ex: ex(`Probability = favorable outcomes ÷ all equally likely outcomes; count the favorable ones directly or use 1 − P(the rest).`, `There are ${T} in all and ${keyN} favorable, so the probability is ${keyN}/${T} = ${key}.`,
            kind === "not" ? `1 − ${fr(n[i], T)} = ${key}.` : `${fr(n[i], T)} + ${fr(n[j], T)} = ${key}; the two kinds can't overlap.`,
            kind === "not" ? `Dividing the favorable count by the unfavorable count gives odds, not a probability.` : `For "or" with kinds that can't happen together, add the probabilities; multiplying gives the chance of two picks both happening.`) });
      }
      if (kind === "noreplace") {
        const i = U.ri(0, 2);
        const num = n[i] * (n[i] - 1), den = T * (T - 1);
        const stem = `${intro} Two ${c.one}s are chosen at random, one after the other, without replacement. What is the probability that both are ${c.kinds[i]}?`.replace("both are sold by", "both were sold by");
        const key = fr(num, den);
        const wrongs = [[fr(n[i] * n[i], T * T), "mn-prob2-replace"], [fr(2 * n[i], T), "mn-prob2-add-picks"], [fr(n[i] - 1, T - 1), "mn-prob2-second-only"]];
        return either(wantTyped, { d: "hard", topic: "probability", hint: H, ctx: c.id + "-nr", stem, key, answer: [num, den], wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`Multiply the probability for the first pick by the probability for the second pick, given the first.`, `${n[i]}/${T} × ${n[i] - 1}/${T - 1} = ${num}/${den} = ${key}.`,
            `the second pick has one fewer ${c.one} in total and one fewer of that kind.`, `Using ${n[i]}/${T} twice treats the picks as if the first ${c.one} were put back.`) });
      }
      // add: how many more of kind i to make the probability p?
      const i = U.ri(0, 2), pN = choose([1, 1, 2, 3]), pD = choose([2, 3, 4, 5]);
      if (pN >= pD) return null;
      // (n_i + x)/(T + x) = pN/pD -> x = (pN·T − pD·n_i)/(pD − pN)
      const x = (pN * T - pD * n[i]) / (pD - pN);
      if (!isInt(x) || x <= 0 || x > 60) return null;
      const stem = `${intro} How many more ${c.kinds[i]} must be added so that the probability of choosing one of the ${c.kinds[i]} at random is ${fr(pN, pD)}?`.replace(/more sold by (\w+) graders/, "more tickets sold by $1 graders").replace(/of the sold by/, "of the tickets sold by");
      const wrongs = [[pN * T / pD - n[i], "mn-prob2-fixed-total"], [Math.round(pN * T / pD), "mn-prob2-target-count"], [(pN * T - pD * n[i]) / pD, "mn-prob2-forget-denominator"]];
      const ok = wrongs.filter(w => w[0] !== x && isInt(w[0]) && w[0] > 0).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d: "hard", topic: "probability", hint: H, ctx: c.id + "-add", stem, key: fmt(x), answer: x, wrongs: ok,
        ex: ex(`Adding x of that kind raises both the favorable count and the total by x; set the new ratio equal to ${fr(pN, pD)} and solve.`,
          `(${n[i]} + x)/(${T} + x) = ${fr(pN, pD)} gives ${pD}(${n[i]} + x) = ${U.tm(pN, T + " + x")}, so ${pD - pN === 1 ? "x = " + x : co(pD - pN) + "x = " + (pN * T - pD * n[i]) + " and x = " + x}.`,
          `(${n[i]} + ${x})/(${T} + ${x}) = ${n[i] + x}/${T + x} = ${fr(pN, pD)}.`,
          `The total grows too; finding x from ${fr(pN, pD)} of the old total ${T} forgets that.`) });
    },
  });

  // ── scat-model: residuals from a stated model; linear vs exponential ─────
  const SC = [
    { id: "study", x: "Study time (hours)", y: "Test score", xs: [1, 10], m: [3, 6], b: [40, 60] },
    { id: "icecream", x: "Temperature (°C)", y: "Cones sold", xs: [15, 35], m: [4, 9], b: [-40, 10] },
    { id: "car", x: "Age of car (years)", y: "Value (thousands of dollars)", xs: [1, 10], m: [-3, -1], b: [25, 40] },
    { id: "boil", x: "Altitude (hundreds of meters)", y: "Boiling point (°F)", xs: [0, 30], m: [-1, -1], b: [210, 212] },
    { id: "delivery", x: "Distance (kilometers)", y: "Delivery time (minutes)", xs: [2, 20], m: [2, 4], b: [5, 15] },
    { id: "tree", x: "Trunk diameter (centimeters)", y: "Height (meters)", xs: [10, 40], m: [0.5, 0.5], b: [2, 6] },
    { id: "typing", x: "Practice time (hours)", y: "Typing speed (words per minute)", xs: [0, 20], m: [2, 3], b: [20, 35] },
    { id: "crop", x: "Rainfall (centimeters)", y: "Yield (bushels per acre)", xs: [20, 60], m: [1, 2], b: [10, 40] },
  ];
  const niceStep = (lo, hi) => { const r = hi - lo; for (const s of [1, 2, 5, 10, 20, 25, 50, 100]) if (r / s <= 10) return s; return 200; };
  add({
    name: "scat-model", seed: 20261185, topic: "scatterplots", domain: "Problem-Solving and Data Analysis", targets: { medium: 40, hard: 40 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const H = "mn-scat-model";
      if (d === "medium") {
        const c = choose(SC);
        const m = rstep(c.m[0], c.m[1], c.m[1] - c.m[0] >= 1 ? 1 : 0.5), b = rstep(c.b[0], c.b[1], 1);
        if (b === 0) return null;
        const n = U.ri(8, 11);
        const pts = []; const used = new Set();
        for (let i = 0; i < n * 3 && pts.length < n; i++) { const x = U.ri(c.xs[0], c.xs[1]); if (used.has(x)) continue; used.add(x); pts.push([x, Math.round(m * x + b + U.ri(-4, 4))]); }
        if (pts.length < 8 || pts.some(p => p[1] <= 0)) return null;
        const P = pts[U.ri(0, pts.length - 1)];
        const pred = dec(m * P[0] + b), res = dec(P[1] - pred);
        if (res === 0) return null;
        const ys = pts.map(p => p[1]).concat([pred]);
        const ylo = Math.floor(Math.min(...ys) / 5) * 5 - 5, yhi = Math.ceil(Math.max(...ys) / 5) * 5 + 5;
        const ystep = niceStep(ylo, yhi), y0 = Math.floor(ylo / ystep) * ystep, y1 = Math.ceil(yhi / ystep) * ystep;
        const xstep = niceStep(c.xs[0], c.xs[1]), x0 = Math.floor(c.xs[0] / xstep) * xstep, x1 = Math.ceil(c.xs[1] / xstep) * xstep;
        const fig = { type: "scatter", title: "", xLabel: c.x, yLabel: c.y, x: [x0, x1, xstep], y: [y0, y1, ystep], pts, mark: [P[0], P[1], "P"] };
        const eq = `y = ${terms([[m, "x"], [b, ""]])}`;
        const stem = `The scatterplot shows ${n} data points. A model for the data is ${eq}, where x is the ${c.x.replace(/ \(.*\)$/, "").toLowerCase()} and y is the ${c.y.replace(/ \(.*\)$/, "").toLowerCase()}. What is the residual for point P (the actual y-value minus the value the model predicts)?`;
        const wrongs = [[-res, "mn-scat-resid-sign"], [pred, "resid-pred"], [P[1], "resid-actual"], [dec(P[1] - b), "mn-scat-resid-no-slope"]];
        const ok = wrongs.filter(w => w[0] !== res).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: "scatterplots", hint: H, ctx: c.id, fig, stem, key: fmt(res), answer: res, wrongs: ok,
          ex: ex(`Residual = actual value − predicted value: read P from the plot and substitute its x-value into the model.`, `P is (${fmt(P[0])}, ${fmt(P[1])}). The model predicts ${U.tm(m, fmt(P[0]))} ${sg(b)} = ${fmt(pred)}, so the residual is ${fmt(P[1])} − ${pn(pred)} = ${fmt(res)}.`,
            `P is ${res > 0 ? "above" : "below"} the model's line, so the residual is ${res > 0 ? "positive" : "negative"}.`, `Predicted minus actual gives the opposite sign.`) });
      }
      // hard: which equation best models the data (exponential or linear)?
      const expo = ri(0, 1) === 1;
      const a = U.ri(2, 6) * 5, r = choose([1.2, 1.25, 1.5, 0.8, 0.75]), mm = U.ri(3, 9);
      const xs = [0, 1, 2, 3, 4, 5, 6, 7];
      const f = (x) => (expo ? a * Math.pow(r, x) : a + (r > 1 ? 1 : -1) * mm * x);
      const pts = xs.map(x => [x, dec(Math.round(f(x) * (1 + U.ri(-4, 4) / 100) * 10) / 10)]);
      if (pts.some(p => p[1] <= 0)) return null;
      const ys = pts.map(p => p[1]);
      const ystep = niceStep(0, Math.max(...ys) * 1.1), y1 = Math.ceil(Math.max(...ys) * 1.1 / ystep) * ystep;
      const fig = { type: "scatter", title: "", xLabel: "x", yLabel: "y", x: [0, 8, 1], y: [0, y1, ystep], pts };
      const E = (aa, rr) => `y = ${fmt(aa)}(${fmt(rr)})^x`, L = (aa, s0) => `y = ${terms([[s0, "x"], [aa, ""]])}`;
      const slope = dec((f(7) - f(0)) / 7);
      const key = expo ? E(a, r) : L(a, (r > 1 ? 1 : -1) * mm);
      const wrongs = expo ? [[L(a, Math.round(slope * 10) / 10), "mn-scat-linear-for-curve"], [E(a, dec(1 / r) === r ? 1.1 : dec(Math.round(1 / r * 100) / 100)), "mn-scat-direction"], [E(Math.round(f(7)), r), "mn-scat-start-value"]]
        : [[E(a, r > 1 ? 1.3 : 0.7), "mn-scat-curve-for-linear"], [L(a, -(r > 1 ? 1 : -1) * mm), "mn-scat-direction"], [L(Math.round(f(7)), (r > 1 ? 1 : -1) * mm), "mn-scat-start-value"]];
      const sse = (eqs) => { const rhs = eqs.split(" = ")[1].replace(/−/g, "-"); const g = (x) => { const me = /^([\d.]+)\(([\d.]+)\)\^x$/.exec(rhs); if (me) return +me[1] * Math.pow(+me[2], x); const ml = /^(-?[\d.]*)x ([+-]) ([\d.]+)$/.exec(rhs.replace(/\s+/g, " ")); if (ml) return (ml[1] === "" ? 1 : ml[1] === "-" ? -1 : +ml[1]) * x + (ml[2] === "-" ? -1 : 1) * ml[3]; return NaN; }; return pts.reduce((s, p) => s + (p[1] - g(p[0])) ** 2, 0); };
      const kS = sse(key);
      if (!Number.isFinite(kS) || wrongs.some(w => !(sse(w[0]) > kS * 1.2))) return null;
      return mc({ d: "hard", topic: "scatterplots", hint: H, fig, stem: `The scatterplot shows ${pts.length} data points. Which equation best models the data?`, key, wrongs,
        ex: ex(`Decide first whether the points change by equal amounts (linear) or by equal factors (exponential), then match the starting value and the rate.`,
          expo ? `The y-values are multiplied by about ${fmt(r)} for each increase of 1 in x, starting near ${a}, so ${key} fits best.` : `The y-values change by about ${fmt((r > 1 ? 1 : -1) * mm)} for each increase of 1 in x, starting near ${a}, so ${key} fits best.`,
          `at x = 0 the model gives ${a}, and at x = 4 it gives ${fmt(dec(Math.round(f(4) * 10) / 10))}, close to the plotted points.`,
          expo ? `A straight line can join the first and last points but misses the curve in between.` : `An exponential model curves away from points that lie close to a straight line.`) });
    },
  });

  // ── typed-*: typed-answer supplements for medium/hard cells ──────────────
  // Each draws from an earlier family's templates with a typed answer only,
  // on its own seed, so the earlier families' items don't change.
  const T = [
    ["circle-eq", 20261190, { medium: 12, hard: 14 }], ["radians", 20261191, { medium: 10, hard: 10 }], ["trig-ratios", 20261192, { medium: 10, hard: 10 }],
    ["volume", 20261193, { medium: 0, hard: 12 }], ["similar-fig", 20261194, { medium: 0, hard: 10 }], ["moe", 20261195, { medium: 10, hard: 0 }],
    ["spread", 20261196, { medium: 8, hard: 14 }], ["box-dot", 20261197, { medium: 10, hard: 0 }], ["ratio-context", 20261198, { medium: 0, hard: 10 }],
    ["fn-notation", 20261199, { medium: 16, hard: 0 }], ["poly-zeros", 20261200, { medium: 0, hard: 8 }], ["quad-model", 20261201, { medium: 14, hard: 0 }],
    ["equiv-rational", 20261202, { medium: 0, hard: 10 }], ["lin-model", 20261203, { medium: 10, hard: 0 }], ["sys-param", 20261204, { medium: 10, hard: 0 }],
  ];
  for (const [base, seed, targets] of T) {
    const f0 = earlier.find(f => f.name === base);
    if (!f0) throw new Error("math-new batch3: no family " + base);
    add({ name: "typed-" + base, seed, topic: f0.topic, topics: f0.topics, domain: f0.domain, targets, typedShare: 1,
      gen(d) { const q = f0.gen(d, true); return q && q._spr && q._difficulty === d ? q : null; } });
  }

  return { fams };
};
