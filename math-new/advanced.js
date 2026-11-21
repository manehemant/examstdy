/*
 * Advanced Math families (brief M1, M2, M5, M6, M8, M9). Template author:
 * xp-content-author, 2026-11-20. Original templates written from the skill
 * statements. Topics: exponents, functions, quadratics. Domain: Advanced Math.
 */
"use strict";

module.exports = function (U) {
  const { ri, choose, shuf, fmt, money, fr, co, terms, sg, pn, tm, ex, mc, typed, either, rstep, isInt, dec, gcd } = U;
  const EX = "exponents", FN = "functions", QD = "quadratics";
  const fams = [];
  const add = (f) => fams.push(Object.assign({ domain: "Advanced Math" }, f));
  const pct = (r) => fmt(dec(r * 100)) + "%";
  const fac = (x) => fmt(dec(x));

  // ── M1 Exponential models ───────────────────────────────────────────────
  // [id, noun (what is counted), unit text for A, period (singular), var, up?, A range, rate % range, verb phrase]
  const EXP = [
    { id: "town", from: "2020", A: [8000, 60000, 1000], r: [2, 8, 1], per: "year", v: "t", f: "P", up: false, noun: "population",
      txt: (A, r) => `A town had ${fmt(A)} residents in 2020, and its population has decreased by ${r}% each year since then.`, what: "the population of the town t years after 2020" },
    { id: "city", from: "2015", A: [20000, 90000, 5000], r: [1, 6, 1], per: "year", v: "t", f: "P", up: true, noun: "population",
      txt: (A, r) => `A city's population was ${fmt(A)} in 2015 and has grown by ${r}% each year since then.`, what: "the city's population t years after 2015" },
    { id: "savings", from: "the deposit", A: [500, 5000, 250], r: [2, 6, 0.5], per: "year", v: "t", f: "B", up: true, noun: "balance", cash: true,
      txt: (A, r) => `Malia deposits ${money(A)} in a savings account that earns ${fmt(r)}% interest, compounded once a year. She makes no other deposits or withdrawals.`, what: "the balance, in dollars, t years after a deposit is made into a savings account" },
    { id: "car", from: "it is bought", A: [15000, 40000, 1000], r: [10, 20, 1], per: "year", v: "t", f: "V", up: false, noun: "value", cash: true,
      txt: (A, r) => `A new car is bought for ${money(A)}. Its value decreases by ${r}% each year.`, what: "the value, in dollars, of a car t years after it is bought" },
    { id: "followers", from: "the launch", A: [200, 3000, 100], r: [5, 15, 1], per: "month", v: "m", f: "F", up: true, noun: "number of followers",
      txt: (A, r) => `A new science channel had ${fmt(A)} followers when it launched. The number of followers grew by ${r}% each month for the next two years.`, what: "the number of followers of a new channel m months after its launch" },
    { id: "trees", from: "the survey", A: [1200, 9000, 100], r: [3, 9, 1], per: "year", v: "t", f: "N", up: false, noun: "number of ash trees",
      txt: (A, r) => `A forest survey counted ${fmt(A)} ash trees. Because of a beetle outbreak, the number of ash trees is expected to fall by ${r}% each year.`, what: "the expected number of ash trees in a forest t years after a survey" },
    { id: "medicine", from: "it is given", A: [100, 800, 50], r: [10, 30, 5], per: "hour", v: "h", f: "M", up: false, noun: "amount of the medicine", unit: "milligrams",
      txt: (A, r) => `A patient is given ${fmt(A)} milligrams of a medicine. The amount of the medicine in the patient's body decreases by ${r}% each hour.`, what: "the amount, in milligrams, of a medicine in a patient's body h hours after a dose" },
    { id: "tickets", from: "the first week", A: [300, 1500, 50], r: [4, 12, 1], per: "week", v: "w", f: "T", up: true, noun: "weekly ticket sales",
      txt: (A, r) => `A museum sold ${fmt(A)} tickets in the first week of a new exhibit. Weekly ticket sales then increased by ${r}% each week.`, what: "the number of tickets sold in week w + 1 of a new museum exhibit" },
    { id: "lake", from: "2010", A: [40, 90, 5], r: [2, 6, 1], per: "year", v: "t", f: "C", up: false, noun: "area of the lake covered by ice in March", unit: "square kilometers",
      txt: (A, r) => `In 2010, ${fmt(A)} square kilometers of a lake were covered by ice in March. Since then, that area has decreased by ${r}% each year.`, what: "the area, in square kilometers, covered by ice in March t years after 2010" },
  ];
  // Doubling or halving contexts: [id, txt(A, k), what, base 2 or 1/2]
  const DOUBLE = [
    { id: "bacteria", A: [100, 900, 50], k: [2, 8, 1], v: "h", f: "B", base: 2, per: "hours", txt: (A, k) => `A culture starts with ${fmt(A)} bacteria, and the number of bacteria doubles every ${k} hours.`, what: "the number of bacteria h hours after the start" },
    { id: "isotope", A: [40, 400, 20], k: [3, 12, 1], v: "d", f: "R", base: 0.5, per: "days", txt: (A, k) => `A lab has ${fmt(A)} grams of a radioactive isotope whose half-life is ${k} days: every ${k} days, half of what remains decays.`, what: "the amount, in grams, of the isotope left after d days" },
    { id: "views", A: [500, 4000, 500], k: [2, 6, 1], v: "t", f: "V", base: 2, per: "days", txt: (A, k) => `A video had ${fmt(A)} views at noon on Monday. For the next few weeks, its number of views doubled every ${k} days.`, what: "the number of views t days after noon on Monday" },
    { id: "algae", A: [10, 80, 5], k: [3, 7, 1], v: "d", f: "S", base: 2, per: "days", txt: (A, k) => `A pond had ${fmt(A)} square meters of algae on June 1. The area covered by algae doubled every ${k} days during June.`, what: "the area, in square meters, covered d days after June 1" },
    { id: "caffeine", A: [80, 240, 20], k: [4, 6, 1], v: "h", f: "C", base: 0.5, per: "hours", txt: (A, k) => `After a drink, a person has ${fmt(A)} milligrams of caffeine in the body. The amount halves every ${k} hours.`, what: "the amount, in milligrams, of caffeine left h hours after the drink" },
  ];
  add({
    name: "exp-model", seed: 20261140, topic: EX, domain: "Advanced Math", targets: { easy: 60, medium: 100, hard: 100 }, typedShare: 0.35,
    gen(d, wantTyped) {
      const H = "mn-exp-model";
      if (d === "easy") {
        // Evaluate or interpret a given model.
        const c = choose(EXP);
        const A = rstep(...c.A), r = dec(rstep(...c.r)), b = dec(1 + (c.up ? 1 : -1) * r / 100);
        const model = `${c.f}(${c.v}) = ${fmt(A)}(${fac(b)})^${c.v}`;
        const stem0 = `The function ${model} models ${c.what}.`;
        if (ri(0, 1) === 0) {
          const key = `It ${c.up ? "increases" : "decreases"} by ${fmt(r)}% each ${c.per}.`;
          const wrongs = [[`It ${c.up ? "increases" : "decreases"} by ${fmt(dec(b * 100))}% each ${c.per}.`, "mn-exp-factor-as-rate"],
            [`It ${c.up ? "decreases" : "increases"} by ${fmt(r)}% each ${c.per}.`, "mn-exp-direction"],
            [`It ${c.up ? "increases" : "decreases"} by ${fmt(dec(r * A / 100))} each ${c.per}.`, "mn-exp-linear"]];
          return mc({ d, topic: EX, hint: H, ctx: c.id, stem: `${stem0} Which statement best describes how the ${c.noun} changes?`, key, wrongs,
            ex: ex(`In a(b)^t, b is the growth factor: b = 1 + r for growth and b = 1 − r for decay, where r is the rate as a decimal.`,
              `Here b = ${fac(b)} = 1 ${c.up ? "+" : "−"} ${fac(r / 100)}, so the ${c.noun} ${c.up ? "increases" : "decreases"} by ${fmt(r)}% each ${c.per}.`,
              `after one ${c.per}, ${fmt(A)} × ${fac(b)} = ${fmt(dec(A * b))}, which is ${fmt(r)}% ${c.up ? "more" : "less"} than ${fmt(A)}.`,
              `The factor ${fac(b)} is the share that ${c.up ? "you end with" : "remains"}, not the percent of change; and the change is a percent of the current amount, not a fixed amount.`) });
        }
        const t = choose([2, 3]);
        const val = dec(A * Math.pow(b, t));
        if (!isInt(val * 100)) return null;
        const show = (v) => (c.cash ? money(v) : fmt(v));
        const simpleStem = `${stem0} According to the model, what will the ${c.noun} be when ${c.v} = ${t}?`;
        const exs = ex(`Substitute ${c.v} = ${t} into the model.`,
          `${fmt(A)}(${fac(b)})^${t} = ${fmt(A)} × ${fac(dec(Math.pow(b, t)))} = ${fmt(val)}.`,
          `each ${c.per} multiplies by ${fac(b)}: ${fmt(A)} → ${fmt(dec(A * b))} → ${fmt(dec(A * b * b))}${t === 3 ? " → " + fmt(val) : ""}.`,
          `Multiplying ${fac(b)} by ${t} instead of raising it to the power ${t} treats repeated percent change as if it were simple multiplication.`);
        const wrongs = [[dec(A * (1 + (c.up ? 1 : -1) * r * t / 100)), "mn-exp-linear"], [dec(A * b * t), "mn-exp-multiply-t"], [dec(A * Math.pow(1 + (c.up ? -1 : 1) * r / 100, t)), "mn-exp-direction"],
          [dec(A * Math.pow(b, t - 1)), "mn-exp-count-periods"], [dec(A * Math.pow(b, t + 1)), "mn-exp-count-periods"]];
        // Distractors are what a student would get, rounded like the key (to the cent or to 2 decimal places).
        const ok = wrongs.map(w => [Math.round(w[0] * 100) / 100, w[1]]).filter(w => w[0] > 0 && w[0] !== val).map(w => [c.cash ? money(w[0]) : fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: EX, hint: H, ctx: c.id, stem: simpleStem, key: c.cash ? money(val) : fmt(val), answer: val, ex: exs, wrongs: ok });
      }
      if (d === "medium") {
        // Round 5 (2026-11-21): "r% each period, which function" is one step (easy, retired); the
        // medium version states the change over several periods, so the exponent is t/k.
        // Round 6: same-unit doubling plays easy and is retired from medium.
        const kind = choose(["whichK", "whichK", "growth2"]);
        if (kind === "whichK") {
          const c = choose(EXP.filter(x => x.id !== "tickets"));
          const A = rstep(...c.A), r = dec(rstep(...c.r)), rr = dec(r / 100), b = dec(1 + (c.up ? 1 : -1) * rr), k = choose([2, 3, 4, 5]);
          const per = c.per + "s";
          const F = (base, e) => `${c.f}(${c.v}) = ${fmt(A)}(${fac(base)})^${e}`;
          const key = F(b, `(${c.v}/${k})`);
          const wrongs = [[F(b, c.v), "mn-exp-period-ignore"], [F(b, `(${k}${c.v})`), "mn-exp-period-invert"], [F(dec(1 + (c.up ? -1 : 1) * rr), `(${c.v}/${k})`), "mn-exp-direction"],
            [F(dec(1 + (c.up ? 1 : -1) * rr / k), c.v), "mn-exp-split-rate"]].filter(w => !/\(0\)|\(1\)/.test(w[0]) && w[0] !== key);
          const stem = `Let ${c.f}(${c.v}) be the ${c.noun}${c.unit ? ", in " + c.unit + "," : ""} ${c.v} ${per} after ${c.from}. ${c.f}(0) = ${fmt(A)}, and the ${c.noun} ${c.up ? "increases" : "decreases"} by ${fmt(r)}% every ${k} ${per}. Which function gives ${c.f}(${c.v})?`;
          return mc({ d, topic: EX, hint: H, ctx: c.id + "-k", stem, key, wrongs,
            ex: ex(`A ${fmt(r)}% change every ${k} ${per} is one factor of ${fac(b)} per ${k}-${c.per} period, so the exponent counts periods: ${c.v}/${k}.`,
              `b = 1 ${c.up ? "+" : "−"} ${fac(rr)} = ${fac(b)} for each period, so ${key}.`,
              `at ${c.v} = ${k} the exponent is 1, giving ${fmt(A)} × ${fac(b)} = ${fmt(dec(A * b))}, which is ${fmt(r)}% ${c.up ? "above" : "below"} ${fmt(A)}.`,
              `An exponent of ${c.v} would apply the ${fmt(r)}% change every ${c.per}, ${k} times too often; spreading the rate as ${fmt(dec(r / k))}% per ${c.per} isn't the same as ${fmt(r)}% every ${k} ${per}.`) });
        }
        if (kind === "which") {
          const c = choose(EXP);
          const A = rstep(...c.A), r = dec(rstep(...c.r)), rr = dec(r / 100), b = dec(1 + (c.up ? 1 : -1) * rr);
          const F = (base) => `${c.f}(${c.v}) = ${fmt(A)}(${fac(base)})^${c.v}`;
          const key = F(b);
          const wrongs = [[F(dec(1 + (c.up ? -1 : 1) * rr)), "mn-exp-direction"], [F(rr), "mn-exp-rate-factor"],
            [`${c.f}(${c.v}) = ${fmt(A)} ${c.up ? "+" : "−"} ${fac(rr)}${c.v}`, "mn-exp-linear-model"], [F(dec(1 + (c.up ? 1 : -1) * rr * 10)), "mn-exp-decimal"]];
          return mc({ d, topic: EX, hint: H, ctx: c.id, stem: `${c.txt(A, r)} Which function gives ${c.what}?`, key, wrongs: wrongs.filter(w => !/\(0\)|\(1\)/.test(w[0]) && !(Number(w[0].match(/\(([\d.]+)\)\^/) || [0, 1])[1] <= 0)),
            ex: ex(`A constant percent change each ${c.per} gives an exponential function a(b)^${c.v}: a is the starting amount and b = 1 ${c.up ? "+" : "−"} (rate as a decimal).`,
              `The starting amount is ${fmt(A)} and the rate is ${fmt(r)}% = ${fac(rr)}, so b = 1 ${c.up ? "+" : "−"} ${fac(rr)} = ${fac(b)}: ${key}.`,
              `at ${c.v} = 1 the model gives ${fmt(dec(A * b))}, which is ${fmt(r)}% ${c.up ? "above" : "below"} ${fmt(A)}.`,
              `Using ${fac(rr)} itself as the base would ${c.up ? "shrink" : "wipe out"} the amount almost at once; the base must be the share kept (or the share plus the growth).`) });
        }
        if (kind === "double") {
          const c = choose(DOUBLE);
          const A = rstep(...c.A), k = rstep(...c.k);
          const B = c.base === 2 ? "2" : "1/2";
          const F = (base, exp) => `${c.f}(${c.v}) = ${fmt(A)}(${base})^(${exp})`;
          const key = F(B, `${c.v}/${k}`);
          const wrongs = [[F(B, `${k}${c.v}`), "mn-exp-period-invert"], [F(c.base === 2 ? "1/2" : "2", `${c.v}/${k}`), "mn-exp-direction"], [`${c.f}(${c.v}) = ${fmt(A)}(${k})^(${c.v}/2)`, "mn-exp-swap-base"], [F(B, c.v), "mn-exp-period-ignore"]];
          return mc({ d, topic: EX, hint: H, ctx: c.id, stem: `${c.txt(A, k)} Which function gives ${c.what}?`, key, wrongs,
            ex: ex(`${c.base === 2 ? "Doubling" : "Halving"} every ${k} ${c.per} means one factor of ${B} for each ${k} ${c.per}, so the exponent counts how many ${k}-${c.per.replace(/s$/, "")} periods have passed: ${c.v}/${k}.`,
              `Starting at ${fmt(A)}: ${key}.`,
              `at ${c.v} = ${k}, the exponent is 1 and the amount is ${fmt(dec(A * (c.base === 2 ? 2 : 0.5)))}; at ${c.v} = ${2 * k}, it is ${fmt(dec(A * (c.base === 2 ? 4 : 0.25)))}.`,
              `An exponent of ${k}${c.v} would ${c.base === 2 ? "double" : "halve"} the amount ${k} times in a single ${c.per.replace(/s$/, "")}, far too fast.`) });
        }
        // growth over two periods
        const c = choose(EXP.filter(x => x.up));
        const r = rstep(5, 30, 5), n = choose([2, 2, 3]);
        const tot = dec((Math.pow(1 + r / 100, n) - 1) * 100);
        if (!isInt(tot * 100)) return null;
        const stem = `${c.txt(rstep(...c.A), r)} By what percent does the ${c.noun} increase over any ${n}-${c.per} period?`;
        const exs = ex(`Each ${c.per} multiplies by ${fac(1 + r / 100)}, so ${n} ${c.per}s multiply by ${fac(1 + r / 100)}^${n}.`,
          `${fac(1 + r / 100)}^${n} = ${fac(Math.pow(1 + r / 100, n))}, an increase of ${fmt(tot)}%.`,
          `starting from 100: ${n === 2 ? `100 → ${fmt(100 + r)} → ${fmt(dec((100 + r) * (1 + r / 100)))}` : `100 → ${fmt(100 + r)} → ${fmt(dec((100 + r) * (1 + r / 100)))} → ${fmt(dec(100 * Math.pow(1 + r / 100, 3)))}`}.`,
          `Adding the rates (${n} × ${r}% = ${n * r}%) ignores that each ${c.per}'s growth is on the larger, already-grown amount.`);
        const wrongs = [[n * r, "mn-exp-add-rates"], [dec(Math.pow(1 + r / 100, n) * 100), "mn-exp-factor-as-rate"], [Math.pow(r, n) < 1000 ? Math.pow(r, n) : null, "mn-exp-power-rate"]].filter(w => w[0] !== null && w[0] !== tot);
        return either(wantTyped, { d, topic: EX, hint: H, ctx: c.id + "-2", stem, key: fmt(tot) + "%", answer: tot, ex: exs, wrongs: wrongs.map(w => [fmt(w[0]) + "%", w[1]]) });
      }
      // hard
      // Round 5: "halflife" (time for a whole number of doublings) plays medium; hard uses "unit"
      // (a doubling or half-life model written in a different time unit).
      // Round 6: the two-period reverse ("p% a year for two years, find the start") plays medium; retired.
      const kind = choose(["months", "unit", "unit", "interp-a"]);
      if (kind === "unit") {
        const c = choose(DOUBLE);
        const k = rstep(...c.k), A = rstep(...c.A);
        const toMin = c.per === "hours";
        const mult = toMin ? 60 : 24, nv = toMin ? "m" : "h", nu = toMin ? "minutes" : "hours";
        const B = c.base === 2 ? "2" : "1/2";
        const den = mult * k;
        // (p/q)·nv written as "3m", "m/20" or "3m/20".
        // Round 6: left unsimplified ("24h/6", "6h/24"), as a student would write the slip, so the key is not the longest choice.
        const ratio = (pp, qq) => (pp === 1 ? "" : String(pp)) + nv + (qq === 1 ? "" : "/" + qq);
        const F = (e) => `${c.f}(${nv}) = ${fmt(A)}(${B})^(${e})`;
        const key = F(`${nv}/${fmt(den)}`);
        const wrongs = [[F(`${nv}/${k}`), "mn-exp-no-convert"], [F(ratio(mult, k)), "mn-exp-convert-dir"], [F(ratio(k, mult)), "mn-exp-period-invert"], [F(`${nv}/${mult}`), "mn-exp-unit-only"]]
          .filter((w, i, arr) => w[0] !== key && arr.findIndex(z => z[0] === w[0]) === i);
        const what = c.what.replace(/ (h|t|d) (hours|days) after/, ` ${nv} ${nu} after`).replace(/ after (h|t|d) (hours|days)/, ` after ${nv} ${nu}`);
        return mc({ d, topic: EX, hint: H, ctx: c.id + "-u", stem: `${c.txt(A, k)} Which function gives ${what}?`, key, wrongs,
          ex: ex(`Count periods in the new unit: one ${c.base === 2 ? "doubling" : "halving"} takes ${k} ${c.per}, which is ${k} × ${mult} = ${fmt(den)} ${nu}, so the exponent is ${nv}/${fmt(den)}.`,
            `${fmt(A)} is the starting amount and the factor is ${B} per ${fmt(den)} ${nu}: ${key}.`,
            `at ${nv} = ${fmt(den)} (that is, ${k} ${c.per}) the exponent is 1 and the amount is ${fmt(dec(A * c.base))}.`,
            `Using ${nv}/${k} keeps the period in ${c.per} while ${nv} counts ${nu}, so the amount would ${c.base === 2 ? "double" : "halve"} ${mult} times too often.`) });
      }
      if (kind === "months") {
        const c = choose(EXP.filter(x => x.per === "year" && !/the deposit/.test(x.from) || x.id === "savings"));
        const A = rstep(...c.A), r = dec(rstep(...c.r)), b = dec(1 + (c.up ? 1 : -1) * r / 100);
        const model = `${c.f}(t) = ${fmt(A)}(${fac(b)})^t`;
        const F = (e) => `${c.f}(m) = ${fmt(A)}(${e})`;
        const key = F(`${fac(b)})^(m/12`).replace(/\)$/, ")");
        const keyT = `${c.f}(m) = ${fmt(A)}(${fac(b)})^(m/12)`;
        const wrongs = [[`${c.f}(m) = ${fmt(A)}(${fac(b)})^(12m)`, "mn-exp-period-invert"], [`${c.f}(m) = ${fmt(A)}(1 ${c.up ? "+" : "−"} ${fac(r / 100)}/12)^m`, "mn-exp-nominal"],
          [`${c.f}(m) = (${fmt(A)}/12)(${fac(b)})^m`, "mn-exp-divide-start"], [`${c.f}(m) = ${fmt(A)}(${fac(b)})^(m − 12)`, "mn-exp-shift-not-scale"]];
        return mc({ d, topic: EX, hint: H, ctx: c.id + "-m", stem: `The function ${model} models ${c.what}. Which function models the same quantity m months after ${c.from}?`, key: keyT, wrongs: shuf(wrongs).slice(0, 3),
          ex: ex(`Write the number of years in terms of months: t = m/12, and substitute.`,
            `${c.f} = ${fmt(A)}(${fac(b)})^t with t = m/12 gives ${keyT}.`,
            `m = 12 gives ${fmt(A)}(${fac(b)})^1, the value after one year, as it should.`,
            `An exponent of 12m would apply a full year's change every month; dividing the yearly rate by 12 and compounding monthly gives a slightly different model, not the same one.`) });
      }
      if (kind === "halflife") {
        const c = choose(DOUBLE);
        const k = rstep(...c.k), n = choose([2, 3, 4]), A = c.base === 2 ? rstep(...c.A) : rstep(...c.A) * Math.pow(2, n) / 4;
        if (!isInt(A)) return null;
        const t = k * n;
        const val = dec(A * Math.pow(c.base, n));
        if (!isInt(val * 100)) return null;
        const stemOld = `${c.txt(A, k)} According to this information, what is ${c.what.replace(/ (h|t|d) (hours|days) after/, " " + t + " $2 after").replace(/ after (h|t|d) (hours|days)/, " after " + t + " $2").replace(/left after d days/, "left after " + t + " days")}?`;
        const exs = ex(`Count how many ${k}-${c.per.replace(/s$/, "")} periods fit in ${t} ${c.per}, then apply the factor once per period.`,
          `${t} ÷ ${k} = ${n} periods, so the amount is ${fmt(A)} × (${c.base === 2 ? "2" : "1/2"})^${n} = ${fmt(val)}.`,
          `step by step: ${[...Array(n + 1).keys()].map(i => fmt(dec(A * Math.pow(c.base, i)))).join(" → ")}.`,
          `${c.base === 2 ? "Doubling" : "Halving"} once per ${c.per.replace(/s$/, "")} (${t} times) or ${c.base === 2 ? "adding the starting amount" : "subtracting half the starting amount"} each period would treat the change as the wrong kind.`);
        const wrongs = c.base === 2
          ? [[dec(A * 2 * n), "mn-exp-multiply-t"], [dec(A * Math.pow(2, t)) < 1e7 ? dec(A * Math.pow(2, t)) : null, "mn-exp-period-ignore"], [dec(A * (n + 1)), "mn-exp-linear"], [dec(A * Math.pow(2, n - 1)), "mn-exp-count-periods"], [dec(A * Math.pow(2, n + 1)), "mn-exp-count-periods"]]
          : [[dec(A / (2 * n)), "mn-exp-divide-periods"], [dec(A - n * A / 2) > 0 ? dec(A - n * A / 2) : null, "mn-exp-linear"], [dec(A * Math.pow(0.5, n - 1)), "mn-exp-count-periods"], [dec(A * Math.pow(0.5, n + 1)), "mn-exp-count-periods"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] > 0 && w[0] !== val && isInt(w[0] * 100)).map(w => [fmt(w[0]), w[1]]);
        // Hard: the time at which the amount reaches val (count the periods, then convert to time).
        const stemT = `${c.txt(A, k)} After how many ${c.per} will the amount be ${fmt(val)}?`.replace("the amount be", c.base === 2 ? (c.id === "views" ? "the number of views be" : c.id === "algae" ? "the area covered be" : "the number of bacteria be") : "the amount left be");
        const exT = ex(`Each ${k} ${c.per} the amount is multiplied by ${c.base === 2 ? "2" : "1/2"}; find how many factors take ${fmt(A)} to ${fmt(val)}, then multiply by ${k}.`,
          `${fmt(A)} × (${c.base === 2 ? "2" : "1/2"})^n = ${fmt(val)} gives (${c.base === 2 ? "2" : "1/2"})^n = ${fr(Math.round(val * 1000), Math.round(A * 1000))}, so n = ${n} periods, which is ${n} × ${k} = ${t} ${c.per}.`,
          `step by step: ${[...Array(n + 1).keys()].map(i => fmt(dec(A * Math.pow(c.base, i)))).join(" → ")}.`,
          `The number of ${c.base === 2 ? "doublings" : "halvings"} (${n}) is not the time; each one takes ${k} ${c.per}.`);
        const wT = [[n, "mn-exp-periods-not-time"], [k * (n - 1), "mn-exp-count-periods"], [k * (n + 1), "mn-exp-count-periods"], [c.base === 2 ? dec((val - A) / A * k) : dec((A - val) / (A / 2) * k), "mn-exp-linear-time"]];
        const okT = wT.filter(w => w[0] > 0 && w[0] !== t && isInt(w[0] * 100)).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: EX, hint: H, ctx: c.id + "-hl", stem: stemT, key: fmt(t), answer: t, ex: exT, wrongs: okT });
      }
      if (kind === "reverse") {
        // The value after 2 periods is given; find the starting value.
        const R = choose([
          { id: "car", txt: (r, v) => `A used car loses ${r}% of its value each year. Two years after Dev bought it, the car was worth ${money(v)}. What was the car worth when Dev bought it?`, up: false, cash: true },
          { id: "city", txt: (r, v) => `A city's population grew by ${r}% each year for two years, reaching ${fmt(v)}. What was the population two years earlier?`, up: true },
          { id: "account", txt: (r, v) => `An account earned ${r}% interest per year, compounded annually, with no deposits or withdrawals. After two years the balance was ${money(v)}. What was the starting balance?`, up: true, cash: true },
          { id: "forest", txt: (r, v) => `The number of ash trees in a forest fell by ${r}% each year for two years, leaving ${fmt(v)} trees. How many ash trees were there two years earlier?`, up: false },
          { id: "lake", txt: (r, v) => `The area of a lake's March ice cover shrank by ${r}% each year for two years, to ${fmt(v)} square kilometers. What was the area, in square kilometers, two years earlier?`, up: false },
        ]);
        const r = choose([10, 20, 25, 50]), b = dec(1 + (R.up ? 1 : -1) * r / 100);
        if (!R.up && r === 50 && R.id === "car") return null;
        const A = choose([400, 800, 1200, 1600, 2000, 3200, 4000, 6400]) * (R.cash ? 5 : 1);
        const val = dec(A * b * b);
        if (!isInt(val)) return null;
        const show = (x) => (R.cash ? money(x) : fmt(x));
        const exs = ex(`Two years multiply the starting value by ${fac(b)}², so divide the final value by ${fac(b)}².`,
          `${fac(b)}² = ${fac(b * b)}, and ${fmt(val)} ÷ ${fac(b * b)} = ${fmt(A)}.`,
          `${fmt(A)} × ${fac(b)} × ${fac(b)} = ${fmt(val)}.`,
          `${R.up ? "Subtracting" : "Adding"} ${2 * r}% of the final value takes the percent of the wrong amount and also ignores compounding.`);
        const wrongs = [[dec(val * (1 + (R.up ? -1 : 1) * 2 * r / 100)), "mn-exp-reverse-pct"], [dec(val / (1 + (R.up ? 1 : -1) * 2 * r / 100)), "mn-exp-add-rates"], [dec(val / b), "mn-exp-count-periods"], [dec(val * b * b), "mn-exp-reverse-multiply"]];
        const ok = wrongs.filter(w => w[0] > 0 && w[0] !== A && isInt(w[0] * 100)).map(w => [show(w[0]), w[1]]);
        return either(wantTyped, { d, topic: EX, hint: H, ctx: "rev-" + R.id, stem: R.txt(r, val), key: show(A), answer: A, ex: exs, wrongs: ok });
      }
      // interp-a: in f(t) = a·b^t with given f(0)? Ask what a·b represents, or the meaning of a in a shifted model.
      const c = choose(EXP);
      const A = rstep(...c.A), r = dec(rstep(...c.r)), b = dec(1 + (c.up ? 1 : -1) * r / 100);
      const s = choose([2, 3, 5]);
      const yr = (c.what.match(/after (20\d\d)$/) || [])[1];
      if (!yr) return null;
      const model = `${c.f}(t) = ${fmt(dec(A * Math.pow(b, s)))}(${fac(b)})^(t − ${s})`;
      const Av = dec(A * Math.pow(b, s));
      if (!isInt(Av)) return null;
      const key = `The ${c.noun} in ${Number(yr) + s}`;
      const wrongs = [[`The ${c.noun} in ${yr}`, "mn-exp-shift-start"], [`The ${c.noun} in ${Number(yr) - s}`, "mn-exp-shift-sign"], [`The change in the ${c.noun} from ${yr} to ${Number(yr) + s}`, "mn-exp-change-not-value"]];
      return mc({ d, topic: EX, hint: H, ctx: c.id + "-a", stem: `The function ${model} models ${c.what}. What is the best interpretation of ${fmt(Av)} in this context?`, key, wrongs,
        ex: ex(`In a(b)^(t − ${s}), the coefficient a is the value when the exponent is 0, that is, when t = ${s}.`,
          `t = ${s} means ${s} years after ${yr}, which is ${Number(yr) + s}; at t = ${s}, ${c.f} = ${fmt(Av)}(${fac(b)})^0 = ${fmt(Av)}.`,
          `at t = 0, the model gives ${fmt(Av)}(${fac(b)})^(−${s}) ≈ ${fmt(Math.round(A))}, the value in ${yr}, which differs from ${fmt(Av)}.`,
          `The coefficient is the starting value only when the exponent is plain t; with t − ${s}, the "start" moves to t = ${s}.`) });
    },
  });

  // ── M2 Linear vs exponential ──────────────────────────────────────────────
  add({
    name: "lin-vs-exp", seed: 20261141, topic: FN, targets: { easy: 0, medium: 60, hard: 0 }, typedShare: 0.2,
    gen(d, wantTyped) {
      const H = "mn-lin-vs-exp";
      const kind = choose(["values", "values", "compare"]);
      if (kind === "values") {
        const isExp = ri(0, 1) === 1;
        const a = U.ri(2, 9), r = choose([2, 3]), dd = U.ri(2, 9);
        // x-values are 2 apart, so the per-unit factor (or slope) is a square root (or a half) of the step's.
        const ys = [0, 2, 4, 6].map(x => (isExp ? a * Math.pow(r, x) : a + dd * x));
        const xs = choose([[0, 2, 4, 6], [1, 3, 5, 7], [2, 4, 6, 8]]);
        const pts = xs.map((x, i) => `f(${x}) = ${fmt(ys[i])}`).join(", ");
        const ratio = isExp ? r : null;
        const diff = isExp ? null : dd;
        const key = isExp ? `f is exponential, and f(x) is multiplied by ${r} each time x increases by 1.` : `f is linear, and f(x) increases by ${dd} each time x increases by 1.`;
        const alt = isExp ? [[`f is exponential, and f(x) is multiplied by ${r * r} each time x increases by 1.`, "mn-lve-step-factor"], [`f is linear, and f(x) increases by ${(ys[1] - ys[0]) / 2} each time x increases by 1.`, "mn-lve-first-diff"], [`f is linear, and f(x) increases by ${r} each time x increases by 1.`, "mn-lve-factor-as-diff"]]
          : [[`f is linear, and f(x) increases by ${2 * dd} each time x increases by 1.`, "mn-lve-step-diff"], [`f is exponential, and f(x) is multiplied by ${fr(ys[1], ys[0])} each time x increases by 1.`, "mn-lve-first-ratio"], [`f is exponential, and f(x) is multiplied by ${dd} each time x increases by 1.`, "mn-lve-diff-as-factor"]];
        return mc({ d, topic: FN, hint: H, stem: `For the function f, ${pts}. Which statement best describes f?`, key, wrongs: alt,
          ex: ex(`Compare consecutive values: equal differences mean linear; equal ratios mean exponential.`,
            isExp ? `The differences (${ys[1] - ys[0]}, ${ys[2] - ys[1]}, ${ys[3] - ys[2]}) change, but each value is ${r * r} times the one before. The x-values are 2 apart, so the factor for each increase of 1 is √${r * r} = ${r}.` : `Each value is ${2 * dd} more than the one before, and the x-values are 2 apart, so f is linear with slope ${2 * dd} ÷ 2 = ${dd}; the ratios (${fr(ys[1], ys[0])}, ${fr(ys[2], ys[1])}) aren't equal.`,
            isExp ? `${fmt(ys[2])} ÷ ${fmt(ys[1])} = ${r * r}, and ${r} × ${r} = ${r * r} for the two unit steps.` : `${fmt(ys[3])} − ${fmt(ys[2])} = ${2 * dd} as well.`,
            `The table steps by 2, so the change from one row to the next covers two unit steps of x.`) });
      }
      if (kind === "context") {
        const C = choose([
          { id: "sub", txt: (v) => `A streaming service's monthly price is $${v} more each year than the year before.`, lin: true },
          { id: "sub2", txt: (v) => `A streaming service's monthly price is ${v}% higher each year than the year before.`, lin: false },
          { id: "plant", txt: (v) => `A plant's height increases by ${v} centimeters each week.`, lin: true },
          { id: "plant2", txt: (v) => `A plant's height increases by ${v}% each week.`, lin: false },
          { id: "loan", txt: (v) => `The amount owed on a loan grows by ${v}% each month while no payments are made.`, lin: false },
          { id: "tank", txt: (v) => `A tank loses ${v} liters of water each hour.`, lin: true },
          { id: "drug", txt: (v) => `The amount of a medicine in the blood falls by ${v}% each hour.`, lin: false },
          { id: "phone", txt: (v) => `A phone's battery charge drops by ${v} percentage points each hour of video playback.`, lin: true },
          { id: "town", txt: (v) => `A town's population grows by ${v} people each year.`, lin: true },
          { id: "town2", txt: (v) => `A town's population grows by ${v}% each year.`, lin: false },
        ]);
        const v = U.ri(2, 12);
        const up = !/loses|falls|drops/.test(C.txt(v));
        const key = C.lin ? `A linear function, because the quantity changes by the same amount each period` : `An exponential function, because the quantity changes by the same percent each period`;
        const wrongs = C.lin ? [[`An exponential function, because the quantity changes by ${v} each period`, "mn-lve-amount-as-pct"], [`A linear function, because the quantity changes by the same percent each period`, "mn-lve-mixed-reason"], [`An exponential function, because the quantity ${up ? "increases" : "decreases"} over time`, "mn-lve-direction-reason"]]
          : [[`A linear function, because the quantity changes by ${v}% each period`, "mn-lve-pct-as-amount"], [`An exponential function, because the quantity changes by the same amount each period`, "mn-lve-mixed-reason"], [`A linear function, because the quantity ${up ? "increases" : "decreases"} over time`, "mn-lve-direction-reason"]];
        return mc({ d, topic: FN, hint: H, ctx: C.id, stem: `${C.txt(v)} Which type of function best models the quantity over time, and why?`, key, wrongs,
          ex: ex(`Linear: the same amount is added or subtracted each period. Exponential: the quantity is multiplied by the same factor (a constant percent) each period.`,
            C.lin ? `"${v} ${/centimeters|liters|people|points/.test(C.txt(v)) ? C.txt(v).match(/\d+ ([a-z ]+?) each/)[1] : ""}" each period is a constant amount, so the model is linear.`.replace("  ", " ") : `"${v}% each period" multiplies by ${fac(1 + (up ? 1 : -1) * v / 100)} each period, so the model is exponential.`,
            C.lin ? `the change from one period to the next never depends on the current size.` : `a ${v}% change is bigger in absolute terms when the quantity is bigger, which a straight line can't show.`,
            `Whether the quantity rises or falls doesn't decide the type; how it changes (by an amount or by a percent) does.`) });
      }
      // compare: after n periods, which is larger, by how much
      const P = rstep(500, 3000, 100), add_ = rstep(30, 120, 10), r = choose([5, 6, 8, 10]), n = choose([3, 4, 5]);
      const L = P + add_ * n, E = dec(P * Math.pow(1 + r / 100, n));
      const Er = Math.round(E);
      const diff = Math.abs(Er - L);
      const stem = `Plan A starts with $${fmt(P)} and adds $${add_} at the end of each year. Plan B starts with $${fmt(P)} and grows by ${r}% each year. To the nearest dollar, what is the positive difference between the two plans' balances after ${n} years?`;
      const exs = ex(`Plan A is linear (add $${add_} a year); Plan B is exponential (multiply by ${fac(1 + r / 100)} a year). Compute both, then subtract.`,
        `Plan A: ${fmt(P)} + ${add_} × ${n} = ${fmt(L)}. Plan B: ${fmt(P)}(${fac(1 + r / 100)})^${n} ≈ ${fmt(Er)}. Difference: ${fmt(diff)}.`,
        `Plan B's first year adds ${fmt(dec(P * r / 100))}, and each later year adds more.`,
        `Treating ${r}% a year as simple interest (${fmt(P)} × ${r / 100} × ${n}) undercounts Plan B, because each year's growth is on a larger balance.`);
      const simple = Math.abs(P + P * r / 100 * n - L);
      const wrongs = [[Math.round(simple), "mn-exp-linear"], [Er, "mn-lve-one-plan"], [L, "mn-lve-one-plan"]];
      const ok = wrongs.filter(w => w[0] !== diff && w[0] > 0);
      if (diff === 0) return null;
      return either(wantTyped, { d, topic: FN, hint: H, ctx: "compare", stem, key: fmt(diff), answer: diff, ex: exs, wrongs: ok.map(w => [fmt(w[0]), w[1]]) });
    },
  });

  // ── M5 Quadratic models in context ─────────────────────────────────────
  // h(t) = −5(t − r2)(t + s): roots r2 > 0, −s < 0.
  const QCTX = [
    { id: "ball", who: "a ball", the: "the ball", leave: "it is kicked from a raised platform", base: "the platform", h0w: "above the ground", land: "hit the ground", unit: "meters", f: "h", maxc: 12 },
    { id: "rocket", who: "a model rocket", the: "the rocket", leave: "it is launched from a platform", base: "the platform", h0w: "above the ground", land: "hit the ground", unit: "meters", f: "h", maxc: 10 },
    { id: "diver", who: "a diver", the: "the diver", leave: "leaving a diving board", base: "the board", h0w: "above the water", land: "reach the water", unit: "meters", f: "h", maxc: 10 },
    { id: "beanbag", who: "a beanbag", the: "the beanbag", leave: "it is tossed from a balcony", base: "the balcony", h0w: "above the ground", land: "hit the ground", unit: "meters", f: "h", maxc: 30 },
    { id: "fountain", who: "a drop of water", the: "the drop", leave: "it leaves a fountain nozzle", base: "the nozzle", h0w: "above the pool's surface", land: "fall back to the pool's surface", unit: "meters", f: "h", maxc: 4 },
    { id: "arrow", who: "an arrow", the: "the arrow", leave: "it is shot upward from a tower", base: "the tower", h0w: "above the ground", land: "hit the ground", unit: "meters", f: "h", maxc: 40 },
    { id: "pebble", who: "a pebble", the: "the pebble", leave: "it is flicked upward from a bridge", base: "the bridge", h0w: "above the river", land: "reach the river", unit: "meters", f: "h", maxc: 30 },
  ];
  add({
    name: "quad-model", seed: 20261142, topic: QD, targets: { easy: 24, medium: 80, hard: 80 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const H = "mn-quad-model";
      const useProj = d === "easy" || ri(0, 2) > 0;
      if (useProj) {
        const c = choose(QCTX);
        const r2 = U.ri(2, 6), s = choose([0.2, 0.4, 0.6, 0.8, 1, 1.2]);
        const b = dec(5 * (r2 - s)), cc = dec(5 * r2 * s);
        const hf = (t) => dec(-5 * t * t + b * t + cc);
        const tv = dec(b / 10), hv = hf(tv);
        if (cc > c.maxc) return null;
        const model = `${c.f}(t) = −5t² + ${co(b)}t + ${fmt(cc)}`;
        const intro = `The height ${c.f}, in ${c.unit}, of ${c.who} ${c.h0w} t seconds after ${c.leave} is modeled by ${model}.`;
        if (d === "easy") {
          if (ri(0, 1) === 0) {
            const key = `The height of ${c.the} at the moment ${c.id === "diver" ? "the diver leaves" : "it leaves"} ${c.base}`;
            return mc({ d, topic: QD, hint: H, ctx: c.id, stem: `${intro} What is the best interpretation of ${fmt(cc)} in this context?`, key,
              wrongs: [[`The greatest height that ${c.the} reaches`, "mn-quad-const-as-max"], [`The number of seconds that ${c.the} is in the air`, "mn-quad-const-as-time"], [`The height of ${c.the} one second after it leaves ${c.base}`, "mn-interp-after-one"]],
              ex: ex(`The constant term of a quadratic model is its value when the input is 0.`,
                `At t = 0, ${c.f}(0) = ${fmt(cc)}, so ${fmt(cc)} ${c.unit} is the height at the moment ${c.the} leaves ${c.base}.`,
                `${c.f}(1) = ${fmt(hf(1))}, which isn't ${fmt(cc)}, so ${fmt(cc)} is not the height after 1 second.`,
                `The greatest height comes from the vertex, not from the constant term.`) });
          }
          const t = choose([1, 2]);
          const val = hf(t);
          if (val <= 0) return null;
          const stem2 = `${intro} According to the model, what is the height of ${c.the}, in ${c.unit}, at t = ${t}?`;
          const wrongs = [[dec(5 * t * t + b * t + cc), "mn-quad-neg-square"], [dec(-10 * t + b * t + cc), "mn-quad-square-as-double"], [dec(-25 * t * t + b * t + cc), "mn-quad-square-coef"], [dec(b * t + cc), "mn-quad-drop-square"]];
          const ok = wrongs.filter(w => w[0] !== val && isInt(w[0] * 100) && w[0] > 0).map(w => [fmt(w[0]), w[1]]);
          return either(wantTyped, { d, topic: QD, hint: H, ctx: c.id, stem: stem2, key: fmt(val), answer: val, wrongs: ok,
            ex: ex(`Substitute t = ${t} and follow the order of operations: square first, then multiply by −5.`,
              `${c.f}(${t}) = −5(${t})² + ${co(b)}(${t}) + ${fmt(cc)} = ${fmt(-5 * t * t)} + ${fmt(dec(b * t))} + ${fmt(cc)} = ${fmt(val)}.`,
              `the height must be between the start (${fmt(cc)}) and the maximum (${fmt(hv)}) on the way up or down.`,
              `−5t² means −5 times t², so the square is positive before the −5 is applied.`) });
        }
        const ask = d === "medium" ? choose(["max", "tmax"]) : choose(["ground", "again"]);
        if (ask === "max") {
          const stem = `${intro} What is the maximum height, in ${c.unit}, that ${c.the} reaches?`;
          const exs = ex(`The maximum of a downward parabola is at its vertex, t = −b/(2a).`,
            `t = −${fmt(b)}/(2 × (−5)) = ${fmt(tv)}, and ${c.f}(${fmt(tv)}) = −5(${fmt(tv)})² + ${co(b)}(${fmt(tv)}) + ${fmt(cc)} = ${fmt(hv)}.`,
            `the heights at t = ${fmt(dec(tv - 0.5))} and t = ${fmt(dec(tv + 0.5))} are both ${fmt(hf(tv - 0.5))}, so the parabola is symmetric about t = ${fmt(tv)}.`,
            `${fmt(tv)} is when the maximum happens, not how high it is; and ${fmt(dec(hv - cc))} is the rise above the starting height.`);
          const wrongs = [[cc, "mn-quad-initial"], [tv, "mn-quad-time-not-height"], [dec(hv - cc), "mn-quad-rise"], [b, "mn-quad-coef"]];
          const ok = wrongs.filter(w => w[0] !== hv && w[0] > 0).map(w => [fmt(w[0]), w[1]]);
          return either(wantTyped, { d: "medium", topic: QD, hint: H, ctx: c.id, stem, key: fmt(hv), answer: hv, ex: exs, wrongs: ok });
        }
        if (ask === "tmax") {
          const stem = `${intro} How many seconds after ${c.id === "diver" ? "leaving" : "it leaves"} ${c.base} does ${c.the} reach ${c.id === "diver" ? "the" : "its"} maximum height?`;
          const exs = ex(`The maximum of h(t) = at² + bt + c with a < 0 is at t = −b/(2a).`,
            `t = −${fmt(b)}/(2 × (−5)) = ${fmt(tv)}.`,
            `h(${fmt(dec(tv - 1))}) = h(${fmt(dec(tv + 1))}) = ${fmt(hf(tv - 1))}, so the graph is symmetric about t = ${fmt(tv)}.`,
            `Dividing by a instead of 2a gives ${fmt(dec(b / 5))}, which is roughly when it comes back down, not the top.`);
          const wrongs = [[dec(b / 5), "mn-quad-no-two"], [hv, "mn-quad-y-not-x"], [r2, "mn-quad-root-not-vertex"]];
          const ok = wrongs.filter(w => w[0] !== tv).map(w => [fmt(w[0]), w[1]]);
          return either(wantTyped, { d: "medium", topic: QD, hint: H, ctx: c.id, stem, key: fmt(tv), answer: tv, ex: exs, wrongs: ok });
        }
        if (ask === "ground") {
          const stem = `${intro} How many seconds after ${c.id === "diver" ? "leaving" : "it leaves"} ${c.base} does ${c.the} ${c.land}?`;
          const exs = ex(`Set the height equal to 0 and solve; keep only the positive time.`,
            `−5t² + ${co(b)}t + ${fmt(cc)} = 0 factors as −5(t − ${r2})(t + ${fmt(s)}) = 0, so t = ${r2} or t = −${fmt(s)}. Only t = ${r2} is after the start.`,
            `${c.f}(${r2}) = −5(${r2 * r2}) + ${fmt(dec(b * r2))} + ${fmt(cc)} = 0.`,
            `The landing time is not twice the time of the maximum (${fmt(dec(2 * tv))}) unless the object starts at height 0; here it starts ${fmt(cc)} ${c.unit} up.`);
          return typed({ d: "hard", topic: QD, hint: H, ctx: c.id, stem, answer: r2, ex: exs }) || null;
        }
        // again: the other time it is at a given height
        const t1 = choose([0.5, 1, 1.5]);
        if (t1 >= tv) return null;
        const h1 = hf(t1), t2 = dec(2 * tv - t1);
        const stem = `${intro} ${c.the.charAt(0).toUpperCase() + c.the.slice(1)} is ${fmt(h1)} ${c.unit} ${c.h0w} ${t1} second${t1 === 1 ? "" : "s"} after ${c.id === "diver" ? "leaving" : "it leaves"} ${c.base}. At what other time t, in seconds, is ${c.id === "diver" ? "the diver" : "it"} at that height?`;
        const exs = ex(`A parabola is symmetric about its vertex, so the two times at one height are equally far from t = −b/(2a).`,
          `The vertex is at t = ${fmt(b)}/10 = ${fmt(tv)}. ${t1} is ${fmt(dec(tv - t1))} before it, so the other time is ${fmt(tv)} + ${fmt(dec(tv - t1))} = ${fmt(t2)}.`,
          `${c.f}(${fmt(t2)}) = ${fmt(hf(t2))}.`,
          `Doubling the given time, or adding it to the vertex time, ignores the symmetry about the vertex.`);
        const wrongs = [[dec(tv + t1), "mn-quad-add-vertex"], [dec(2 * t1), "mn-quad-double-time"], [r2, "mn-quad-root-not-vertex"], [tv, "mn-quad-vertex-time"]];
        const ok = wrongs.filter(w => w[0] !== t2 && w[0] > 0).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d: "hard", topic: QD, hint: H, ctx: c.id + "-again", stem, key: fmt(t2), answer: t2, ex: exs, wrongs: ok });
      }
      // Area (medium) and revenue (hard) models.
      if (d === "easy") return null;
      if (d === "medium") {
        const P = rstep(40, 200, 4);
        const half = P / 2, side = P / 4, area = side * side;
        const c = choose([{ id: "garden", w: "a rectangular garden", f: "fencing", u: "meters" }, { id: "pen", w: "a rectangular dog run", f: "fencing", u: "feet" }, { id: "frame", w: "a rectangular picture frame", f: "wood trim", u: "inches" }, { id: "bed", w: "a rectangular flower bed", f: "edging", u: "feet" }]);
        if (!isInt(side)) return null;
        const stem = `A gardener has ${P} ${c.u} of ${c.f} for the border of ${c.w}. If the width is w ${c.u}, the area A, in square ${c.u}, is A(w) = w(${half} − w). What is the greatest possible area, in square ${c.u}?`;
        const exs = ex(`A(w) = w(${half} − w) is a downward parabola with zeros at 0 and ${half}; its maximum is halfway between them.`,
          `w = ${half}/2 = ${side}, so A = ${side}(${half} − ${side}) = ${area}.`,
          `w = ${side - 1} gives ${(side - 1) * (half - side + 1)} and w = ${side + 1} gives the same, both less than ${area}.`,
          `${side} is the best width, not the area; and ${half} × ${half} would need a width of ${half} and a length of ${half}, which uses twice the ${c.f}.`);
        const wrongs = [[side, "mn-quad-x-not-y"], [half * half, "mn-quad-half-squared"], [half * side, "mn-quad-one-side"], [P * side, "mn-quad-perimeter-times"], [P, "mn-quad-perimeter-not-area"], [(side - 1) * (half - side + 1), "mn-quad-near-width"]];
        const ok = wrongs.filter(w => w[0] !== area).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d: "medium", topic: QD, hint: H, ctx: c.id, stem, key: fmt(area), answer: area, ex: exs, wrongs: ok });
      }
      const p0 = rstep(8, 20, 1), n0 = rstep(200, 600, 20), k = choose([5, 10, 15, 20, 25]);
      // R(x) = (p0 + x)(n0 − kx): vertex at x = (n0/k − p0)/2
      const xv = dec((n0 / k - p0) / 2);
      if (!isInt(xv) || xv <= 0) return null;
      const price = p0 + xv, Rv = (p0 + xv) * (n0 - k * xv);
      const c = choose([{ id: "theater", s: "A community theater", sells: "tickets", u: "ticket" }, { id: "cafe", s: "A school cafe", sells: "smoothies a week", u: "smoothie" }, { id: "gym", s: "A climbing gym", sells: "day passes a month", u: "day pass" }, { id: "museum", s: "A museum", sells: "audio-guide rentals a week", u: "rental" }]);
      const stem = `${c.s} sells ${n0} ${c.sells} at $${p0} each. For each $1 increase in the price, it expects to sell ${k} fewer. The revenue R, in dollars, after an increase of x dollars is R(x) = (${p0} + x)(${n0} − ${k}x). To earn the greatest revenue, what price, in dollars, should it charge for each ${c.u}?`;
      const exs = ex(`The revenue is a downward parabola in x; its maximum is halfway between its zeros. Then add the increase to the original price.`,
        `The zeros are x = −${p0} and x = ${n0 / k}, so the vertex is at x = (−${p0} + ${n0 / k})/2 = ${xv}. The price is $${p0} + $${xv} = $${price}.`,
        `R(${xv}) = ${price} × ${n0 - k * xv} = ${fmt(Rv)}; R(${xv - 1}) and R(${xv + 1}) are both ${fmt((price - 1) * (n0 - k * (xv - 1)))}, lower.`,
        `${xv} is the best increase, not the price; and ${fmt(Rv)} is the revenue itself.`);
      const wrongs = [[xv, "mn-quad-increase-not-price"], [n0 / k, "mn-quad-root-not-vertex"], [dec(n0 / k / 2), "mn-quad-half-root"], [p0 + n0 / k, "mn-quad-price-at-root"]];
      const ok = wrongs.filter(w => w[0] !== price && w[0] > 0).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d: "hard", topic: QD, hint: H, ctx: c.id, stem, key: fmt(price), answer: price, ex: exs, wrongs: ok });
    },
  });

  // ── M6 Nonlinear systems ──────────────────────────────────────────────────
  add({
    name: "nonlin-system", seed: 20261143, topic: QD, targets: { easy: 0, medium: 30, hard: 110 }, typedShare: 0.35,
    gen(d, wantTyped) {
      const H = "mn-nonlin-system";
      const kind = d === "medium" ? "points" : choose(["points", "param", "param", "sum", "xy"]);
      if (kind === "points") {
        // y = x² + px + q and y = mx + n meet at x = r1, r2.
        const r1 = U.ri(-5, 5), r2 = U.ri(-5, 5);
        if (r1 === r2) return null;
        const m = U.ri(-4, 4), n = U.ri(-6, 6);
        // x² + (p − m)x + (q − n) = (x − r1)(x − r2)
        const p = m - (r1 + r2), q = n + r1 * r2;
        const line = (x) => m * x + n;
        const P = (x, y) => `(${fmt(x)}, ${fmt(y)})`;
        const key = `${P(Math.min(r1, r2), line(Math.min(r1, r2)))} and ${P(Math.max(r1, r2), line(Math.max(r1, r2)))}`;
        const par = `y = ${terms([[1, "x²"], [p, "x"], [q, ""]])}`, ln = `y = ${terms([[m, "x"], [n, ""]])}`;
        if (m === 0 && n === 0) return null;
        const wrongs = [[P(r1, line(r1)) + " only", "mn-nls-one-root"], [`${P(-Math.max(r1, r2), line(-Math.max(r1, r2)))} and ${P(-Math.min(r1, r2), line(-Math.min(r1, r2)))}`, "mn-nls-sign"],
          [`${P(line(Math.min(r1, r2)), Math.min(r1, r2))} and ${P(line(Math.max(r1, r2)), Math.max(r1, r2))}`, "mn-nls-swap"]];
        if (wrongs.some(w => w[0] === key)) return null;
        const stem = `In the xy-plane, the graphs of  ${par}  and  ${ln}  intersect. What are all the points of intersection?`;
        return mc({ d, topic: QD, hint: H, stem, key, wrongs,
          ex: ex(`Set the two expressions for y equal, solve the quadratic, then find y from either equation.`,
            `${terms([[1, "x²"], [p, "x"], [q, ""]])} = ${terms([[m, "x"], [n, ""]])} gives ${terms([[1, "x²"], [p - m, "x"], [q - n, ""]])} = 0, which factors as ${r1 === 0 ? "x" : "(x " + sg(-r1) + ")"}${r2 === 0 ? "x" : "(x " + sg(-r2) + ")"} = 0: x = ${fmt(r1)} or x = ${fmt(r2)}. The line gives the y-values.`,
            `each point satisfies both equations; for example, x = ${fmt(r1)} gives y = ${fmt(line(r1))} in both.`,
            `A quadratic equal to a line can have two solutions; stopping after one misses a point.`) });
      }
      if (kind === "param") {
        // y = x² + bx + k and y = mx + n meet at exactly one point: k = n + (b − m)²/4.
        const bb = 2 * U.ri(-5, 5), m = U.ri(-4, 4), n = U.ri(-8, 8);
        if (bb === m || (bb - m) % 2 !== 0) return null;
        const k = n + (bb - m) * (bb - m) / 4;
        const par = `y = ${terms([[1, "x²"], [bb, "x"]])} + k`, ln = m === 0 ? `y = ${fmt(n)}` : `y = ${terms([[m, "x"], [n, ""]])}`;
        const stem = `In the xy-plane, the graphs of  ${par}  and  ${ln}  intersect at exactly one point, where k is a constant. What is the value of k?`;
        const exs = ex(`Substitute the line into the parabola and require the resulting quadratic to have exactly one solution (discriminant 0).`,
          `x² ${sg(bb)}x + k = ${terms([[m, "x"], [n, ""]])} gives x² ${sg(bb - m)}x + (k ${sg(-n)}) = 0. The discriminant ${pn(bb - m)}² − 4(k ${sg(-n)}) = 0 gives k ${sg(-n)} = ${(bb - m) * (bb - m) / 4}, so k = ${fmt(k)}.`,
          `with k = ${fmt(k)}, the equation is (x ${sg((bb - m) / 2)})² = 0, a single solution x = ${fmt(-(bb - m) / 2)}.`,
          `Forgetting to move the line's terms across (or moving them with the wrong sign) is the usual error.`);
        const wrongs = [[(bb - m) * (bb - m) / 4, "mn-nls-forgot-line"], [(bb - m) * (bb - m) / 4 - n, "mn-nls-line-sign"], [n + bb * bb / 4, "mn-nls-ignore-slope"], [n + (bb - m) * (bb - m), "mn-disc-no-4"]];
        const ok = wrongs.filter(w => w[0] !== k).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: QD, hint: H, stem, key: fmt(k), answer: k, ex: exs, wrongs: ok });
      }
      if (kind === "sum") {
        // Tangent line: y = x² + px + q and y = mx + n touch at x0; ask x0 + y0.
        const x0 = U.ri(-4, 5), m = U.ri(-4, 4), n = U.ri(-6, 6);
        const p = m - 2 * x0, q = n + x0 * x0;
        const y0 = m * x0 + n;
        const stem = `The system  y = ${terms([[1, "x²"], [p, "x"], [q, ""]])}  and  y = ${terms([[m, "x"], [n, ""]])}  has exactly one solution, (x, y). What is the value of x + y?`.replace("y = 0x", "y = ");
        if (m === 0 && n === 0) return null;
        const exs = ex(`Set the expressions equal and solve; the quadratic will be a perfect square.`,
          `x² ${sg(p - m)}x ${sg(q - n)} = 0 is (x ${sg(-x0)})² = 0, so x = ${fmt(x0)}, and y = ${co(m)}(${fmt(x0)}) ${sg(n)} = ${fmt(y0)}. Then x + y = ${fmt(x0 + y0)}.`,
          `the parabola at x = ${fmt(x0)} gives ${fmt(x0 * x0 + p * x0 + q)}, the same y.`,
          `Stopping at x, or at y, answers only part of the question.`);
        const wrongs = [[x0, "mn-sys-one-var"], [y0, "mn-sys-one-var"], [-x0 + (m * -x0 + n), "mn-nls-sign"]];
        const ok = wrongs.filter(w => w[0] !== x0 + y0).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: QD, hint: H, stem, key: fmt(x0 + y0), answer: x0 + y0, ex: exs, wrongs: ok });
      }
      // xy: xy = P and x − y = D with positive solution; ask x + y.
      const y = U.ri(4, 11), D = U.ri(2, 7), x = y + D, P = x * y;
      const stem = `If xy = ${P} and x − y = ${D}, where x > 0 and y > 0, what is the value of x + y?`;
      const exs = ex(`Substitute x = y + ${D} into xy = ${P} and solve the quadratic in y; keep the positive solution.`,
        `(y + ${D})y = ${P} gives y² + ${co(D)}y − ${P} = 0, so (y − ${y})(y + ${x}) = 0 and y = ${y}. Then x = ${x} and x + y = ${x + y}.`,
        `${x} × ${y} = ${P} and ${x} − ${y} = ${D}.`,
        `(x + y)² = (x − y)² + 4xy = ${D * D} + ${4 * P} = ${(x + y) * (x + y)}, another route to ${x + y}; forgetting the 4 gives a wrong value.`);
      const wrongs = [[Math.sqrt(D * D + P) % 1 === 0 ? Math.sqrt(D * D + P) : null, "mn-nls-forgot-4"], [x, "mn-sys-one-var"], [P + D, "mn-nls-add-given"], [y, "mn-sys-one-var"]];
      const ok = wrongs.filter(w => w[0] !== null && w[0] !== x + y).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: QD, hint: H, ctx: "xy", stem, key: fmt(x + y), answer: x + y, ex: exs, wrongs: ok });
    },
  });

  // ── M8 Discriminant and parameters ────────────────────────────────────────
  add({
    name: "disc-param", seed: 20261144, topic: QD, targets: { easy: 0, medium: 20, hard: 120 }, typedShare: 0.3,
    gen(d, wantTyped) {
      const H = "mn-disc";
      const v = choose(["x", "x", "x", "t", "z"]);
      const kind = d === "medium" ? "count" : choose(["couldC", "oneK", "oneB", "range", "couldA"]);
      if (kind === "couldC" && ri(0, 1) === 0) {
        // Two real solutions and c > 0: 0 < c < b²/4, so the key is inside the range of the choices.
        const b = 2 * U.ri(2, 7) * choose([1, -1]), crit = b * b / 4;
        const key = U.ri(1, crit - 1);
        const stem = `The equation  ${v}² ${sg(b)}${v} + c = 0,  where c is a positive constant, has two distinct real solutions. Which of the following could be the value of c?`;
        const wrongs = [[crit, "mn-disc-equal"], [crit + choose([1, 3, 5]), "mn-disc-none"], [-key, "mn-disc-condition"], [b * b, "mn-disc-no-4-value"]];
        return mc({ d, topic: QD, hint: H, stem, key: fmt(key), wrongs: wrongs.filter(w => w[0] !== key).map(w => [fmt(w[0]), w[1]]),
          ex: ex(`Two distinct real solutions means the discriminant b² − 4ac is positive.`,
            `${pn(b)}² − 4c > 0 gives c < ${crit}, and c must also be positive, so 0 < c < ${crit}. Only ${key} is in that range.`,
            `with c = ${key}, the discriminant is ${b * b} − ${4 * key} = ${b * b - 4 * key} > 0.`,
            `c = ${crit} gives a discriminant of exactly 0 (one solution), and any larger value gives none.`) });
      }
      if (kind === "couldC") {
        // x² + bx + c = 0 has no real solutions; which could be c?  c > b²/4.
        const b = 2 * U.ri(1, 7) * choose([1, -1]), crit = b * b / 4;
        const key = crit + choose([1, 2, 3, 5]);
        const stem = `The equation  ${v}² ${sg(b)}${v} + c = 0  has no real solutions, where c is a constant. Which of the following could be the value of c?`;
        const wrongs = [[crit, "mn-disc-equal"], [crit - choose([1, 2, 4]), "mn-disc-two"], [-key, "neg"], [0, "mn-disc-two"]];
        const exs = ex(`No real solutions means the discriminant b² − 4ac is negative.`,
          `${pn(b)}² − 4(1)(c) < 0 gives ${b * b} − 4c < 0, so c > ${crit}. Of the choices, only ${key} is greater than ${crit}.`,
          `with c = ${key}, the discriminant is ${b * b} − ${4 * key} = ${fmt(b * b - 4 * key)} < 0.`,
          `c = ${crit} makes the discriminant exactly 0, which gives one solution, not none.`);
        return mc({ d, topic: QD, hint: H, stem, key: fmt(key), wrongs: wrongs.filter(w => w[0] !== key).map(w => [fmt(w[0]), w[1]]), ex: exs });
      }
      if (kind === "oneK") {
        // k·x² + b·x + c = 0 has exactly one solution: k = b²/(4c).
        const c = U.ri(1, 6), b = U.ri(2, 12) * choose([1, -1]);
        const k = b * b / (4 * c);
        if (!isInt(k) && !isInt(k * 4)) return null;
        const stem = `In the equation  k${v}² ${sg(b)}${v} + ${c} = 0,  k is a nonzero constant. The equation has exactly one solution. What is the value of k?`;
        const exs = ex(`A quadratic has exactly one solution when its discriminant is 0.`,
          `${pn(b)}² − 4(k)(${c}) = 0 gives ${b * b} = ${4 * c}k, so k = ${fr(b * b, 4 * c)}.`,
          `with k = ${fr(b * b, 4 * c)}, the discriminant is ${b * b} − ${b * b} = 0.`,
          `Leaving out the 4 (or the ${c}) in 4ac is the usual slip.`);
        const wrongs = [[fr(b * b, c), "mn-disc-no-4"], [fr(-b * b, 4 * c), "mn-disc-sign"], [fr(b * b, 4), "mn-disc-no-c"]];
        return either(wantTyped, { d, topic: QD, hint: H, stem, key: fr(b * b, 4 * c), answer: [b * b, 4 * c], ex: exs, wrongs: wrongs.filter(w => w[0] !== fr(b * b, 4 * c)) });
      }
      if (kind === "oneB") {
        // Non-monic: a·v² + k·v + c with a·c a perfect square (k = 2am when c = a·m²).
        const a = choose([2, 3, 5, 6]), m0 = U.ri(1, 6) * choose([1, 2]), c = a * m0 * m0;
        if (c > 150) return null;
        const kpos = 2 * a * m0;
        const stem = `The equation  ${a}${v}² + k${v} + ${c} = 0  has exactly one real solution, where k is a positive constant. What is the value of k?`;
        const exs = ex(`Exactly one solution means the discriminant is 0: k² − 4(${a})(${c}) = 0.`,
          `k² = ${4 * a * c}, and k is positive, so k = ${kpos}.`,
          `${a}${v}² + ${kpos}${v} + ${c} = ${a}(${v} + ${m0})², a perfect square with the single solution ${v} = −${m0}.`,
          `k² = ${4 * a * c} has two roots, ±${kpos}; the question asks for the positive one. Leaving out a in 4ac gives √${4 * c}.`);
        const wrongs = [[Math.sqrt(4 * c) % 1 === 0 ? Math.sqrt(4 * c) : null, "mn-disc-no-a"], [4 * a * c, "mn-nosqrt"], [2 * Math.sqrt(a * c), "mn-disc-no-2"], [a * c, "mn-disc-const"], [kpos / 2, "mn-disc-no-2"]].filter(w => w[0] !== null);
        return either(wantTyped, { d, topic: QD, hint: H, stem, key: fmt(kpos), answer: kpos, ex: exs, wrongs: wrongs.filter(w => w[0] !== kpos).map(w => [fmt(w[0]), w[1]]) });
      }
      if (kind === "range") {
        const b = 2 * U.ri(1, 6) * choose([1, -1]), crit = b * b / 4;
        const want = choose(["two", "none"]);
        const key = want === "two" ? `k < ${crit}` : `k > ${crit}`;
        const stem = `For which values of the constant k does the equation  ${v}² ${sg(b)}${v} + k = 0  have ${want === "two" ? "two distinct real solutions" : "no real solutions"}?`;
        const wrongs = [[want === "two" ? `k > ${crit}` : `k < ${crit}`, "mn-disc-dir"], [`k = ${crit}`, "mn-disc-equal"], [want === "two" ? `k ≤ ${crit}` : `k ≥ ${crit}`, "mn-disc-includes-equal"], [want === "two" ? `k ≥ ${b * b}` : `k ≤ ${b * b}`, "mn-disc-no-4-dir"]];
        return mc({ d, topic: QD, hint: H, stem, key, wrongs: wrongs.filter(w => w[0] !== key),
          ex: ex(`Two real solutions need b² − 4ac > 0; none need b² − 4ac < 0.`,
            `${pn(b)}² − 4k ${want === "two" ? ">" : "<"} 0 gives ${b * b} ${want === "two" ? ">" : "<"} 4k, so ${key}.`,
            `k = ${crit} gives discriminant 0 (one solution), the boundary between the two cases.`,
            `Dividing ${b * b} by 4 is easy to forget, and the inequality direction flips the answer.`) });
      }
      if (kind === "couldA" && ri(0, 1) === 0) {
        // Two real solutions and a < 0: crit < a < 0, so the key is inside the range of the choices.
        const b = U.ri(4, 12), c = -U.ri(1, 4);
        const crit = -b * b / (4 * Math.abs(c));
        const lo = Math.floor(crit) + 1;
        if (lo > -1) return null;
        const key = U.ri(lo, -1);
        const stem = `The equation  a${v}² + ${b}${v} − ${Math.abs(c)} = 0,  where a is a negative constant, has two distinct real solutions. Which of the following could be the value of a?`;
        const wrongs = [[Math.floor(crit) - choose([1, 2, 3]), "mn-disc-none"], [isInt(crit) ? crit : null, "mn-disc-equal"], [Math.abs(key), "mn-disc-condition"], [-b * b, "mn-disc-no-4-value"]];
        const okw = wrongs.filter(w => w[0] !== null && w[0] !== key).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return mc({ d, topic: QD, hint: H, stem, key: fmt(key), wrongs: okw,
          ex: ex(`Two distinct real solutions means b² − 4ac > 0.`,
            `${b * b} − 4(a)(−${Math.abs(c)}) > 0 gives ${b * b} + ${4 * Math.abs(c)}a > 0, so a > ${fr(-b * b, 4 * Math.abs(c))}; with a < 0, the possible values are between ${fr(-b * b, 4 * Math.abs(c))} and 0. Only ${fmt(key)} is.`,
            `with a = ${fmt(key)}, the discriminant is ${b * b} ${sg(4 * Math.abs(c) * key)} = ${fmt(b * b + 4 * Math.abs(c) * key)} > 0.`,
            `A value of a that is too negative makes −4ac outweigh b², which leaves no real solutions.`) });
      }
      if (kind === "couldA") {
        // a·x² + b·x + c = 0 has no real solution; which could be a?  b² − 4ac < 0.
        const b = U.ri(2, 10), c = -U.ri(1, 6);
        // b² − 4ac < 0 with c < 0: b² + 4|c|a < 0 → a < −b²/(4|c|)
        const crit = -b * b / (4 * Math.abs(c));
        const key = Math.floor(crit) - choose([1, 2]);
        const stem = `The equation  a${v}² + ${b}${v} − ${Math.abs(c)} = 0  has no real solutions, where a is a constant. Which of the following could be the value of a?`;
        const wrongs = [[Math.abs(key), "mn-disc-sign"], [isInt(crit) ? crit : Math.ceil(crit), isInt(crit) ? "mn-disc-equal" : "mn-disc-two"], [Math.ceil(crit) + 2, "mn-disc-two"], [-key * 2 > 0 ? 1 : 2, "mn-disc-two"]];
        const exs = ex(`No real solutions means b² − 4ac < 0.`,
          `${b * b} − 4(a)(−${Math.abs(c)}) < 0 gives ${b * b} + ${4 * Math.abs(c)}a < 0, so a < ${fr(-b * b, 4 * Math.abs(c))}. Only ${fmt(key)} is in that range.`,
          `with a = ${fmt(key)}, the discriminant is ${b * b} ${sg(4 * Math.abs(c) * key)} = ${fmt(b * b + 4 * Math.abs(c) * key)}, which is negative.`,
          `Because c is negative, −4ac has the same sign as a; dropping that minus sign gives positive values of a, which make two solutions.`);
        const okw = wrongs.filter(w => w[0] !== key).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return mc({ d, topic: QD, hint: H, stem, key: fmt(key), wrongs: okw, ex: exs });
      }
      // count (medium): how many real solutions? typed answer.
      // The answer is spread evenly over 0, 1 and 2 (a perfect square for 1).
      const want = choose([0, 1, 2]);
      let a = U.ri(1, 5) * choose([1, -1]), b = U.ri(-9, 9), c = U.ri(-9, 9);
      if (want === 1) { const p = U.ri(1, 3), q = U.ri(-7, 7); a = p * p * choose([1, -1]); b = 2 * Math.sign(a) * p * q; c = Math.sign(a) * q * q; }
      if (want === 0) { const sgn = choose([1, -1]); a = U.ri(1, 5) * sgn; c = U.ri(1, 9) * sgn; const lim = Math.floor(Math.sqrt(4 * a * c - 1)); b = U.ri(-lim, lim); }
      if (c === 0) return null;
      const D = b * b - 4 * a * c;
      if ((D > 0 ? 2 : D === 0 ? 1 : 0) !== want) return null;
      const n = D > 0 ? 2 : D === 0 ? 1 : 0;
      const stem = `How many distinct real solutions does the equation  ${terms([[a, v + "²"], [b, v], [c, ""]])} = 0  have?`;
      return typed({ d, topic: QD, hint: H, stem, answer: n,
        ex: ex(`The discriminant b² − 4ac decides it: positive gives 2, zero gives 1, negative gives 0.`,
          `b² − 4ac = ${pn(b)}² − 4(${fmt(a)})(${fmt(c)}) = ${b * b} ${sg(-4 * a * c)} = ${fmt(D)}, so there ${n === 1 ? "is" : "are"} ${n} real solution${n === 1 ? "" : "s"}.`,
          n === 2 ? `the quadratic formula gives two different values because √${fmt(D)} is a real, nonzero number.` : n === 1 ? `the quadratic formula gives one value, −b/(2a).` : `√(${fmt(D)}) isn't a real number, so the quadratic formula gives no real values.`,
          `Watch the sign of −4ac: with ${a * c < 0 ? "a and c of opposite signs, −4ac is positive" : "a and c of the same sign, −4ac is negative"}.`) });
    },
  });

  // ── M9 Completing the square ─────────────────────────────────────────────
  add({
    name: "complete-square", seed: 20261145, topic: QD, targets: { easy: 0, medium: 40, hard: 70 }, typedShare: 0.4,
    gen(d, wantTyped) {
      const H = "mn-complete-square";
      const v = choose(["x", "x", "t", "n"]);
      const kind = d === "medium" ? "monic" : choose(["lead", "lead", "solve", "monicA"]);
      if (kind === "monic" || kind === "monicA") {
        const h = U.ri(1, 9) * choose([1, -1]), c = U.ri(-20, 30);
        const b = 2 * h, kk = c - h * h;
        if (kk === 0) return null;
        const askA = kind === "monicA";
        const stem = `The expression  ${terms([[1, v + "²"], [b, v], [c, ""]])}  can be written as  (${v} + a)² + b  for all values of ${v}, where a and b are constants. What is the value of ${askA ? "a + b" : "b"}?`;
        const key = askA ? h + kk : kk;
        const exs = ex(`Half the ${v}-coefficient goes in the parentheses; then subtract its square to keep the expression the same.`,
          `a = ${fmt(b)}/2 = ${fmt(h)}, and (${v} ${sg(h)})² = ${terms([[1, v + "²"], [b, v], [h * h, ""]])}, so b = ${fmt(c)} − ${h * h} = ${fmt(kk)}${askA ? `, and a + b = ${fmt(h + kk)}` : ""}.`,
          `(${v} ${sg(h)})² ${sg(kk)} expands to ${terms([[1, v + "²"], [b, v], [c, ""]])}.`,
          `Subtracting ${Math.abs(b)} (the coefficient) or ${b * b} (its square) instead of ${h * h} (the square of half of it) is the common slip.`);
        const err = (kv) => (askA ? h + kv : kv);
        const wrongs = [[err(c - b * b), "mn-cs-no-half"], [err(c + h * h), "mn-cs-add"], [err(c - Math.abs(b)), "mn-cs-subtract-b"], [err(h * h), "mn-cs-square-only"]];
        const ok = wrongs.filter(w => w[0] !== key).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d: kind === "monicA" ? "hard" : d, topic: QD, hint: H, stem, key: fmt(key), answer: key, ex: exs, wrongs: ok });
      }
      if (kind === "lead") {
        const a = choose([2, 3, 4, 5, -2, -3]), h = U.ri(1, 6) * choose([1, -1]), c = U.ri(-15, 25);
        const b = -2 * a * h, kk = c - a * h * h;
        const stem = `The expression  ${terms([[a, v + "²"], [b, v], [c, ""]])}  is equivalent to  ${co(a)}(${v} − h)² + k,  where h and k are constants. What is the value of k?`;
        const exs = ex(`Factor ${fmt(a)} out of the ${v}-terms, complete the square inside, and remember that whatever you add inside is multiplied by ${fmt(a)}.`,
          `${terms([[a, v + "²"], [b, v]])} = ${co(a)}(${terms([[1, v + "²"], [-2 * h, v]])}) = ${fmt(a)}[(${v} ${sg(-h)})² − ${h * h}] = ${co(a)}(${v} ${sg(-h)})² ${sg(-a * h * h)}. Then k = ${fmt(-a * h * h)} ${sg(c)} = ${fmt(kk)}.`,
          `at ${v} = ${fmt(h)}, where (${v} − h)² = 0, the original expression is ${fmt(a * h * h)} ${sg(b * h)} ${sg(c)} = ${fmt(kk)}, the value of k.`,
          `Subtracting ${h * h} instead of ${fmt(a)} × ${h * h} = ${fmt(a * h * h)} forgets that the completed square is multiplied by ${fmt(a)}.`);
        const wrongs = [[c - h * h, "mn-cs-forgot-a"], [c + a * h * h, "mn-cs-add"], [c - a * 4 * h * h, "mn-cs-no-half"], [c, "mn-cs-c-as-k"]];
        const ok = wrongs.filter(w => w[0] !== kk).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: QD, hint: H, stem, key: fmt(kk), answer: kk, ex: exs, wrongs: ok });
      }
      // solve: x² + bx = c with irrational roots −h ± m√s
      const h = U.ri(1, 6) * choose([1, -1]), m = choose([1, 2, 3]), s = choose([2, 3, 5, 6, 7]);
      const c = m * m * s - h * h;
      if (c === 0) return null;
      const b = 2 * h;
      const rad = (mm) => (mm === 1 ? `√${s}` : `${mm}√${s}`);
      const key = `${v} = ${fmt(-h)} ± ${rad(m)}`;
      const stem = `What are the solutions to the equation  ${terms([[1, v + "²"], [b, v]])} = ${fmt(c)}?`;
      const wrongs = [[`${v} = ${fmt(h)} ± ${rad(m)}`, "mn-cs-sign-h"], [`${v} = ${fmt(-h)} ± ${m * m * s}`, "mn-cs-no-root"], [`${v} = ${fmt(-b)} ± ${rad(m)}`, "mn-cs-no-half-h"]];
      if (c > 0 && Math.sqrt(c) % 1 !== 0) wrongs.push([`${v} = ${fmt(-h)} ± √${c}`, "mn-cs-forgot-add"]);
      return mc({ d, topic: QD, hint: H, stem, key, wrongs,
        ex: ex(`Complete the square: add (half the ${v}-coefficient)² to both sides, then take square roots.`,
          `Adding ${h * h}: ${terms([[1, v + "²"], [b, v], [h * h, ""]])} = ${fmt(c + h * h)}, so (${v} ${sg(h)})² = ${m * m * s}. Then ${v} ${sg(h)} = ±√${m * m * s} = ±${rad(m)}, and ${key}.`,
          `(${fmt(-h)} + ${rad(m)})² ${(b) < 0 ? "−" : "+"} ${co(Math.abs(b))}(${fmt(-h)} + ${rad(m)}) simplifies to ${fmt(c)}.`,
          `The ${h * h} must be added to both sides; adding it only on the left changes the equation.`) });
    },
  });

  return { fams };
};
