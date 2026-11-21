/*
 * Algebra families (brief A1-A11). Template author: xp-content-author, 2026-11-20.
 * Original templates written from the skill statements; contexts from the
 * brief's lists S and R plus new ones. Topics: linear-equations, systems,
 * line-graphs (figure items). Domain: Algebra.
 */
"use strict";

module.exports = function (U) {
  const { ri, choose, shuf, fmt, money, fr, co, terms, sg, pn, ex, mc, typed, either, rstep, isInt, dec } = U;
  const LE = "linear-equations", SY = "systems", LG = "line-graphs";
  const fams = [];
  const add = (f) => fams.push(Object.assign({ domain: "Algebra" }, f));

  // ── A1 Build a linear model from two data points ──────────────────────────
  // y = m·x + b from two readings; ask the equation, the fixed part, a third
  // value, the input for a given output, or (decreasing) when it reaches 0.
  // Value formatters: $ for money, plain numbers otherwise.
  const A1 = [
    { id: "plumber", ru: "dollars per hour", y: "C", x: "h", m: [45, 95, 5], b: [40, 120, 5], xs: [1, 8, 1], cash: true,
      intro: "A plumber charges a fixed call-out fee plus an hourly rate.",
      data: (a, A, b, B) => `A ${a}-hour job costs ${money(A)}, and a ${b}-hour job costs ${money(B)}.`,
      eq: "Which equation gives the cost C, in dollars, of a job that lasts h hours?",
      fee: "What is the plumber's call-out fee, in dollars?",
      at: (x) => `What is the cost, in dollars, of a ${x}-hour job?`,
      solve: (y) => `A customer was charged ${money(y)} for one job. How many hours did the job last?` },
    { id: "bikeshare", ru: "dollars per minute", y: "C", x: "t", m: [0.15, 0.4, 0.05], b: [1, 3, 0.5], xs: [10, 60, 5], cash: true,
      intro: "A bike-share service charges a fixed unlocking fee plus a charge for each minute of riding.",
      data: (a, A, b, B) => `A ${a}-minute ride costs ${money(A)}, and a ${b}-minute ride costs ${money(B)}.`,
      eq: "Which equation gives the cost C, in dollars, of a ride that lasts t minutes?",
      fee: "What is the unlocking fee, in dollars?",
      at: (x) => `What is the cost, in dollars, of a ${x}-minute ride?`,
      solve: (y) => `One ride cost ${money(y)}. For how many minutes did it last?` },
    { id: "dataplan", ru: "dollars per gigabyte", y: "B", x: "g", m: [4, 12, 1], b: [20, 45, 5], xs: [2, 15, 1], cash: true,
      intro: "A phone plan has a monthly base price and an extra charge for each gigabyte of data used.",
      data: (a, A, b, B) => `In a month when Rosa used ${a} gigabytes, her bill was ${money(A)}. In a month when she used ${b} gigabytes, it was ${money(B)}.`,
      eq: "Which equation gives the monthly bill B, in dollars, for a month in which g gigabytes are used?",
      fee: "What is the plan's monthly base price, in dollars?",
      at: (x) => `What would Rosa's bill be, in dollars, for a month in which she used ${x} gigabytes?`,
      solve: (y) => `One month, Rosa's bill was ${money(y)}. How many gigabytes did she use that month?` },
    { id: "van", ru: "dollars per mile", y: "R", x: "d", m: [0.25, 0.75, 0.05], b: [30, 80, 5], xs: [40, 200, 10], cash: true,
      intro: "A moving-van rental costs a flat daily fee plus a charge for each mile driven.",
      data: (a, A, b, B) => `Renting the van for one day and driving ${a} miles costs ${money(A)}. Driving ${b} miles in one day costs ${money(B)}.`,
      eq: "Which equation gives the cost R, in dollars, of a one-day rental in which the van is driven d miles?",
      fee: "What is the flat daily fee, in dollars?",
      at: (x) => `What is the cost, in dollars, of a one-day rental in which the van is driven ${x} miles?`,
      solve: (y) => `A one-day rental cost ${money(y)}. How many miles was the van driven?` },
    { id: "posters", ru: "dollars per poster", y: "P", x: "n", m: [2, 9, 1], b: [15, 60, 5], xs: [10, 80, 5], cash: true,
      intro: "A print shop charges a one-time setup fee plus a price for each poster in an order.",
      data: (a, A, b, B) => `An order of ${a} posters costs ${money(A)}, and an order of ${b} posters costs ${money(B)}.`,
      eq: "Which equation gives the price P, in dollars, of an order of n posters?",
      fee: "What is the setup fee, in dollars?",
      at: (x) => `What is the price, in dollars, of an order of ${x} posters?`,
      solve: (y) => `An order cost ${money(y)}. How many posters were in the order?` },
    { id: "caterer", ru: "dollars per guest", y: "T", x: "g", m: [12, 30, 1], b: [40, 150, 10], xs: [20, 120, 5], cash: true,
      intro: "For a party, a caterer charges a delivery fee plus a price for each guest.",
      data: (a, A, b, B) => `The caterer's charge is ${money(A)} for ${a} guests and ${money(B)} for ${b} guests.`,
      eq: "Which equation gives the caterer's total charge T, in dollars, for g guests?",
      fee: "What is the caterer's delivery fee, in dollars?",
      at: (x) => `What is the caterer's charge, in dollars, for ${x} guests?`,
      solve: (y) => `The caterer charged ${money(y)} for one party. How many guests were at the party?` },
    { id: "tank", ru: "liters per minute", y: "V", x: "t", m: [-40, -5, 5], b: [300, 1200, 50], xs: [2, 20, 1], down: true,
      intro: "Water is drained from a tank at a constant rate.",
      data: (a, A, b, B) => `${a} minutes after the draining begins, the tank holds ${fmt(A)} liters of water. ${b} minutes after it begins, the tank holds ${fmt(B)} liters.`,
      eq: "Which equation gives the volume V, in liters, of water in the tank t minutes after the draining begins?",
      fee: "How many liters of water were in the tank when the draining began?",
      at: (x) => `How many liters of water are in the tank ${x} minutes after the draining begins?`,
      solve: (y) => `How many minutes after the draining begins does the tank hold ${fmt(y)} liters of water?`,
      zero: "How many minutes after the draining begins will the tank be empty?" },
    { id: "candle", ru: "centimeters per hour", y: "L", x: "h", m: [-2.5, -0.5, 0.5], b: [15, 30, 1], xs: [1, 10, 1], down: true,
      intro: "A candle burns down at a constant rate.",
      data: (a, A, b, B) => `After burning for ${a} hours, the candle is ${fmt(A)} centimeters tall. After burning for ${b} hours, it is ${fmt(B)} centimeters tall.`,
      eq: "Which equation gives the candle's height L, in centimeters, after it has burned for h hours?",
      fee: "What was the height of the candle, in centimeters, before it was lit?",
      at: (x) => `What is the candle's height, in centimeters, after it has burned for ${x} hours?`,
      solve: (y) => `After how many hours of burning is the candle ${fmt(y)} centimeters tall?`,
      zero: "After how many hours of burning will the candle burn out completely?" },
    { id: "savings", ru: "dollars per week", y: "S", x: "w", m: [15, 60, 5], b: [50, 400, 10], xs: [2, 20, 1], cash: true,
      intro: "Jordan had some money in a savings account and then deposited the same amount at the end of every week.",
      data: (a, A, b, B) => `After ${a} weeks, the account held ${money(A)}. After ${b} weeks, it held ${money(B)}.`,
      eq: "Which equation gives the amount S, in dollars, in the account after w weeks?",
      fee: "How much money, in dollars, was in the account before the first weekly deposit?",
      at: (x) => `How much money, in dollars, will the account hold after ${x} weeks?`,
      solve: (y) => `After how many weeks will the account hold ${money(y)}?` },
    { id: "hiker", ru: "feet per minute", y: "E", x: "t", m: [-60, -15, 5], b: [3000, 6000, 100], xs: [10, 90, 5], down: true,
      intro: "A hiker walks down a mountain trail, losing elevation at a constant rate.",
      data: (a, A, b, B) => `${a} minutes after starting down, the hiker is at an elevation of ${fmt(A)} feet. ${b} minutes after starting, the hiker is at ${fmt(B)} feet.`,
      eq: "Which equation gives the hiker's elevation E, in feet, t minutes after starting down?",
      fee: "What was the hiker's elevation, in feet, at the start of the descent?",
      at: (x) => `What is the hiker's elevation, in feet, ${x} minutes after starting down?`,
      solve: (y) => `How many minutes after starting down does the hiker reach an elevation of ${fmt(y)} feet?` },
    { id: "seedling", ru: "centimeters per day", y: "H", x: "d", m: [0.5, 3, 0.5], b: [4, 20, 1], xs: [2, 30, 1],
      intro: "A seedling grows at a constant rate after it is planted in a greenhouse.",
      data: (a, A, b, B) => `${a} days after planting, the seedling is ${fmt(A)} centimeters tall. ${b} days after planting, it is ${fmt(B)} centimeters tall.`,
      eq: "Which equation gives the seedling's height H, in centimeters, d days after planting?",
      fee: "What was the seedling's height, in centimeters, when it was planted?",
      at: (x) => `What will the seedling's height be, in centimeters, ${x} days after planting?`,
      solve: (y) => `How many days after planting will the seedling be ${fmt(y)} centimeters tall?` },
    { id: "gym", ru: "dollars per month", y: "C", x: "m", m: [30, 70, 5], b: [25, 150, 25], xs: [2, 12, 1], cash: true,
      intro: "A climbing gym charges a one-time joining fee and then the same fee every month.",
      data: (a, A, b, B) => `The total cost of joining and climbing there for ${a} months is ${money(A)}. For ${b} months, the total cost is ${money(B)}.`,
      eq: "Which equation gives the total cost C, in dollars, of joining and climbing at the gym for m months?",
      fee: "What is the gym's one-time joining fee, in dollars?",
      at: (x) => `What is the total cost, in dollars, of joining and climbing at the gym for ${x} months?`,
      solve: (y) => `Avery paid ${money(y)} in total for joining and climbing at the gym. For how many months did Avery climb there?` },
  ];
  // "C = 65h + 60" / "V = 900 − 40t" (the start first when the model decreases).
  function modelEq(c, m, b) {
    if (m < 0) return `${c.y} = ${fmt(b, { noComma: false })} − ${co(-m)}${c.x}`;
    return `${c.y} = ${terms([[m, c.x], [b, ""]])}`;
  }
  const val = (c, v) => (c.cash ? money(v) : fmt(v));
  add({
    name: "lin-model", seed: 20261120, topic: LE, targets: { easy: 0, medium: 110, hard: 90 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const c = choose(A1);
      const m = dec(rstep(c.m[0], c.m[1], c.m[2])), b = dec(rstep(c.b[0], c.b[1], c.b[2]));
      let x1 = rstep(c.xs[0], c.xs[1], c.xs[2]), x2 = rstep(c.xs[0], c.xs[1], c.xs[2]);
      if (x2 - x1 < 2 * c.xs[2] || Math.abs(m) === 1) return null;
      const y = (x) => dec(m * x + b);
      const y1 = y(x1), y2 = y(x2);
      if (y2 <= 0 || y1 <= 0) return null;
      const stem0 = c.intro + " " + c.data(x1, y1, x2, y2);
      const rate = Math.abs(m);
      const rateStep = `The rate is (${val(c, y2)} − ${val(c, y1)}) ÷ (${x2} − ${x1}) = ${fmt(m)} ${c.ru}`;
      const bStep = `${c.y} = ${co(m)}${c.x} + b at ${c.x} = ${x1} gives b = ${fmt(y1)} − ${pn(m)}(${x1}) = ${fmt(b)}`;
      const H = "mn-lin-model";
      const kinds = d === "medium" ? ["eq", "eq", "fee", "at"] : c.down && c.zero ? ["solve", "zero"] : ["solve"];
      const kind = choose(kinds);
      if (kind === "eq") {
        const key = modelEq(c, m, b);
        const ratio1 = dec(y1 / x1), ratio2 = dec(y2 / x2);
        const norun = dec(y2 - y1), bNorun = dec(y1 - norun * x1);
        const wrongs = [];
        if (!c.down && isInt(ratio1 * 100)) wrongs.push([`${c.y} = ${co(ratio1)}${c.x}`, "mn-model-ratio"]);
        wrongs.push([modelEq(c, m, y1), "mn-model-int-point"]);
        if (c.down) wrongs.push([`${c.y} = ${terms([[b, ""], [rate, c.x]])}`, "mn-model-sign"]);
        wrongs.push([modelEq(c, b, m), "mn-model-swap"]);
        if (!c.down && ratio2 !== ratio1 && isInt(ratio2 * 100)) wrongs.push([`${c.y} = ${co(ratio2)}${c.x}`, "mn-model-ratio"]);
        if (bNorun > 0 && !c.down) wrongs.push([modelEq(c, norun, bNorun), "mn-model-norun"]);
        if (Math.abs(b) < 1 || Math.abs(m) === Math.abs(b)) return null;
        return mc({ d, topic: LE, hint: H, ctx: c.id, stem: stem0 + " " + c.eq, key, wrongs: shufTail(wrongs),
          ex: ex(`Find the rate from the change in ${c.y} over the change in ${c.x}, then use one reading to find the starting value.`,
            `${rateStep}. Then ${bStep}, so ${key}.`,
            `at ${c.x} = ${x2}, ${fmt(m)}(${x2}) + ${fmt(b)} = ${fmt(y2)}.`,
            c.down ? `Writing + instead of − makes the amount grow, but it falls over time.` : `Dividing one total by its ${c.x}-value (${fmt(y1)} ÷ ${x1}) gives a rate that wrongly includes the fixed part.`) });
      }
      if (kind === "fee") {
        const exs = ex(`Find the rate first, then work back from one reading to ${c.x} = 0.`, `${rateStep}. ${bStep}.`,
          `${fmt(b)} + ${pn(m)}(${x2}) = ${fmt(y2)}, the second reading.`,
          `The fixed part is not one of the given totals: each total already includes ${c.x}-units at the rate.`);
        const wrongs = [[y1, "mn-model-first-value"], [rate, "mn-model-rate-not-start"], [dec(y1 - m), "mn-model-one-unit"], [dec(y2 - m * x1), "mn-model-wrong-x"], [dec(y1 - m * x2), "mn-model-wrong-x"]];
        if (c.down) wrongs.unshift([dec(y1 - rate * x1), "mn-model-sign"]);
        const s = { d, topic: LE, hint: H, ctx: c.id, stem: stem0 + " " + c.fee, key: c.cash ? money(b) : fmt(b), answer: b, ex: exs,
          wrongs: shufTail(wrongs.filter(w => w[0] > 0 && w[0] !== b)).map(w => [c.cash ? money(w[0]) : fmt(w[0]), w[1]]) };
        return either(wantTyped, s);
      }
      if (kind === "at") {
        let x3 = rstep(c.xs[0], c.xs[1] * 1.5, c.xs[2]);
        if (x3 === x1 || x3 === x2) return null;
        const y3 = y(x3);
        if (y3 <= 0) return null;
        const exs = ex(`Write the model from the two readings, then substitute ${c.x} = ${x3}.`,
          `${rateStep}; the starting value is ${fmt(b)}. So ${c.y} = ${fmt(b)} ${(m) < 0 ? "−" : "+"} ${co(Math.abs(m))}(${x3}) = ${fmt(y3)}.`,
          `going from ${c.x} = ${x2} to ${x3} changes ${c.y} by ${fmt(m)} × ${pn(x3 - x2)} = ${fmt(dec(m * (x3 - x2)))}, and ${fmt(y2)} ${sg(dec(m * (x3 - x2)))} = ${fmt(y3)}.`,
          `Scaling a total in proportion (${fmt(y1)} × ${x3}/${x1}) treats the fixed part as if it grew with ${c.x}.`);
        const wrongs = [[dec(m * x3), "mn-model-nofee"], [dec(y1 * x3 / x1), "mn-model-ratio"], [dec(m * x3 + y1), "mn-model-int-point"], [dec(y2 * x3 / x2), "mn-model-ratio"]];
        if (c.down) wrongs.unshift([dec(b + rate * x3), "mn-model-sign"]);
        const ok = wrongs.filter(w => w[0] > 0 && isInt(w[0] * 100) && w[0] !== y3);
        const s = { d: "medium", topic: LE, hint: H, ctx: c.id, stem: stem0 + " " + c.at(x3), key: val(c, y3), answer: y3, ex: exs,
          wrongs: shufTail(ok).map(w => [val(c, w[0]), w[1]]) };
        return either(wantTyped, s);
      }
      if (kind === "solve") {
        let x3 = rstep(c.xs[0], c.xs[1] * 1.5, c.xs[2]);
        if (x3 === x1 || x3 === x2) return null;
        const y3 = y(x3);
        if (y3 <= 0) return null;
        const exs = ex(`Build the model from the two readings, then set it equal to ${fmt(y3)} and solve for ${c.x}.`,
          `${rateStep}; the starting value is ${fmt(b)}. Then ${fmt(b)} ${sg(m)}${c.x} = ${fmt(y3)}, so ${co(m)}${c.x} = ${fmt(dec(y3 - b))} and ${c.x} = ${fmt(x3)}.`,
          `${fmt(b)} ${(m) < 0 ? "−" : "+"} ${co(Math.abs(m))}(${x3}) = ${fmt(y3)}.`,
          `Dividing ${val(c, y3)} by the rate alone leaves the starting value inside the total, so the answer comes out too ${m > 0 ? "large" : "small"}.`);
        const wrongs = [[dec(y3 / rate), "mn-model-nofee"], [dec((y3 + b) / rate), "mn-model-fee-sign"], [dec(y3 * x1 / y1), "mn-model-ratio"], [dec(Math.abs(y3 - y1) / rate), "mn-model-from-point"]];
        if (c.down) wrongs.unshift([dec((y1 - y3) / rate), "mn-model-from-point"]);
        const ok = wrongs.filter(w => w[0] > 0 && isInt(w[0] * 10) && w[0] !== x3).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d: "hard", topic: LE, hint: H, ctx: c.id, stem: stem0 + " " + c.solve(y3), key: fmt(x3), answer: x3, ex: exs, wrongs: shufTail(ok) });
      }
      if (kind === "zero") {
        const tz = dec(b / rate);
        if (!isInt(tz * 10)) return null;
        const exs = ex(`Find the rate and the starting amount, then set the model equal to 0.`,
          `${rateStep}; the starting amount is ${fmt(b)}. Then ${fmt(b)} − ${co(rate)}${c.x} = 0 gives ${c.x} = ${fmt(b)} ÷ ${fmt(rate)} = ${fmt(tz)}.`,
          `${fmt(y1)} − ${fmt(rate)} × (${fmt(tz)} − ${x1}) = 0.`,
          `${fmt(y1)} ÷ ${fmt(rate)} = ${fmt(dec(y1 / rate))} is the time left after the first reading, not the time since the start.`);
        const norun = dec(y1 - y2), bN = dec(y1 + norun * x1);
        const wrongs = [[dec(y1 / rate), "mn-model-from-point"], [dec(y2 / rate), "mn-model-from-point"], [dec(bN / norun), "mn-model-norun"], [dec(b / rate - x1), "mn-model-from-point"]];
        const ok = wrongs.filter(w => w[0] > 0 && isInt(w[0] * 10) && w[0] !== tz).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d: "hard", topic: LE, hint: H, ctx: c.id, stem: stem0 + " " + c.zero, key: fmt(tz), answer: tz, ex: exs, wrongs: ok });
      }
      return null;
    },
  });
  // Medium: the equation, the fixed part, a third value (2-3 steps). Hard: the
  // input for a given output, or when a decreasing amount reaches 0 (4 steps).

  // Keep the first wrong choice (the strongest named error) and shuffle the rest,
  // so the three that survive vary from item to item.
  function shufTail(list) { return list.length > 1 ? [list[0]].concat(shuf(list.slice(1))) : list; }

  // ── A2 Interpret the slope or intercept of a linear model ───────────────────
  const A2 = [
    { id: "battery", y: "B", x: "t", m: -6, ms: [-9, -4], b: 100, bs: [100, 100], noun: "battery charge", unit: "percentage points", xu: "hour", xus: "hours",
      setup: (eq) => `A phone's battery charge B, in percent, t hours after it is fully charged and a video starts playing is modeled by ${eq}.`, start: "The battery charge when the video starts playing", end: "battery is empty" },
    { id: "taxi", y: "F", x: "m", ms: [1.5, 3.5], step: 0.25, bs: [2, 6], bstep: 0.5, noun: "fare", unit: "dollars", xu: "mile", xus: "miles", cash: true,
      setup: (eq) => `The fare F, in dollars, for a ride of m miles in a city taxi is given by ${eq}.`, start: "The fare for a ride of 0 miles, before any distance is traveled" },
    { id: "pool", y: "W", x: "h", ms: [-900, -300], step: 50, bs: [12000, 30000], bstep: 1000, noun: "amount of water in the pool", unit: "gallons", xu: "hour", xus: "hours",
      setup: (eq) => `A pool is being drained. The amount of water W, in gallons, left in the pool h hours after draining starts is W = ${eq.split(" = ")[1]}.`, start: "The amount of water in the pool when draining starts", end: "pool is empty" },
    { id: "night", y: "T", x: "h", ms: [-3, -1], step: 0.5, bs: [60, 78], bstep: 1, noun: "temperature", unit: "degrees Fahrenheit", xu: "hour", xus: "hours",
      setup: (eq) => `On a clear night, the temperature T, in degrees Fahrenheit, h hours after sunset is modeled by ${eq}.`, start: "The temperature at sunset" },
    { id: "savings2", y: "A", x: "w", ms: [15, 45], step: 5, bs: [120, 600], bstep: 20, noun: "amount in the account", unit: "dollars", xu: "week", xus: "weeks", cash: true,
      setup: (eq) => `The amount A, in dollars, in Priya's savings account w weeks after she started a savings plan is given by ${eq}.`, start: "The amount in the account when the plan started" },
    { id: "plant", y: "H", x: "d", ms: [0.5, 2.5], step: 0.5, bs: [3, 15], bstep: 1, noun: "height of the plant", unit: "centimeters", xu: "day", xus: "days",
      setup: (eq) => `A botanist models the height H, in centimeters, of a bean plant d days after it was transplanted as ${eq}.`, start: "The height of the plant on the day it was transplanted" },
    { id: "printer", y: "P", x: "m", ms: [-30, -10], step: 2, bs: [400, 600], bstep: 50, noun: "number of sheets left in the tray", unit: "sheets", xu: "minute", xus: "minutes",
      setup: (eq) => `A printer's paper tray is filled and a long job starts. The number of sheets P left in the tray m minutes later is P = ${eq.split(" = ")[1]}.`, start: "The number of sheets in the tray when the job starts", end: "tray is empty" },
    { id: "parking", y: "C", x: "h", ms: [1.5, 4.5], step: 0.5, bs: [3, 10], bstep: 1, noun: "parking cost", unit: "dollars", xu: "hour", xus: "hours", cash: true,
      setup: (eq) => `A parking garage uses the equation ${eq} to find the cost C, in dollars, of parking a car for h hours.`, start: "The cost of parking for 0 hours, charged on entry" },
    { id: "reading", y: "R", x: "d", ms: [-40, -15], step: 5, bs: [300, 600], bstep: 20, noun: "number of pages Malik has left to read", unit: "pages", xu: "day", xus: "days",
      setup: (eq) => `Malik is reading a novel. The number of pages R he has left to read d days after he starts is R = ${eq.split(" = ")[1]}.`, start: "The number of pages in the novel", end: "novel is finished" },
    { id: "elevator", y: "E", x: "s", ms: [-4, -2], step: 0.5, bs: [90, 150], bstep: 6, noun: "height of the elevator above the ground", unit: "meters", xu: "second", xus: "seconds",
      setup: (eq) => `An elevator moves down from the top floor of a tower at a constant speed. Its height E, in meters, above the ground s seconds after it starts down is E = ${eq.split(" = ")[1]}.`, start: "The height of the elevator when it starts down", end: "elevator is at ground level" },
  ];
  add({
    serve: false, /* withheld from the 2026-11-21 release (r5 hold); rework pending */ name: "lin-interp", seed: 20261121, topic: LE, targets: { easy: 40, medium: 120, hard: 0 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const c = choose(A2);
      const m = c.ms ? dec(rstep(c.ms[0], c.ms[1], c.step || 1)) : c.m;
      const b = dec(rstep(c.bs[0], c.bs[1], c.bstep || 1));
      // The number asked about must be written in the model and must not also be the other number.
      if (m === 0 || Math.abs(m) === 1 || Math.abs(m) === b) return null;
      const down = m < 0, r = Math.abs(m);
      const eq = down ? `${c.y} = ${fmt(b)} − ${co(r)}${c.x}` : (d === "easy" ? `${c.y} = ${co(m)}${c.x} + ${fmt(b)}` : `${c.y} = ${fmt(b)} + ${co(m)}${c.x}`);
      const uv = (v) => (c.cash ? money(v) : fmt(v) + " " + c.unit);
      const H = "mn-lin-interp";
      const dir = down ? "decreases" : "increases";
      // Medium (2026-11-20 round 4: one-step reads are easy): the change over several units, or the
      // rate restated for a different length of time.
      if (d === "medium") {
        // Round 6: every period is in a different unit from the model's (no "every 2 weeks" for a weekly rate).
        const PER = { hour: [["30 minutes", 0.5], ["15 minutes", 0.25], ["90 minutes", 1.5]], minute: [["30 seconds", 0.5], ["2 hours", 120]], day: [["week", 7], ["2 weeks", 14]], second: [["minute", 60], ["2 minutes", 120]] }[c.xu];
        const kind = PER && ri(0, 1) === 0 ? "convert" : "change";
        if (kind === "change") {
          // Round 5 (2026-11-21): "over any period of N units" alone is one multiplication (easy); the
          // period is now given in a different unit, so it must be converted first.
          const PER2 = { hour: [["90 minutes", 1.5, 90], ["45 minutes", 0.75, 45], ["150 minutes", 2.5, 150]], minute: [["90 seconds", 1.5, 90], ["2 hours", 120, 2], ["45 seconds", 0.75, 45]], day: [["3 weeks", 21, 3], ["2 weeks", 14, 2]], week: [["84 days", 12, 84], ["56 days", 8, 56]], second: [["2 minutes", 120, 2], ["1.5 minutes", 90, 1.5]] }[c.xu];
          if (!PER2) return null;
          const [per, k, shown] = choose(PER2);
          const ch = dec(r * k);
          if (!isInt(ch * 100)) return null;
          const stem = c.setup(eq) + ` According to the model, by how much does the ${c.noun} ${down ? "decrease" : "increase"} over any period of ${per}?`;
          const exs = ex(`The coefficient of ${c.x} is the change for each ${c.xu}; write the period in ${c.xus} first, then multiply.`,
            `${per} is ${fmt(k)} ${c.xus}, and each ${c.xu} changes ${c.y} by ${uv(r)}, so the change is ${fmt(r)} × ${fmt(k)} = ${uv(ch)}.`,
            `the model gives ${uv(b)} at ${c.x} = 0 and ${uv(dec(b + m * k))} at ${c.x} = ${fmt(k)}, a difference of ${uv(ch)}.`,
            `Multiplying the rate by ${fmt(shown)} uses the period in the wrong unit; the rate is per ${c.xu}.`);
          const wrongs = [[dec(r * shown), "mn-interp-period-unit"], [dec(r / k), "mn-interp-convert-dir"], [r, "mn-interp-one-unit"], [dec(b + m * k), "mn-interp-value-not-change"], [dec(r * k * 2), "mn-interp-double-period"]];
          const show = (v) => (c.cash ? money(v) : fmt(v));
          const ok = wrongs.filter(w => w[0] > 0 && w[0] !== ch && isInt(w[0] * 100)).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [show(w[0]), w[1]]);
          return either(wantTyped, { d, topic: LE, hint: H, ctx: c.id + "-k", stem, key: show(ch), answer: ch, ex: exs, wrongs: ok });
        }
        const [per, f] = choose(PER);
        const v = dec(r * f);
        if (!isInt(v * 100)) return null;
        const S = (val, dd2) => `The ${c.noun} ${dd2} by ${uv(val)} every ${per}.`;
        const dir2 = down ? "increases" : "decreases";
        const stem = c.setup(eq) + ` Which statement describes how the ${c.noun} changes according to the model?`;
        const wrongs = [[S(r, dir), "mn-interp-no-convert"], [S(dec(r / f), dir), "mn-interp-convert-dir"], [S(v, dir2), "mn-interp-direction"]];
        if (wrongs.some(w => w[0] === S(v, dir))) return null;
        return mc({ d, topic: LE, hint: H, ctx: c.id + "-c", stem, key: S(v, dir), wrongs,
          ex: ex(`The coefficient ${fmt(r)} is the change per ${c.xu}; restate it for a period of ${per}.`,
            `A period of ${per} is ${fmt(f)} ${f === 1 ? c.xu : c.xus}, so the change is ${fmt(r)} × ${fmt(f)} = ${uv(v)}, and the ${c.noun} ${dir}.`,
            `compare ${c.x} = 0 and ${c.x} = ${fmt(f)}: the model gives ${uv(b)} and ${uv(dec(b + m * f))}.`,
            `The rate ${fmt(r)} is per ${c.xu}, not per ${per}; converting the period is the step that is easy to skip.`) });
      }
      const askSlope = true;
      if (askSlope) {
        const stem = c.setup(eq) + ` What is the best interpretation of ${fmt(r)} in this context?`;
        const key = `The ${c.noun} ${dir} by ${uv(r)} each ${c.xu}.`;
        const wrongs = [[`The ${c.noun} after ${fmt(r)} ${r === 1 ? c.xu : c.xus}.`, "mn-interp-value"],
          [`The ${c.noun} ${dir} by ${fmt(r)}% of its current value each ${c.xu}.`, "mn-interp-percent"],
          [`${c.start}.`, "slope-not-int"]];
        if (down && c.end && d === "medium") wrongs.unshift([`The number of ${c.xus} until the ${c.end}.`, "mn-interp-xint"]);
        if (d === "medium" && !down) wrongs.unshift([`The number of ${c.xus} it takes for the ${c.noun} to increase by ${c.cash ? "$1" : "1 " + c.unit.replace(/s$/, "")}.`, "mn-interp-recip"]);
        return mc({ d, topic: LE, hint: H, ctx: c.id, stem, key, wrongs: shufTail(wrongs),
          ex: ex(`In a linear model, the number multiplied by the input is the rate of change: the change in the output for each 1-unit increase in the input.`,
            `Here ${fmt(r)} multiplies ${c.x}, so each additional ${c.xu} ${down ? "subtracts" : "adds"} ${uv(r)}.`,
            `compare ${c.x} = 1 and ${c.x} = 2: the model gives ${uv(dec(b + m))} and ${uv(dec(b + 2 * m))}, which differ by ${uv(r)}.`,
            `A linear model changes by the same amount each ${c.xu}, not by the same percent; a percent change each ${c.xu} would be an exponential model.`) });
      }
      const stem = c.setup(eq) + ` What is the best interpretation of ${fmt(b)} in this context?`;
      const key = `${c.start}.`;
      const wrongs = [[`How much the ${c.noun} ${dir} each ${c.xu}.`, "mn-interp-rate-not-start"],
        [`The ${c.noun} after one ${c.xu}.`, "mn-interp-after-one"],
        [down && c.end ? `The number of ${c.xus} until the ${c.end}.` : `The ${c.noun} after ${fmt(b)} ${c.xus}.`, down && c.end ? "mn-interp-xint" : "mn-interp-value"]];
      return mc({ d: "medium", topic: LE, hint: H, ctx: c.id, stem, key, wrongs,
        ex: ex(`The constant term is the value of the output when the input is 0.`,
          `Setting ${c.x} = 0 gives ${c.y} = ${fmt(b)}, so ${fmt(b)} is the ${c.noun} at the start.`,
          `after one ${c.xu} the model gives ${uv(dec(b + m))}, which is not ${uv(b)}, so ${fmt(b)} can't be the value after one ${c.xu}.`,
          `Don't confuse the starting value with the rate: the rate is the number multiplied by ${c.x}.`) });
    },
  });

  // ── A3 Linear inequalities in one variable, in context ───────────────────
  const A3 = [
    { id: "texts", base: [15, 30, 5], rate: [0.05, 0.25, 0.05], cap: true, cash: true, n: "t",
      setup: (B, r, L) => `A phone plan costs ${money(B)} a month plus ${money(r)} for each text message. Lena wants her monthly bill to be at most ${money(L)}.`,
      ask: "What is the greatest number of text messages she can send in a month?", ineq: (B, r, L, rel) => `${fmt(B)} + ${co(r)}t ${rel} ${fmt(L)}`,
      which: "Which inequality represents the numbers of text messages t she can send in a month?" },
    { id: "canoe", base: [60, 90, 5], rate: [6, 12, 1], cap: true, n: "b",
      setup: (B, r, L) => `A canoe is rated to carry at most ${fmt(L)} kilograms. A paddler who weighs ${fmt(B)} kilograms is loading dry bags that weigh ${fmt(r)} kilograms each.`,
      ask: "What is the greatest number of dry bags the paddler can bring without going over the rating?", ineq: (B, r, L, rel) => `${fmt(B)} + ${co(r)}b ${rel} ${fmt(L)}`,
      which: "Which inequality represents the numbers of dry bags b the paddler can bring?" },
    { id: "fundraiser", base: [80, 300, 20], rate: [4, 12, 1], cap: false, cash: true, n: "s",
      setup: (B, r, L) => `A student club has already raised ${money(B)} for a trip and needs at least ${money(L)} in total. It makes ${money(r)} on each T-shirt it sells.`,
      ask: "What is the least number of T-shirts the club must sell to reach its goal?", ineq: (B, r, L, rel) => `${fmt(B)} + ${co(r)}s ${rel} ${fmt(L)}`,
      which: "Which inequality represents the numbers of T-shirts s the club can sell to reach its goal?" },
    { id: "saving", base: [40, 200, 10], rate: [15, 40, 5], cap: false, cash: true, n: "w",
      setup: (B, r, L) => `Kenji has ${money(B)} saved for a bicycle that costs ${money(L)}. He saves ${money(r)} each week.`,
      ask: "What is the least number of weeks he must save to have enough money for the bicycle?", ineq: (B, r, L, rel) => `${fmt(B)} + ${co(r)}w ${rel} ${fmt(L)}`,
      which: "Which inequality represents the numbers of weeks w after which Kenji has enough money for the bicycle?" },
    { id: "van", base: [200, 600, 50], rate: [15, 35, 5], cap: true, n: "c",
      setup: (B, r, L) => `A delivery van can carry a load of at most ${fmt(L)} pounds. The van already holds ${fmt(B)} pounds of equipment, and each crate of tiles weighs ${fmt(r)} pounds.`,
      ask: "What is the greatest number of crates of tiles that can be added to the van?", ineq: (B, r, L, rel) => `${fmt(B)} + ${co(r)}c ${rel} ${fmt(L)}`,
      which: "Which inequality represents the numbers of crates c that can be added to the van?" },
    { id: "rideshare", base: [3, 6, 0.5], rate: [1.25, 2.5, 0.25], cap: true, cash: true, n: "m",
      setup: (B, r, L) => `A ride service charges ${money(B)} plus ${money(r)} per mile. Dara has ${money(L)} to spend on one ride.`,
      ask: "What is the greatest whole number of miles Dara can travel on one ride?", ineq: (B, r, L, rel) => `${fmt(B)} + ${co(r)}m ${rel} ${fmt(L)}`,
      which: "Which inequality represents the numbers of miles m Dara can afford to travel on one ride?" },
    { id: "reading", base: [40, 120, 10], rate: [15, 35, 5], cap: false, n: "d",
      setup: (B, r, L) => `Sam has read ${fmt(B)} pages of a ${fmt(L)}-page book and plans to read ${fmt(r)} pages a day.`,
      ask: "What is the least number of days Sam needs to finish the book?", ineq: (B, r, L, rel) => `${fmt(B)} + ${co(r)}d ${rel} ${fmt(L)}`,
      which: "Which inequality represents the numbers of days d after which Sam has finished the book?" },
    { id: "concert", base: [800, 2000, 100], rate: [12, 25, 1], cap: false, cash: true, n: "x",
      setup: (B, r, L) => `A band must cover costs of ${money(L)} for a concert. It has a sponsor who pays ${money(B)}, and each ticket sells for ${money(r)}.`,
      ask: "What is the least number of tickets the band must sell to cover its costs?", ineq: (B, r, L, rel) => `${fmt(B)} + ${co(r)}x ${rel} ${fmt(L)}`,
      which: "Which inequality represents the numbers of tickets x the band can sell and cover its costs?" },
    { id: "paint", base: [30, 80, 10], rate: [35, 50, 5], cap: false, n: "g",
      setup: (B, r, L) => `A crew must paint a wall with an area of ${fmt(L)} square feet. They have already painted ${fmt(B)} square feet, and each gallon of paint covers ${fmt(r)} square feet.`,
      ask: "What is the least number of whole gallons the crew needs to finish the wall?", ineq: (B, r, L, rel) => `${fmt(B)} + ${co(r)}g ${rel} ${fmt(L)}`,
      which: "Which inequality represents the numbers of gallons g that are enough to finish the wall?" },
  ];
  add({
    name: "ineq-context", seed: 20261122, topic: LE, targets: { easy: 38, medium: 90, hard: 0 }, typedShare: 0.5,
    gen(d, wantTyped) {
      const c = choose(A3);
      const B = dec(rstep(...c.base)), r = dec(rstep(...c.rate));
      const H = "mn-ineq-context";
      const kind = d === "easy" ? "even" : choose(["uneven", "uneven", "which"]);
      let n0 = ri(6, 40);
      // Easy: the boundary is a whole number. Medium: it isn't, and has to be rounded
      // the right way; the limit is then a round amount (whole dollars, or a multiple of 5 or 10).
      const unit = c.cash ? (r < 1 ? 1 : 5) : (r < 10 ? 5 : 10);
      const L = kind === "even" ? dec(B + r * n0) : dec(Math.round((B + r * (n0 + choose([0.3, 0.45, 0.6, 0.7]))) / unit) * unit);
      if (!isInt(L * 100) || L <= B) return null;
      if (c.cash ? !isInt(L * 100) : !isInt(L)) return null;
      const bound = dec((L - B) / r);
      if (kind !== "even" && isInt(bound)) return null;
      const keyN = c.cap ? Math.floor(bound + 1e-9) : Math.ceil(bound - 1e-9);
      const setup = c.setup(B, r, L);
      const V = (v) => (c.cash ? money(v) : fmt(v));
      if (kind === "which") {
        const rel = c.cap ? "≤" : "≥", back = c.cap ? "≥" : "≤";
        const key = c.ineq(B, r, L, rel);
        const wrongs = [[c.ineq(B, r, L, back), "mn-ineq-dir"], [`${co(B)}${c.n} + ${fmt(r)} ${rel} ${fmt(L)}`, "mn-ineq-swap"],
          [`${co(r)}${c.n} ${rel} ${fmt(L)}`, "mn-ineq-nobase"], [c.ineq(B, r, L, c.cap ? "<" : ">"), "mn-ineq-strict"]];
        return mc({ d: "medium", topic: LE, hint: H, ctx: c.id, stem: setup + " " + c.which, key, wrongs: shufTail(wrongs),
          ex: ex(`Write the total as the starting amount plus the rate times the variable, then compare it with the limit.`,
            `The total is ${fmt(B)} + ${co(r)}${c.n}, and "${c.cap ? "at most" : "at least"}" means ${rel}, so ${key}.`,
            `${c.n} = ${keyN} gives ${fmt(dec(B + r * keyN))}, which ${c.cap ? "stays within" : "reaches"} ${fmt(L)}.`,
            `"${c.cap ? "At most" : "At least"}" includes the boundary value itself, so the sign is ${rel}, not ${c.cap ? "<" : ">"}.`) });
      }
      const exs = ex(`Set up the inequality, solve it, then round in the direction that keeps the condition true.`,
        `${c.ineq(B, r, L, c.cap ? "≤" : "≥")} gives ${co(r)}${c.n} ${c.cap ? "≤" : "≥"} ${fmt(dec(L - B))}, so ${c.n} ${c.cap ? "≤" : "≥"} ${isInt(bound * 100) ? fmt(bound) : fr(Math.round(dec(L - B) * 100), Math.round(r * 100)) + " (about " + fmt(Math.round(bound * 10) / 10) + ")"}${isInt(bound) ? "" : `; the ${c.cap ? "greatest" : "least"} whole number is ${keyN}`}.`,
        `${keyN} gives ${V(dec(B + r * keyN))}${c.cap ? " (within the limit)" : " (enough)"}${isInt(bound) ? "" : ", and " + (c.cap ? keyN + 1 : keyN - 1) + " gives " + V(dec(B + r * (c.cap ? keyN + 1 : keyN - 1))) + (c.cap ? " (over the limit)" : " (not enough)")}.`,
        `Dividing the whole limit by the rate (${fmt(L)} ÷ ${fmt(r)}) forgets the ${fmt(B)} that is already there.`);
      const nobase = c.cap ? Math.floor(L / r) : Math.ceil(L / r);
      const wrongs = [[nobase, "mn-ineq-nobase"]];
      if (!isInt(bound)) wrongs.push([c.cap ? keyN + 1 : keyN - 1, c.cap ? "mn-ineq-roundup" : "mn-ineq-rounddown"]);
      wrongs.push([c.cap ? Math.floor((L + B) / r) : Math.ceil((L + B) / r), "mn-ineq-addbase"]);
      wrongs.push([Math.round(dec(L - B)), "mn-ineq-norate"]);
      if (isInt(bound)) wrongs.push([c.cap ? keyN - 1 : keyN + 1, "mn-ineq-strict-count"]);
      if (isInt(dec((L - B) * r))) wrongs.push([dec((L - B) * r), "mn-ineq-multiply"]);
      const comb = c.cap ? Math.floor(dec(L / (B + r))) : Math.ceil(dec(L / (B + r)));
      if (comb > 0) wrongs.push([comb, "mn-ineq-combine"]);
      const ok = wrongs.filter(w => w[0] > 0 && w[0] !== keyN && w[0] <= 12 * keyN);
      const q = either(wantTyped, { d, topic: LE, hint: H, ctx: c.id, stem: setup + " " + c.ask, key: fmt(keyN), answer: keyN, ex: exs, wrongs: ok.map(w => [fmt(w[0]), w[1]]) });
      return q;
    },
  });

  return { fams, A1, A2, A3, shufTail };
};
