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
  // Per context: rate ranges [lo, hi, step] for A and B, the range of the meeting level, and phrases.
  const MEET = [
    { id: "tanks", ra: [10, 40, 5], rb: [10, 40, 5], V: [200, 600, 20], sa: -1, sb: 1, u: "minutes", txt: (a, ra, b, rb) => `Tank A holds ${fmt(a)} liters of water and is being drained at ${ra} liters per minute. At the same moment, Tank B holds ${fmt(b)} liters and is being filled at ${rb} liters per minute.`, A: "Tank A", B: "Tank B", ahead: "hold more water than", eq: "hold the same amount of water", val: "How many liters will each tank hold at that moment?" },
    { id: "savers", ra: [10, 40, 5], rb: [15, 60, 5], V: [300, 1200, 50], sa: 1, sb: 1, u: "weeks", txt: (a, ra, b, rb) => `Ana has $${fmt(a)} saved and adds $${ra} each week. Bo has $${fmt(b)} saved and adds $${rb} each week.`, A: "Ana", B: "Bo", ahead: "have saved more than", eq: "have saved the same amount", val: "How much money, in dollars, will each of them have at that time?" },
    { id: "candles", ra: [0.5, 2, 0.5], rb: [1, 3, 0.5], V: [4, 14, 1], sa: -1, sb: -1, u: "hours", txt: (a, ra, b, rb) => `Two candles are lit at the same time. The first is ${fmt(a)} centimeters tall and burns ${fmt(ra)} centimeters per hour. The second is ${fmt(b)} centimeters tall and burns ${fmt(rb)} centimeters per hour.`, A: "the first candle", B: "the second candle", ahead: "be taller than", eq: "be the same height", val: "How tall, in centimeters, will each candle be at that time?" },
    { id: "hikers", ra: [10, 30, 5], rb: [5, 20, 5], V: [800, 1800, 50], sa: -1, sb: 1, u: "minutes", txt: (a, ra, b, rb) => `One hiker starts at an elevation of ${fmt(a)} meters and descends ${ra} meters per minute. Another starts at ${fmt(b)} meters and climbs ${rb} meters per minute.`, A: "the first hiker", B: "the second hiker", ahead: "be higher than", eq: "be at the same elevation", val: "At what elevation, in meters, will they both be at that time?" },
    { id: "plans", ra: [25, 45, 5], rb: [35, 65, 5], V: [300, 900, 25], sa: 1, sb: 1, u: "months", txt: (a, ra, b, rb) => `Gym A charges a joining fee of $${fmt(a)} and $${ra} per month. Gym B charges a joining fee of $${fmt(b)} and $${rb} per month.`, A: "Gym A", B: "Gym B", ahead: "have cost more in total than", eq: "have cost the same in total", val: "What will that equal total be, in dollars?" },
    { id: "plants", ra: [0.5, 1.5, 0.5], rb: [1.5, 3, 0.5], V: [30, 80, 2], sa: 1, sb: 1, u: "days", txt: (a, ra, b, rb) => `A bean plant is ${fmt(a)} centimeters tall and grows ${fmt(ra)} centimeters per day. A sunflower is ${fmt(b)} centimeters tall and grows ${fmt(rb)} centimeters per day.`, A: "the bean plant", B: "the sunflower", ahead: "be taller than", eq: "be the same height", val: "How tall, in centimeters, will each plant be at that time?" },
    { id: "batteries", ra: [5, 15, 1], rb: [5, 15, 1], V: [10, 60, 1], sa: -1, sb: -1, u: "hours", txt: (a, ra, b, rb) => `A laptop's battery is at ${a}% and drops ${ra} percentage points per hour. A tablet's battery is at ${b}% and drops ${rb} percentage points per hour.`, A: "the laptop", B: "the tablet", ahead: "have more charge than", eq: "show the same charge", val: "What will that charge be, in percent?" },
    { id: "readers", ra: [20, 50, 5], rb: [20, 50, 5], V: [20, 200, 10], sa: -1, sb: -1, u: "days", txt: (a, ra, b, rb) => `Kofi has ${fmt(a)} pages left in his book and reads ${ra} pages a day. Lin has ${fmt(b)} pages left in hers and reads ${rb} pages a day.`, A: "Kofi", B: "Lin", ahead: "have more pages left than", eq: "have the same number of pages left", val: "How many pages will each of them have left at that time?" },
  ];
  add({
    name: "lin-meet", seed: 20261180, topic: "systems", domain: "Algebra", targets: { medium: 60, hard: 90 }, typedShare: 0.45,
    gen(d, wantTyped) {
      const H = "mn-lin-meet";
      const c = choose(MEET);
      const ra = dec(rstep(...c.ra)), rb = dec(rstep(...c.rb));
      if (c.sa === c.sb && ra === rb) return null;
      const closing = dec(Math.abs(c.sa * ra - c.sb * rb));
      // Medium: a whole-number meeting time; ask the time or the common level.
      // Hard: the crossing time is not a whole number; ask the least whole number of units after which
      // one quantity is beyond the other (set up an inequality, solve, then round the right way).
      const hard = d === "hard";
      const t = hard ? dec(U.ri(5, 16) + choose([0.25, 0.4, 0.5, 0.6, 0.75])) : U.ri(3, 14);
      const V = dec(rstep(...c.V));
      const a = dec(V - c.sa * ra * t), b = dec(V - c.sb * rb * t);
      if (a <= 0 || b <= 0 || a === b || !isInt(a * 100) || !isInt(b * 100)) return null;
      if (c.id === "batteries" && (a > 100 || b > 100 || !isInt(a) || !isInt(b))) return null;
      if (c.id === "candles" && (a > 35 || b > 35)) return null;
      if (c.id !== "candles" && c.id !== "plants" && (!isInt(a) || !isInt(b))) return null;
      const A = (x) => dec(a + c.sa * ra * x), B = (x) => dec(b + c.sb * rb * x);
      const rel = c.sa === c.sb ? `${fmt(Math.max(ra, rb))} − ${fmt(Math.min(ra, rb))}` : `${fmt(ra)} + ${fmt(rb)}`;
      const gap = dec(Math.abs(a - b));
      const unit1 = c.u.replace(/s$/, "");
      if (hard) {
        const aAhead = A(t + 1) > B(t + 1);
        const first = aAhead ? c.A : c.B, second = aAhead ? c.B : c.A;
        const key = Math.floor(t) + 1;
        const stem = `${c.txt(a, ra, b, rb)} What is the least whole number of ${c.u} after which ${first} will ${c.ahead} ${second}?`;
        const exs = ex(`Write each quantity as start ± rate × time, find when the two are equal, then take the first whole number after that time.`,
          `The gap of ${fmt(gap)} closes at ${rel} = ${fmt(closing)} per ${unit1}, so the two are equal at t = ${fmt(gap)} ÷ ${fmt(closing)} = ${fmt(t)}. After that, ${first} is ahead, so the least whole number is ${key}.`,
          `after ${key - 1} ${c.u}: ${fmt(A(key - 1))} and ${fmt(B(key - 1))}; after ${key}: ${fmt(A(key))} and ${fmt(B(key))}.`,
          `Rounding ${fmt(t)} down gives a time before the two are equal; combining the rates the wrong way gives the wrong crossing time.`);
        const wrongT = c.sa === c.sb ? gap / (ra + rb) : gap / Math.abs(ra - rb || 1);
        const wrongs = [[Math.floor(t), "mn-meet-round-down"], [Math.floor(wrongT) + 1, "mn-meet-rate-combo"], [Math.floor(gap / Math.max(ra, rb)) + 1, "mn-meet-one-rate"], [Math.floor(gap / Math.min(ra, rb)) + 1, "mn-meet-one-rate"]];
        const ok = wrongs.filter(w => w[0] > 0 && w[0] !== key).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d: "hard", topic: "systems", hint: H, ctx: c.id, stem, key: fmt(key), answer: key, wrongs: ok, ex: exs });
      }
      const askV = ri(0, 2) === 0;
      const key = askV ? V : t;
      const exs = ex(`Write each quantity as start ± rate × time, set the two equal, and solve; then substitute if the value is asked for.`,
        `The gap of ${fmt(gap)} closes at ${rel} = ${fmt(closing)} per ${unit1}, so t = ${t}${askV ? `, and each is then ${fmt(V)}` : ""}.`,
        `after ${t} ${c.u}: ${fmt(A(t))} and ${fmt(B(t))}.`,
        c.sa === c.sb ? `When both change in the same direction, the gap closes at the difference of the rates, not their sum.` : `When one goes up and the other goes down, the gap closes at the sum of the rates, not their difference.`);
      const wrongT = c.sa === c.sb ? gap / (ra + rb) : gap / Math.abs(ra - rb || 1);
      const wrongs = askV ? [[t, "mn-meet-time-not-value"], [dec(a + c.sa * ra * wrongT), "mn-meet-rate-combo"], [gap, "mn-meet-gap"], [dec((a + b) / 2), "mn-meet-average"], [Math.max(a, b), "mn-meet-start-value"]]
        : [[dec(wrongT), "mn-meet-rate-combo"], [gap, "mn-meet-gap"], [V, "mn-meet-value-not-time"], [dec(gap / Math.max(ra, rb)), "mn-meet-one-rate"], [dec(gap / Math.min(ra, rb)), "mn-meet-one-rate"]];
      const ok = wrongs.filter(w => w[0] > 0 && w[0] !== key && isInt(w[0] * 100)).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d: "medium", topic: "systems", hint: H, ctx: c.id + (askV ? "-v" : ""), stem: `${c.txt(a, ra, b, rb)} ${askV ? `At some time they will ${c.eq}. ${c.val}` : `After how many ${c.u} will they ${c.eq}?`}`, key: fmt(key), answer: key, wrongs: ok, ex: exs });
    },
  });

  // ── rates-hard: more multi-step rate contexts ────────────────────────────
  const RH = [
    { id: "syrup", txt: (r) => `A sap evaporator turns 40 liters of maple sap into 1 liter of syrup. A farm collects ${r} liters of sap per hour. How many hours of collecting does it take to make 18 liters of syrup?`, f: (r) => 720 / r, r: [12, 90, 6], w: (r) => [[18 / r, "mn-rate-skip-ratio"], [720 * r, "mn-rate-invert"], [40 / r, "mn-rate-one-unit"]] },
    { id: "density", txt: (r) => `A metal has a density of ${r} grams per cubic centimeter and costs $0.05 per gram. What is the cost, in dollars, of a solid block of the metal measuring 2 cm by 5 cm by 10 cm?`, f: (r) => 100 * r * 0.05, r: [2, 11, 1], w: (r) => [[100 * 0.05, "mn-rate-skip-density"], [100 * r, "mn-rate-grams-not-cost"], [100 / r * 0.05, "mn-rate-invert"]] },
    { id: "speed", txt: (r) => `A train travels at ${r} kilometers per hour. How many meters does it travel in 30 seconds?`, f: (r) => r * 1000 / 3600 * 30, r: [36, 144, 36], w: (r) => [[r * 30, "mn-rate-no-convert"], [r * 1000 / 60 * 30, "mn-rate-one-convert"], [r / 3600 * 30, "mn-rate-forgot-km"]] },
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
        const cost = choose([24, 30, 36, 40, 45, 60, 75, 80, 90, 120, 150, 160, 200, 240]), m = choose([20, 25, 30, 40, 50, 60, 75, 80]), s = choose([10, 15, 20, 25, 30, 35, 40]);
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
      const w0 = choose([200, 250, 400, 500, 600, 800, 1000, 1200]), loss = choose([10, 15, 20, 25, 30, 40, 45, 50, 60]), gain = choose([5, 10, 12, 15, 20, 25, 30]);
      const w1 = w0 * (1 - loss / 100), w2 = dec(w1 * (1 + gain / 100));
      const net = dec((w2 - w0) / w0 * 100);
      if (!isInt(net * 10)) return null;
      const stem = `A batch of clay weighs ${fmt(w0)} grams. It loses ${loss}% of its weight as it dries, and then a glaze adds ${gain}% to the dried weight. By what percent did the weight change from the start to the end?`;
      const wrongs = [[gain - loss, "mn-pct-net"], [dec((w2 - w0) / w2 * 100), "mn-pct-base"], [dec(w2 / w0 * 100), "mn-exp-factor-as-rate"]];
      const pctTxt = (v) => (v < 0 ? "a decrease of " + fmt(-v) + "%" : "an increase of " + fmt(v) + "%");
      return either(wantTyped && net > 0, { d: "hard", topic: "percentages", hint: "mn-pct2", stem, key: pctTxt(net), answer: net, wrongs: wrongs.filter(w => w[0] !== net && isInt(w[0] * 10) && Math.abs(w[0]) < 100).map(w => [pctTxt(w[0]), w[1]]),
        ex: ex(`Multiply the factors for the two changes and compare the result with 1.`, `${dec(1 - loss / 100)} × ${dec(1 + gain / 100)} = ${dec(w2 / w0)}, so the weight went from ${fmt(w0)} to ${fmt(w2)} grams: ${pctTxt(net)}.`,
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
      // Round 6: the conditional stated outright (medium) and the one-multiplication expected count (hard)
      // play below their labels; retired.
      const kind = d === "medium" ? "givenNot" : "givenA";
      if (kind === "givenB" || kind === "givenNot") {
        const notA = kind === "givenNot";
        if (2 * nAB === nB) return null; // release fix: "n/2 of n" needs no work
        const keyN = notA ? nB - nAB : nAB;
        const stem = `${intro} If one of these ${c.who} is chosen at random, what is the probability that the one chosen ${notA ? c.An : c.As}, given that it ${c.Bs}?`.replace("that it is", "that the one chosen is").replace(/given that it (\w)/, "given that the one chosen $1");
        const key = P(keyN, nB);
        const wrongs = [[P(keyN, N), "mn-cp-whole"], [notA ? P(nB - nAB, N - nA) : P(nAB, nA), "mn-cp-reverse"], [P(nB, N), "mn-cp-group-share"], [P(notA ? nAB : nB - nAB, nB), "mn-cp-complement"]];
        const ok = wrongs.filter(w => w[0] !== key && U.numOf(w[0]) <= 1).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i);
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
    { id: "raffle", what: "raffle tickets", kinds: ["tickets sold by ninth graders", "tickets sold by tenth graders", "tickets sold by eleventh graders"], one: "ticket", intro: (l) => `A raffle drum holds ${l}.` },
    { id: "playlist", what: "songs on a playlist", kinds: ["jazz songs", "folk songs", "pop songs"], one: "song", intro: (l) => `A playlist has ${l}.` },
    { id: "seeds", what: "seeds in a packet", kinds: ["red pepper seeds", "green pepper seeds", "yellow pepper seeds"], one: "seed", intro: (l) => `A seed packet holds ${l}.` },
    { id: "parking", what: "parking spaces in a lot", kinds: ["compact spaces", "standard spaces", "van spaces"], one: "space", intro: (l) => `A parking lot has ${l}.` },
    { id: "puzzles", what: "puzzles in a game app", kinds: ["word puzzles", "number puzzles", "logic puzzles"], one: "puzzle", intro: (l) => `A game app has ${l}.` },
    { id: "marbles", what: "beads in a craft kit", kinds: ["glass beads", "wooden beads", "clay beads"], one: "bead", intro: (l) => `A craft kit has ${l}.` },
    { id: "books", what: "books on a cart", kinds: ["mysteries", "biographies", "science books"], one: "book", intro: (l) => `A library cart holds ${l}.` },
    { id: "shirts", what: "shirts in a box", kinds: ["small shirts", "medium shirts", "large shirts"], one: "shirt", intro: (l) => `A box holds ${l}.` },
  ];
  add({
    name: "prob-context", seed: 20261184, topic: "probability", domain: "Problem-Solving and Data Analysis", targets: { medium: 50, hard: 50 }, typedShare: 0.35,
    gen(d, wantTyped) {
      const H = "mn-prob2";
      const c = choose(PC);
      const n = [U.ri(3, 15), U.ri(3, 15), U.ri(3, 15)], T = n[0] + n[1] + n[2];
      const list = `${n[0]} ${c.kinds[0]}, ${n[1]} ${c.kinds[1]}, and ${n[2]} ${c.kinds[2]}`;
      const intro = c.intro(list);
      // Round 5 (2026-11-21): a single pick (count ÷ total) is easy and retired. Mediums: the second
      // pick after one is removed, the probability after more are added, or an expected count over
      // repeated picks with replacement.
      const kind = d === "medium" ? choose(["afterOne", "afterAdd", "expected"]) : choose(["noreplace", "add", "add"]);
      if (kind === "afterOne") {
        // One of kind i is drawn and kept out; the probability that the next pick is also kind i.
        const i = U.ri(0, 2);
        if (n[i] < 2) return null;
        const key = fr(n[i] - 1, T - 1);
        const stem = `${intro} One ${c.one} is chosen at random and is one of the ${c.kinds[i]}. It is not put back. If a second ${c.one} is then chosen at random, what is the probability that it is also one of the ${c.kinds[i]}?`;
        const wrongs = [[fr(n[i], T), "mn-prob2-replace"], [fr(n[i] - 1, T), "mn-prob2-total-same"], [fr(n[i], T - 1), "mn-prob2-count-same"], [fr(n[i] * (n[i] - 1), T * (T - 1)), "mn-prob2-both-not-given"], [fr(T - n[i], T - 1), "mn-prob2-not-kind"]];
        const ok = wrongs.filter(w => w[0] !== key && U.numOf(w[0]) <= 1).filter((w, k2, arr) => arr.findIndex(z => z[0] === w[0]) === k2);
        return either(wantTyped, { d, topic: "probability", hint: H, ctx: c.id + "-1", stem, key, answer: [n[i] - 1, T - 1], wrongs: ok,
          ex: ex(`Update both counts for what was removed, then divide: favorable left ÷ total left.`,
            `After one of the ${c.kinds[i]} is removed, ${n[i] - 1} of them remain out of ${T - 1} in all, so the probability is ${n[i] - 1}/${T - 1} = ${key}.`,
            `the favorable count and the total each went down by 1.`,
            `The first pick has already happened, so its probability isn't multiplied in; and keeping ${n[i]}/${T} ignores that one ${c.one} is gone.`) });
      }
      if (kind === "afterAdd") {
        const i = U.ri(0, 2), x = U.ri(2, 9);
        const key = fr(n[i] + x, T + x);
        const stem = `${intro} Then ${x} more ${c.kinds[i]} are added. If one ${c.one} is now chosen at random, what is the probability that it is one of the ${c.kinds[i]}?`.replace(/more sold by (\w+) graders are added/, "more tickets sold by $1 graders are added");
        const wrongs = [[fr(n[i] + x, T), "mn-prob2-fixed-total"], [fr(n[i], T + x), "mn-prob2-count-same"], [fr(n[i], T), "mn-prob2-ignore-added"], [fr(x, T + x), "mn-prob2-added-only"], [fr(T - n[i], T + x), "mn-prob2-not-kind"]];
        const ok = wrongs.filter(w => w[0] !== key && U.numOf(w[0]) <= 1).filter((w, k2, arr) => arr.findIndex(z => z[0] === w[0]) === k2);
        return either(wantTyped, { d, topic: "probability", hint: H, ctx: c.id + "-a", stem, key, answer: [n[i] + x, T + x], wrongs: ok,
          ex: ex(`Adding ${x} of one kind raises both the favorable count and the total by ${x}.`,
            `There are now ${n[i]} + ${x} = ${n[i] + x} ${c.kinds[i]} out of ${T} + ${x} = ${T + x} in all, so the probability is ${key}.`,
            `${n[i] + x}/${T + x} is between ${fr(n[i], T)} and 1, as it should be after adding more of that kind.`,
            `Dividing by the old total ${T} forgets that the added ${c.kinds[i]} are also part of the total.`) });
      }
      if (kind === "expected") {
      // expected (medium): repeated picks with replacement; expected count of kind i.
      const i = U.ri(0, 2), reps = choose([20, 30, 40, 50, 60, 80, 100, 120]);
      const ev = reps * n[i] / T;
      if (!isInt(ev * 10)) return null;
      const stem = `${intro} One ${c.one} is chosen at random, noted, and put back, and this is done ${reps} times. How many times would one of the ${c.kinds[i]} be expected to be chosen?`;
      const wrongs = [[dec(reps / 3), "mn-prob2-equal-kinds"], [n[i], "mn-prob2-count-not-expected"], [dec(reps * (T - n[i]) / T), "mn-prob2-not-kind"], [dec(reps * n[i] / (T - n[i])), "mn-prob2-odds"], [dec(reps * n[i] / 100), "mn-prob2-count-as-percent"]];
      const ok = wrongs.filter(w => w[0] !== ev && w[0] > 0 && isInt(w[0] * 10)).filter((w, k2, arr) => arr.findIndex(z => z[0] === w[0]) === k2).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: "probability", hint: H, ctx: c.id + "-e", stem, key: fmt(ev), answer: ev, wrongs: ok,
        ex: ex(`Expected count = number of trials × probability on each trial; putting the ${c.one} back keeps the probability the same every time.`,
          `The probability on each pick is ${n[i]}/${T} = ${fr(n[i], T)}, so over ${reps} picks the expected count is ${reps} × ${fr(n[i], T)} = ${fmt(ev)}.`,
          `${fmt(ev)} out of ${reps} is the same share as ${n[i]} out of ${T}.`,
          `The three kinds are not equally likely, so ${reps}/3 doesn't apply; and dividing by the other ${T - n[i]} instead of the total ${T} gives odds, not a probability.`) });
      }
      if (kind === "noreplace") {
        const i = U.ri(0, 2);
        const num = n[i] * (n[i] - 1), den = T * (T - 1);
        const stem = `${intro} Two ${c.one}s are chosen at random, one after the other, without replacement. What is the probability that both are ${c.kinds[i]}?`.replace("both are sold by", "both were sold by");
        const key = fr(num, den);
        const wrongs = [[fr(n[i] * n[i], T * T), "mn-prob2-replace"], [fr(2 * n[i], T), "mn-prob2-add-picks"], [fr(n[i] - 1, T - 1), "mn-prob2-second-only"], [fr(n[i] * (n[i] - 1), T * T), "mn-prob2-total-same"], [fr((n[i] - 1) * (n[i] - 2), T * (T - 1)), "mn-prob2-both-fewer"]].filter(w => U.numOf(w[0]) <= 1);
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
    // Round 6: the hard best-model kind is retired (its close rivals made the middle parameter the key).
    serve: false, /* withheld from the 2026-11-21 release (r5 hold); rework pending */ name: "scat-model", seed: 20261185, topic: "scatterplots", domain: "Problem-Solving and Data Analysis", targets: { medium: 40, hard: 0 }, typedShare: 0.3,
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
        // Round 6: the points must show a clear linear trend (|r| >= 0.7), so the stated model is plausible.
        { const n0 = pts.length, mx = pts.reduce((t, p) => t + p[0], 0) / n0, my = pts.reduce((t, p) => t + p[1], 0) / n0;
          const sxy = pts.reduce((t, p) => t + (p[0] - mx) * (p[1] - my), 0), sxx = pts.reduce((t, p) => t + (p[0] - mx) ** 2, 0), syy = pts.reduce((t, p) => t + (p[1] - my) ** 2, 0);
          if (!(Math.abs(sxy / Math.sqrt(sxx * syy)) >= 0.7)) return null; }
        const P = pts[U.ri(0, pts.length - 1)];
        const pred = dec(m * P[0] + b), res = dec(P[1] - pred);
        if (res === 0) return null;
        const ys = pts.map(p => p[1]).concat([pred]);
        const ylo = Math.floor(Math.min(...ys) / 5) * 5 - 5, yhi = Math.ceil(Math.max(...ys) / 5) * 5 + 5;
        const ystep = niceStep(ylo, yhi), y0 = Math.floor(ylo / ystep) * ystep, y1 = Math.ceil(yhi / ystep) * ystep;
        const xstep = niceStep(c.xs[0], c.xs[1]), x0 = Math.floor(c.xs[0] / xstep) * xstep, x1 = Math.ceil(c.xs[1] / xstep) * xstep;
        const fig = { type: "scatter", title: "", xLabel: c.x, yLabel: c.y, x: [x0, x1, xstep], y: [y0, y1, ystep], pts, mark: [P[0], P[1], "P"] };
        const eq = `y = ${terms([[m, "x"], [b, ""]])}`;
        const stem = `The scatterplot shows ${pts.length} data points. A model for the data is ${eq}, where x is the ${c.x.replace(/ \(.*\)$/, "").toLowerCase()} and y is the ${c.y.replace(/ \(.*\)$/, "").toLowerCase()}. What is the residual for point P (the actual y-value minus the value the model predicts)?`;
        const wrongs = [[-res, "mn-scat-resid-sign"], [pred, "resid-pred"], [P[1], "resid-actual"], [dec(P[1] - b), "mn-scat-resid-no-slope"], ].concat(Math.abs(m) >= 2 ? [[dec(res - Math.abs(m)), "mn-scat-resid-next-x"], [dec(res + Math.abs(m)), "mn-scat-resid-next-x"]] : [])
          .concat(ystep !== Math.abs(m) ? [[dec(res - ystep), "mn-scat-resid-misread"], [dec(res + ystep), "mn-scat-resid-misread"]] : []);
        const ok = wrongs.filter(w => w[0] !== res).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        // Tiny residuals with tiny distractors make choice sets that repeat across the bank.
        if (!wantTyped && Math.abs(res) <= 4 && Math.abs(m) < 2) return null;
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
      // Round 5 (2026-11-21): every rival starts at the same value and moves the same way, so the
      // choice turns on the rate (or the shape), checked against points away from x = 0.
      const rFit = dec(Math.round(Math.pow(f(7) / a, 1 / 7) * 100) / 100);
      const wrongs = expo ? [[L(a, Math.round(slope * 10) / 10), "mn-scat-linear-for-curve"], [E(a, dec(r + (r > 1 ? 0.15 : -0.1))), "mn-scat-close-rate"], [E(a, dec(r - (r > 1 ? 0.1 : -0.1))), "mn-scat-close-rate"]]
        : [[E(a, rFit), "mn-scat-curve-for-linear"], [L(a, (r > 1 ? 1 : -1) * (mm + 1)), "mn-scat-close-rate"], [L(a, (r > 1 ? 1 : -1) * Math.max(1, mm - 1)), "mn-scat-close-rate"]];
      if (wrongs.some(w => w[0] === key) || (!expo && Math.abs(rFit - 1) < 0.02)) return null;
      const sse = (eqs) => { const rhs = eqs.split(" = ")[1].replace(/−/g, "-"); const g = (x) => { const me = /^([\d.]+)\(([\d.]+)\)\^x$/.exec(rhs); if (me) return +me[1] * Math.pow(+me[2], x); const ml = /^(-?[\d.]*)x ([+-]) ([\d.]+)$/.exec(rhs.replace(/\s+/g, " ")); if (ml) return (ml[1] === "" ? 1 : ml[1] === "-" ? -1 : +ml[1]) * x + (ml[2] === "-" ? -1 : 1) * ml[3]; return NaN; }; return pts.reduce((s, p) => s + (p[1] - g(p[0])) ** 2, 0); };
      const kS = sse(key);
      if (!Number.isFinite(kS) || wrongs.some(w => !(sse(w[0]) > kS * 1.2))) return null;
      return mc({ d: "hard", topic: "scatterplots", hint: H, fig, stem: `The scatterplot shows ${pts.length} data points. Which equation best models the data?`, key, wrongs,
        ex: ex(`All four models start near the same value, so compare their predictions with the plotted points away from x = 0: decide whether the points change by equal amounts (linear) or by equal factors (exponential), then check the rate.`,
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
    ["spread", 20261196, { medium: 8, hard: 14 }], ["box-dot", 20261197, { medium: 0, hard: 0 }], ["ratio-context", 20261198, { medium: 0, hard: 10 }],
    ["fn-notation", 20261199, { medium: 16, hard: 0 }], ["poly-zeros", 20261200, { medium: 0, hard: 8 }], ["quad-model", 20261201, { medium: 14, hard: 0 }],
    ["equiv-rational", 20261202, { medium: 0, hard: 10 }], ["lin-model", 20261203, { medium: 10, hard: 0 }], ["sys-param", 20261204, { medium: 10, hard: 0 }],
  ];
  for (const [base, seed, targets] of T) {
    const f0 = earlier.find(f => f.name === base);
    if (!f0) throw new Error("math-new batch3: no family " + base);
    add({ name: "typed-" + base, seed, serve: f0.serve, topic: f0.topic, topics: f0.topics, domain: f0.domain, targets, typedShare: 1,
      gen(d) { const q = f0.gen(d, true); return q && q._spr && q._difficulty === d ? q : null; } });
  }

  return { fams };
};
