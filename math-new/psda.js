/*
 * Problem-Solving and Data Analysis families (brief P1, P2, P3, P4, P5, P6 and
 * the ratio-parts / stat-mean rewrites). Template author: xp-content-author,
 * 2026-11-20. Original templates written from the skill statements; contexts
 * from the brief's lists R, P, D and T plus new ones. Topics: statistics,
 * ratios, percentages, data-displays (figure items). Domain: PSDA.
 */
"use strict";

module.exports = function (U) {
  const { ri, choose, shuf, fmt, money, fr, co, ex, mc, typed, either, rstep, isInt, dec } = U;
  const ST = "statistics", RA = "ratios", PC = "percentages", DD = "data-displays";
  const fams = [];
  const add = (f) => fams.push(Object.assign({ domain: "Problem-Solving and Data Analysis" }, f));
  const tail = (l) => (l.length > 1 ? [l[0]].concat(shuf(l.slice(1))) : l);
  const pct = (x) => fmt(x) + "%";

  // ── P1 Inference from a sample: margin of error ───────────────────────────
  const MOE = [
    { id: "compost", pop: "households in a city", popN: [30000, 90000, 1000], unit: "households", trait: "compost food waste", all: "all the city's households", other: "households in every city in the country" },
    { id: "bike", pop: "students at a large high school", popN: [1800, 3600, 100], unit: "students", trait: "bike to school at least once a week", all: "all the students at the school", other: "high school students in the state" },
    { id: "park", pop: "registered voters in a county", popN: [60000, 200000, 5000], unit: "voters", trait: "support building a new park", all: "all the county's registered voters", other: "voters in every county" },
    { id: "library", pop: "library card holders in a town", popN: [8000, 30000, 1000], unit: "card holders", trait: "borrowed an e-book in the past month", all: "all the town's library card holders", other: "library card holders in every town" },
    { id: "remote", pop: "employees of a large company", popN: [5000, 20000, 500], unit: "employees", trait: "work from home at least one day a week", all: "all the company's employees", other: "employees of every company in the region" },
    { id: "news", pop: "teenagers in a city", popN: [20000, 60000, 1000], unit: "teenagers", trait: "read the news every day", all: "all the city's teenagers", other: "teenagers in the whole country" },
    { id: "drip", pop: "farms in a state", popN: [4000, 12000, 500], unit: "farms", trait: "use drip irrigation", all: "all the farms in the state", other: "farms in every state" },
    { id: "museum", pop: "visitors to a science museum this year", popN: [40000, 120000, 5000], unit: "visitors", trait: "plan to visit again", all: "all this year's visitors to the museum", other: "visitors to every museum" },
    { id: "transit", pop: "commuters in a metro area", popN: [100000, 400000, 10000], unit: "commuters", trait: "use public transit most days", all: "all the metro area's commuters", other: "commuters in every metro area" },
  ];
  add({
    name: "moe", seed: 20261160, topic: ST, targets: { easy: 0, medium: 60, hard: 70 }, typedShare: 0.15,
    gen(d, wantTyped) {
      const H = "mn-moe";
      const c = choose(MOE);
      const N = rstep(...c.popN), n = choose([200, 250, 300, 400, 500, 600, 800, 1000, 1200]), p = U.ri(12, 78), m = choose([2, 3, 4, 5, 6]);
      if (n >= N / 4) return null;
      const intro = `A random sample of ${fmt(n)} of the ${fmt(N)} ${c.pop.replace(/^(\w+)/, "$1")} was surveyed. Of those surveyed, ${p}% said they ${c.trait}, and the margin of error for this estimate is ${m} percentage points.`;
      // Round 5 (2026-11-21): "which change gives a smaller margin" is medium; hard asks the sample
      // size for a target margin (the margin shrinks with the square root of n).
      // Round 6: "best estimate of the number" (one multiplication) is retired from medium.
      const kind = d === "medium" ? choose(["concl", "concl2", "plaus", "reduce"]) : choose(["resize", "compare", "compare"]);
      if (kind === "concl" || kind === "concl2") {
        const lo = p - m, hi = p + m;
        const key = `It is plausible that between ${lo}% and ${hi}% of ${c.all} ${c.trait}.`;
        const wrongs = [[`Exactly ${p}% of ${c.all} ${c.trait}.`, "mn-moe-exact"], [`Between ${lo}% and ${hi}% of the ${fmt(n)} ${c.unit} in the sample ${c.trait}.`, "mn-moe-sample"],
          [`It is plausible that between ${lo}% and ${hi}% of ${c.other} ${c.trait}.`, "mn-moe-overreach"]];
        if (kind === "concl2") wrongs[0] = [`At least ${lo}% and at most ${hi}% of ${c.all} are certain to ${c.trait}.`, "mn-moe-certain"];
        return mc({ d, topic: ST, hint: H, ctx: c.id, stem: `${intro} Which conclusion is most appropriate?`, key, wrongs,
          ex: ex(`A margin of error gives a range of plausible values for the population percent, centered on the sample percent; it applies to the population the sample was drawn from.`,
            `${p}% ± ${m} percentage points gives ${lo}% to ${hi}%, a plausible range for ${c.all}.`,
            `the sample was drawn at random from ${c.pop}, so the estimate is about that group, not a wider one.`,
            `The sample percent is exactly ${p}%; it is the population percent that is uncertain, and only plausibly in the range, not certainly.`) });
      }
      if (kind === "plaus") {
        const lo = p - m, hi = p + m;
        const keyV = choose([lo + 1, hi - 1, p + 1, p - 1].filter(v => v !== p));
        const wrongs = [[hi + choose([1, 2, 3]), "mn-moe-outside"], [lo - choose([1, 2, 3]), "mn-moe-outside"], [m, "mn-moe-value"], [p + 2 * m, "mn-moe-double"]];
        return mc({ d, topic: ST, hint: H, ctx: c.id + "-p", stem: `${intro} Based on the survey, which of the following is a plausible value for the percent of ${c.all} ${c.unit === "farms" ? "that" : "who"} ${c.trait}?`, key: pct(keyV), wrongs: wrongs.filter(w => w[0] !== keyV && w[0] > 0).map(w => [pct(w[0]), w[1]]),
          ex: ex(`Plausible values are within the margin of error of the sample percent.`,
            `${p}% ± ${m} gives ${lo}% to ${hi}%; ${keyV}% is in that range.`,
            `each other choice is outside ${lo}%–${hi}%.`,
            `The margin of error (${m}) is not itself a percent of the population, and it is added once, not twice.`) });
      }
      if (kind === "estimate") {
        const est = Math.round(p / 100 * N);
        const wrongs = [[Math.round(p / 100 * n), "mn-moe-count"], [Math.round(m / 100 * N), "mn-moe-value"], [Math.round((p + m) / 100 * N), "mn-moe-bound"], [Math.round((p - m) / 100 * N), "mn-moe-bound"]];
        return either(wantTyped, { d, topic: ST, hint: H, ctx: c.id + "-e", stem: `${intro} Based on the survey, which of the following is the best estimate of the number of the ${fmt(N)} ${c.unit} ${c.unit === "farms" ? "that" : "who"} ${c.trait}?`, key: fmt(est), answer: est, wrongs: wrongs.map(w => [fmt(w[0]), w[1]]),
          ex: ex(`Apply the sample percent to the whole population; the margin of error describes the uncertainty around that estimate.`,
            `${p}% of ${fmt(N)} is ${dec(p / 100)} × ${fmt(N)} = ${fmt(est)}.`,
            `the estimate is about ${Math.round(p / 10) * 10}% of the population, matching the survey.`,
            `${fmt(Math.round(p / 100 * n))} is the count in the sample, not in the whole population.`) });
      }
      if (kind === "reduce") {
        const key = `Survey a random sample of ${fmt(2 * n)} of the ${c.unit}.`;
        const wrongs = [[`Survey a random sample of ${fmt(n / 2)} of the ${c.unit}.`, "mn-moe-smaller"], [`Survey ${fmt(2 * n)} ${c.unit} ${c.unit === "farms" ? "whose owners volunteer" : "who volunteer"} to answer.`, "mn-moe-bias"], [`Survey the same ${fmt(n)} ${c.unit} again a month later.`, "mn-moe-repeat"]];
        return mc({ d, topic: ST, hint: H, ctx: c.id + "-r", stem: `${intro} The researchers want a smaller margin of error in a new survey of the same population. Which change would most likely produce one?`, key, wrongs,
          ex: ex(`The margin of error shrinks as the size of a random sample grows; it measures random sampling variation, not bias or rounding.`,
            `A larger random sample of ${c.pop} gives an estimate that varies less from sample to sample, so its margin of error is smaller.`,
            `quadrupling the sample size roughly halves the margin of error.`,
            `Volunteers don't form a random sample, so their answers can be biased; and asking the same people again adds no new information about the population.`) });
      }
      if (kind === "resize") {
        const k = choose([2, 2, 3]);
        const m2 = m / k;
        if (!isInt(m2 * 10)) return null;
        const key = k * k * n;
        const stem = `${intro} The researchers plan a new random sample from the same population and want a margin of error of about ${fmt(m2)} percentage point${m2 === 1 ? "" : "s"}, with the same level of confidence. About how many ${c.unit} should they survey?`;
        const wrongs = [[k * n, "mn-moe-linear-n"], [Math.round(n / k), "mn-moe-smaller"], [(k + 1) * n, "mn-moe-add-linear"], [(k * k + 1) * n, "mn-moe-add-sample"], [k * k * k * n, "mn-moe-cube"]];
        const ok = wrongs.filter(w => w[0] !== key && w[0] > 0 && w[0] < N).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: ST, hint: H, ctx: c.id + "-n", stem, key: fmt(key), answer: key, wrongs: ok,
          ex: ex(`For a random sample, the margin of error is roughly proportional to 1/√n: dividing the margin by k takes about k² times as many people.`,
            `${fmt(m)} ÷ ${fmt(m2)} = ${k}, so the sample must be about ${k}² = ${k * k} times as large: ${k * k} × ${fmt(n)} = ${fmt(key)}.`,
            `√(${fmt(key)}/${fmt(n)}) = ${k}, so the margin shrinks by a factor of ${k}.`,
            `Multiplying the sample size by ${k} cuts the margin only by a factor of √${k}; the margin depends on the square root of the sample size.`) });
      }
      // compare two groups (the gap is kept away from twice the margin, where the intervals just touch)
      const p1 = U.ri(30, 60), gap = choose([2, 3, 4, 6, 8, 12, 14]), p2 = p1 + gap, mm = choose([3, 4, 5]);
      if (Math.abs(gap - 2 * mm) < 2) return null;
      const overlap = gap < 2 * mm;
      const G = { compost: ["households in apartments", "households in houses"], bike: ["juniors", "seniors"], park: ["voters under 40", "voters 40 or older"], library: ["card holders under 30", "card holders 30 or older"], remote: ["full-time employees", "part-time employees"], news: ["teenagers aged 13 to 15", "teenagers aged 16 to 19"], drip: ["farms under 100 acres", "farms of 100 acres or more"], museum: ["first-time visitors", "returning visitors"], transit: ["commuters under 40", "commuters 40 or older"] }[c.id];
      const stem = `Two random samples were taken from the ${c.pop}: one of ${G[0]} and one of ${G[1]}. ${p1}% of the ${G[0]} and ${p2}% of the ${G[1]} said they ${c.trait}. Each estimate has a margin of error of ${mm} percentage points. Which conclusion is best supported?`;
      // Round 6: the same four statements every time, so only the interval comparison decides the key.
      const NOEV = `The data don't give convincing evidence that the percents differ for all ${G[0]} and all ${G[1]}.`;
      const HI2 = `The percent is likely higher for all ${G[1]} than for all ${G[0]}.`;
      const HI1 = `The percent is likely higher for all ${G[0]} than for all ${G[1]}.`;
      const EXACT = `Exactly ${gap} percentage points more of all ${G[1]} than ${G[0]} ${c.trait}.`;
      const key = overlap ? NOEV : HI2;
      const wrongs = overlap ? [[HI2, "mn-moe-overlap"], [HI1, "mn-moe-reverse"], [EXACT, "mn-moe-exact"]]
        : [[NOEV, "mn-moe-no-overlap"], [HI1, "mn-moe-reverse"], [EXACT, "mn-moe-exact"]];
      return mc({ d, topic: ST, hint: H, ctx: c.id + "-c", stem, key, wrongs,
        ex: ex(`Compare the two ranges of plausible values: if they overlap, the difference might be due to sampling alone.`,
          `The ranges are ${p1 - mm}%–${p1 + mm}% and ${p2 - mm}%–${p2 + mm}%. They ${overlap ? "overlap" : "don't overlap"}, so ${overlap ? "a real difference isn't established" : "the second group's percent is likely higher"}.`,
          `the gap of ${gap} points is ${overlap ? "smaller" : "larger"} than the combined ${2 * mm} points of the two margins.`,
          `A difference between two sample percents is not automatically a difference between the populations.`) });
    },
  });

  // ── P2 Study design and the scope of a conclusion ────────────────────────
  // u: what the sampled units are; T: the treatment as a gerund subject; v: the treatment as a verb phrase;
  // o: the outcome after "had"; wide: a group beyond the population sampled.
  const STUDY = [
    { id: "sleep", pop: "the students at a large university", u: "students", T: "Getting at least 8 hours of sleep", v: "get at least 8 hours of sleep", o: "higher exam scores", wide: "students at every university" },
    { id: "fert", pop: "the tomato farms in a region", u: "farms", T: "Using the new fertilizer", v: "use a new fertilizer", o: "a larger harvest", wide: "tomato farms everywhere" },
    { id: "app", pop: "the patients of a clinic", u: "patients", T: "Receiving text-message reminders", v: "receive text-message reminders", o: "fewer missed doses of medication", wide: "patients everywhere" },
    { id: "desk", pop: "the employees of a large company", u: "employees", T: "Using a standing desk", v: "use a standing desk", o: "higher concentration scores", wide: "workers at every company" },
    { id: "music", pop: "the members of a city library", u: "members", T: "Reading with background music", v: "read with background music", o: "faster reading speeds", wide: "readers everywhere" },
    { id: "tutor", pop: "the ninth graders in a school district", u: "students", T: "Attending weekly tutoring", v: "attend weekly tutoring", o: "higher math grades", wide: "ninth graders in every district" },
    { id: "walk", pop: "the adults in a town", u: "adults", T: "Taking a daily 20-minute walk", v: "take a daily 20-minute walk", o: "better mood ratings", wide: "adults everywhere" },
    { id: "light", pop: "the lettuce growers in a cooperative", u: "growers", T: "Growing under LED lights", v: "grow under LED lights", o: "higher yields", wide: "lettuce growers everywhere" },
    { id: "bins", pop: "the apartment buildings in a city", u: "buildings", T: "Placing a recycling bin on every floor", v: "place a recycling bin on every floor", o: "higher recycling rates", wide: "apartment buildings everywhere" },
  ];
  // After the first mention the population is "the" one sampled (round 5): "the adults in the town".
  for (const c of STUDY) c.the = c.pop.replace(/ a large /, " the ").replace(/ a /, " the ");
  add({
    name: "study-design", seed: 20261161, topic: ST, targets: { easy: 0, medium: 40, hard: 60 }, typedShare: 0,
    gen(d) {
      const H = "mn-study";
      const c = choose(STUDY);
      const n = choose([80, 100, 120, 150, 200, 240, 300]);
      const t = c.T.charAt(0).toLowerCase() + c.T.slice(1);
      const design = d === "medium" ? "observational" : choose(["volunteers", "random-both"]);
      if (design === "observational") {
        let stem = `Researchers selected ${n} ${c.u} at random from ${c.pop}. For each one, they recorded whether it was the case that they ${c.v.replace(/^(\w+)/, (w) => w)} and whether they had ${c.o}. Those who ${c.v.replace(/^get /, "got ").replace(/^use /, "used ").replace(/^receive /, "received ").replace(/^read /, "read ").replace(/^attend /, "attended ").replace(/^take /, "took ").replace(/^grow /, "grew ").replace(/^place /, "placed ")} were more likely to have ${c.o}. Which conclusion is best supported by the study?`.replace("whether it was the case that they ", "whether they ");
        // Round 6: buildings and farms stay the subject ("whether it has ... whether it had").
        if (c.u === "buildings" || c.u === "farms") {
          const it = c.u === "buildings" ? { has: "had a recycling bin on every floor", who: "Buildings with a bin on every floor" } : { has: "used the new fertilizer", who: "Farms that used the new fertilizer" };
          stem = `Researchers selected ${n} ${c.u} at random from ${c.pop}. For each one, they recorded whether it ${it.has} and whether it had ${c.o}. ${it.who} were more likely to have ${c.o}. Which conclusion is best supported by the study?`;
        }
        const key = `Among ${c.the}, ${t} is linked with ${c.o}.`;
        const wrongs = [[`Among ${c.the}, ${t} is the cause of ${c.o}.`, "mn-study-causal"], [`Among ${c.wide}, ${t} is linked with ${c.o}.`, "mn-study-scope"], [`Among ${c.wide}, ${t} is the cause of ${c.o}.`, "mn-study-causal-broad"]];
        return mc({ d, topic: ST, hint: H, ctx: c.id, stem, key, wrongs,
          ex: ex(`Random selection lets you generalize to the population sampled; only random assignment to treatments supports a cause-and-effect conclusion.`,
            `The ${c.u} were chosen at random from ${c.the}, but none were assigned a treatment, so the study shows an association in that population only.`,
            `ask two questions: was the sample random (scope), and were the treatments randomly assigned (cause)? Here: yes, then no.`,
            `In an observational study, other differences between the groups could explain the link, so "causes" goes too far.`) });
      }
      if (design === "volunteers") {
        const who = c.u === "buildings" ? `${n} apartment buildings in a city, whose managers volunteered,` : c.u === "farms" ? `${n} tomato farms in a region, whose owners volunteered,` : `${n} volunteers from ${c.pop}`;
        const stem = `${who} took part in a study. Half of them were randomly assigned to ${c.v}, and the other half were assigned not to. Those assigned to ${c.v} had ${c.o}. Which conclusion is best supported?`;
        const key = `${c.T} likely caused ${c.o} for ${c.u} like those in the study.`;
        const wrongs = [[`${c.T} likely causes ${c.o} for all of ${c.the}.`, "mn-study-scope"],
          [`No cause can be shown, because the study used volunteers.`, "mn-study-no-cause"], [`${c.T} is only associated with ${c.o} here.`, "mn-study-assign-assoc"]];
        return mc({ d, topic: ST, hint: H, ctx: c.id + "-v", stem, key, wrongs,
          ex: ex(`Random assignment supports a cause-and-effect conclusion; random selection is what allows generalizing to a population.`,
            `The treatment was randomly assigned, so a causal conclusion is reasonable; but the volunteers weren't a random sample of ${c.the}, so it applies to ${c.u} like them.`,
            `random assignment: yes (cause). Random sample of the population: no (scope limited to the volunteers).`,
            `Using volunteers limits whom the result applies to; it doesn't stop a randomized experiment from showing cause.`) });
      }
      const stem = `Researchers selected ${n} ${c.u} at random from ${c.pop}. They then randomly assigned half of them to ${c.v}, and the other half were assigned not to. Those assigned to ${c.v} had ${c.o}. Which conclusion is best supported?`;
      const key = `${c.T} likely causes ${c.o} for ${c.the}.`;
      const wrongs = [[`${c.T} is associated with ${c.o}, but cause can't be shown.`, "mn-study-no-cause-rand"], [`${c.T} likely causes ${c.o} for ${c.wide}.`, "mn-study-scope"], [`${c.T} likely caused ${c.o} only for the ${n} in the study.`, "mn-study-too-narrow"]];
      return mc({ d, topic: ST, hint: H, ctx: c.id + "-r", stem, key, wrongs,
        ex: ex(`With both random selection and random assignment, a causal conclusion can be generalized to the population sampled.`,
          `The ${n} ${c.u} were a random sample of ${c.the}, and the treatment was randomly assigned, so the effect likely holds for ${c.the}.`,
          `random sample: yes (scope is ${c.the}). Random assignment: yes (cause).`,
          `The conclusion still can't be stretched beyond the population that was sampled.`) });
    },
  });

  // ── P3 Spread: outliers, standard deviation, range and IQR ───────────────
  const DSET = [
    { id: "exercise", what: "minutes of exercise", who: "students", unit: "minutes", lo: 10, hi: 60 },
    { id: "books", what: "books read last month", who: "club members", unit: "books", lo: 0, hi: 9 },
    { id: "rain", what: "monthly rainfall, in millimeters,", who: "months", unit: "millimeters", lo: 20, hi: 120 },
    { id: "quiz", what: "quiz scores", who: "students", unit: "points", lo: 4, hi: 20 },
    { id: "commute", what: "commute times, in minutes,", who: "workers", unit: "minutes", lo: 8, hi: 45 },
    { id: "seedling", what: "seedling heights, in centimeters,", who: "seedlings", unit: "centimeters", lo: 3, hi: 18 },
    { id: "points", what: "points scored", who: "games", unit: "points", lo: 40, hi: 90 },
    { id: "sleep", what: "hours of sleep", who: "nights", unit: "hours", lo: 5, hi: 10 },
    { id: "recycle", what: "kilograms of recycling collected", who: "weeks", unit: "kilograms", lo: 12, hi: 40 },
  ];
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const median = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / a.length); };
  add({
    serve: false, /* withheld from the 2026-11-21 release (r5 hold); rework pending */ name: "spread", seed: 20261162, topic: ST, targets: { easy: 0, medium: 50, hard: 70 }, typedShare: 0.25,
    gen(d, wantTyped) {
      const H = "mn-spread";
      const c = choose(DSET);
      // Round 5 (2026-11-21): the SD comparisons are medium and use fresh data each time (equal ranges
      // with different spread, a shifted copy with equal spread, or a tight set against a wide one);
      // hard adds a unit conversion of a whole data set (mean and SD under y = ax + b).
      // Round 6: the IQR of a short sorted list plays medium and is retired from hard.
      const kind = d === "medium" ? choose(["outlier", "sdcompare", "sdcompare", "addvalue", "sdcompare2"]) : choose(["outlier2", "addvalue2", "convert", "convert"]);
      const n = choose([7, 8, 9, 10]);
      const base = Array.from({ length: n }, () => U.ri(c.lo, c.hi));
      if (kind === "outlier" || kind === "outlier2") {
        // A plausible outlier: well above the rest, but possible for the context.
        if (c.id === "sleep") return null;
        const out = c.hi + Math.round((c.hi - c.lo) * U.ri(60, 100) / 100) + U.ri(1, 5);
        const data = base.concat([out]).sort((a, b) => a - b);
        const m1 = mean(data), m0 = mean(base), md1 = median(data), md0 = median(base);
        if (!isInt(m1 * 10) || !isInt(m0 * 10)) return null;
        const dm = dec(m1 - m0), dmd = dec(md1 - md0);
        const list = data.join(", ");
        if (kind === "outlier") {
          if (dmd === 0 || dm === dmd) return null;
          const X = fmt(Math.abs(dm)), Y = fmt(Math.abs(dmd));
          const key = `The mean decreases by ${X}, and the median decreases by ${Y}.`;
          const wrongs = [[`The mean decreases by ${Y}, and the median decreases by ${X}.`, "mn-spread-swap-changes"], [`The mean decreases by ${X}, and the median stays the same.`, "mn-spread-median-same"], [`The mean stays the same, and the median decreases by ${Y}.`, "mn-spread-mean-same"]];
          return mc({ d, topic: ST, hint: H, ctx: c.id, stem: `The ${c.what} for ${n + 1} ${c.who} are ${list}. If the value ${out} is removed, how do the mean and the median of the data change?`, key, wrongs,
            ex: ex(`An outlier pulls the mean strongly toward itself; the median moves at most a little, because it depends only on the middle position.`,
              `With ${out}: mean ${fmt(dec(m1))}, median ${fmt(md1)}. Without it: mean ${fmt(dec(m0))}, median ${fmt(md0)}. The mean falls by ${X} and the median by ${Y}.`,
              `the mean falls far more than the median does, as expected when an extreme value is removed.`,
              `The median does change slightly when a value is removed, because the middle position shifts.`) });
        }
        // outlier2: by how much does the mean decrease?
        const keyV = dec(m1 - m0);
        if (!isInt(keyV * 10)) return null;
        const wrongs = [[dec(md1 - md0), "mn-spread-median-change"], [dec(out / (n + 1)), "mn-spread-outlier-share"], [dec((out - m1) / n), "mn-spread-wrong-count"], [dec(out - m1), "mn-spread-outlier-gap"], [dec((out - m1) / (n + 1)), "mn-spread-new-mean-gap"]];
        const ok = wrongs.filter(w => w[0] !== keyV && w[0] > 0 && isInt(w[0] * 100)).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: ST, hint: H, ctx: c.id + "-2", stem: `The ${c.what} for ${n + 1} ${c.who} are ${list}. When the value ${out} is removed, by how much does the mean decrease?`, key: fmt(keyV), answer: keyV, ex: ex(`Find the mean with and without the outlier, then subtract.`,
          `The sum is ${data.reduce((a, b) => a + b, 0)}, so the mean is ${fmt(dec(m1))}. Without ${out}, the sum is ${base.reduce((a, b) => a + b, 0)} over ${n} values, a mean of ${fmt(dec(m0))}. The decrease is ${fmt(keyV)}.`,
          `(${out} − ${fmt(dec(m0))}) ÷ ${n + 1} = ${fmt(dec((out - m0) / (n + 1)))}, the same decrease.`,
          `Dividing the outlier by ${n + 1} gives its share of the old sum, not the change in the mean.`), wrongs: ok });
      }
      if (kind === "sdcompare" || kind === "sdcompare2") {
        // Two data sets of six values with the same mean. form: "range" (same range, values bunched at
        // the ends in one set and in the middle in the other), "shift" (one set is the other plus a
        // constant: same SD, different means), "wide" (a tight set and a wide one).
        const form = kind === "sdcompare2" ? choose(["range", "wide"]) : choose(["range", "range", "shift", "wide"]);
        const ctr = U.ri(c.lo + 3, c.hi - 3), g = Math.max(1, Math.round((c.hi - c.lo) / U.ri(6, 10)));
        let A, B, sh = 0;
        if (form === "range") { A = [-3, -3, -2, 2, 3, 3].map(v => ctr + v * g); B = [-3, -1, 0, 0, 1, 3].map(v => ctr + v * g); }
        else if (form === "wide") { A = [-1, 0, 0, 0, 0, 1].map(v => ctr + v * g); B = [-3, -2, 0, 0, 2, 3].map(v => ctr + v * g); }
        else { A = [-3, -1, 0, 1, 2, 1].map(v => ctr + v * g); sh = U.ri(2, 6) * (ri(0, 1) ? 1 : -1); B = A.map(v => v + sh); }
        if (A.concat(B).some(v => v < Math.max(0, c.lo - 2) || v > c.hi + 3)) return null;
        A = shuf(A); B = shuf(B);
        const names = choose([["Set P", "Set Q"], ["Group A", "Group B"], ["Sample 1", "Sample 2"], ["List J", "List K"], ["Team R", "Team S"], ["Week 1", "Week 2"], ["Site A", "Site B"], ["Set M", "Set N"]]);
        const flip = ri(0, 1) === 1;
        const [X, Y] = flip ? [B, A] : [A, B];
        const sdX = sd(X), sdY = sd(Y);
        const bigger = form === "shift" ? null : sdX > sdY ? names[0] : names[1];
        const big = sdX > sdY ? X : Y;
        const stem0 = `The ${c.what} for six ${c.who} in ${names[0]} are ${X.join(", ")}, and for six ${c.who} in ${names[1]} they are ${Y.join(", ")}.`;
        const r1 = (v) => fmt(Math.round(v * 10) / 10);
        if (kind === "sdcompare") {
          const wv = ri(0, 1);
          const S = (nm) => (wv ? `${nm} has the greater standard deviation.` : `The standard deviation of ${nm} is larger.`);
          const eq = wv ? `The two standard deviations are equal.` : `The standard deviations are the same.`, cant = wv ? `The data aren't enough to compare them.` : `They can't be compared from these data.`;
          const key = bigger ? S(bigger) : eq;
          const other = bigger === names[0] ? names[1] : names[0];
          const hiMean = mean(X) > mean(Y) ? names[0] : names[1], loMean = hiMean === names[0] ? names[1] : names[0];
          const wrongs = bigger ? [[S(other), "mn-spread-sd-close"], [eq, form === "range" ? "mn-spread-sd-range" : "mn-spread-sd-mean"], [cant, "mn-spread-sd-cant-tell"]]
            : [[S(hiMean), "mn-spread-sd-shift"], [S(loMean), "mn-spread-sd-shift-low"], [cant, "mn-spread-sd-cant-tell"]];
          return mc({ d, topic: ST, hint: H, ctx: c.id + "-sd", stem: `${stem0} Which statement about the standard deviations of the two data sets is true?`, key, wrongs,
            ex: ex(`Standard deviation measures how far the values typically are from their own mean; adding the same number to every value moves the mean but not the spread.`,
              bigger ? `Both sets have mean ${fmt(mean(A))}${form === "range" ? ` and the same range, ${Math.max(...A) - Math.min(...A)}` : ""}. The values of ${bigger} sit farther from the mean (${big.slice().sort((u, v) => u - v).join(", ")}), so ${bigger} has the greater standard deviation (about ${r1(Math.max(sdX, sdY))} versus ${r1(Math.min(sdX, sdY))}).`
                : `Each value of one set is a value of the other plus ${Math.abs(sh)}, so the distances from each set's own mean are the same and the standard deviations are equal (about ${r1(sdX)}).`,
              bigger ? `list each set's distances from the mean ${fmt(mean(A))}: the larger distances belong to ${bigger}.` : `the means are ${fmt(dec(mean(X)))} and ${fmt(dec(mean(Y)))}, but the gaps between the sorted values match exactly.`,
              form === "range" ? `Equal ranges don't mean equal spread: the range uses only the two extremes, while the standard deviation uses every value.` : form === "shift" ? `A higher mean doesn't mean more spread.` : `Equal means say nothing about spread.`) });
        }
        // sdcompare2 (medium): a statement about the means and the SDs together.
        const key = `The means are equal, and the standard deviation is greater for ${bigger}.`;
        const other = bigger === names[0] ? names[1] : names[0];
        const wrongs = [[`The means are equal, and the standard deviation is greater for ${other}.`, "mn-spread-sd-close"], [`The mean is greater for ${bigger}, and the standard deviations are equal.`, "mn-spread-mean-spread"], [`The means and the standard deviations are both equal.`, form === "range" ? "mn-spread-sd-range" : "mn-spread-sd-mean"]];
        return mc({ d, topic: ST, hint: H, ctx: c.id + "-sd2", stem: `${stem0} Which statement about the two data sets is true?`, key, wrongs,
          ex: ex(`Compare the centers and the spreads separately: the mean is the balance point, and the standard deviation is the typical distance from it.`,
            `Both sums are ${A.reduce((u, v) => u + v, 0)}, so both means are ${fmt(mean(A))}. ${bigger}'s values are farther from ${fmt(mean(A))}, so its standard deviation is greater (about ${r1(Math.max(sdX, sdY))} versus ${r1(Math.min(sdX, sdY))}).`,
            `the sums match, so the means match; then compare how far the values sit from that mean.`,
            form === "range" ? `The two ranges are equal, but the standard deviation depends on every value, not just the extremes.` : `Spreading values out on both sides keeps the mean the same but raises the standard deviation.`) });
      }
      if (kind === "convert") {
        // y = a·x + b applied to every value: the mean becomes a·mean + b, the SD becomes |a|·SD.
        const CV = choose([
          { id: "temp", txt: (m, s0) => `The daily high temperatures in a city over 30 days had a mean of ${fmt(m)} degrees Celsius and a standard deviation of ${fmt(s0)} degrees Celsius. Each temperature is converted to degrees Fahrenheit using F = 1.8C + 32.`, a: 1.8, b: 32, m: [10, 30, 1], s: [2, 6, 0.5] },
          { id: "pay", txt: (m, s0) => `The hourly wages of the 40 workers at a store have a mean of ${money(m)} and a standard deviation of ${money(s0)}. Every worker gets a raise of 10% of their wage plus $0.50 an hour.`, a: 1.1, b: 0.5, m: [12, 24, 1], s: [1, 4, 0.5], cash: true },
          { id: "score", txt: (m, s0) => `The raw scores on a test taken by 25 students have a mean of ${fmt(m)} points and a standard deviation of ${fmt(s0)} points. Each raw score r is rescaled to 2r + 10.`, a: 2, b: 10, m: [30, 60, 1], s: [4, 10, 1] },
          // (Round 6: the shift-only "bolts" context plays easy and is removed.)
          { id: "len", skip: true, txt: (m, s0) => `The lengths of 50 bolts have a mean of ${fmt(m)} millimeters and a standard deviation of ${fmt(s0)} millimeters. Each bolt is then fitted with a cap that adds 3 millimeters to its length.`, a: 1, b: 3, m: [40, 90, 1], s: [1, 4, 0.5] },
        ]);
        if (CV.skip) return null;
        const m0 = dec(rstep(...CV.m)), s0 = dec(rstep(...CV.s));
        const nm = dec(CV.a * m0 + CV.b), ns = dec(CV.a * s0);
        const show = (v) => (CV.cash ? money(v) : fmt(v));
        const O = (mm, ss) => `Mean ${show(mm)}, standard deviation ${show(ss)}`;
        const key = O(nm, ns);
        let wrongs = [[O(nm, dec(CV.a * s0 + CV.b)), "mn-spread-shift-sd"], [O(nm, s0), CV.a === 1 ? "mn-spread-shift-sd" : "mn-spread-scale-sd"], [O(dec(CV.a * m0), ns), "mn-spread-skip-shift"], [O(dec(m0 + CV.b), dec(s0 + CV.b)), "mn-spread-shift-sd"]];
        if (CV.a === 1) wrongs = [[O(nm, dec(s0 + CV.b)), "mn-spread-shift-sd"], [O(m0, s0), "mn-spread-skip-shift"], [O(dec(m0 + 2 * CV.b), ns), "mn-spread-double-shift"], [O(m0, dec(s0 + CV.b)), "mn-spread-shift-sd-only"]];
        wrongs = wrongs.filter((w, i, arr) => w[0] !== key && arr.findIndex(z => z[0] === w[0]) === i);
        return mc({ d, topic: ST, hint: H, ctx: "cv-" + CV.id, stem: `${CV.txt(m0, s0)} What are the mean and the standard deviation of the new values?`, key, wrongs,
          ex: ex(`Applying y = ax + b to every value multiplies the mean by a and adds b, but only multiplies the standard deviation by |a|: adding a constant shifts every value and the mean together, so the distances from the mean don't change.`,
            `Mean: ${fmt(CV.a)} × ${fmt(m0)} + ${fmt(CV.b)} = ${fmt(nm)}. Standard deviation: ${fmt(CV.a)} × ${fmt(s0)} = ${fmt(ns)}.`,
            `two values one standard deviation apart, ${fmt(m0)} and ${fmt(dec(m0 + s0))}, become ${fmt(nm)} and ${fmt(dec(CV.a * (m0 + s0) + CV.b))}, which are ${fmt(ns)} apart.`,
            `Adding ${fmt(CV.b)} to the standard deviation treats a shift as if it spread the data out.`) });
      }
      if (kind === "addvalue" || kind === "addvalue2") {
        const k = choose([5, 6, 8, 9, 10, 12]), m0 = U.ri(c.lo + 2, c.hi - 2), delta = choose([1, 2, 3, -1, -2]);
        const m1 = m0 + delta, newV = m1 * (k + 1) - m0 * k;
        if (newV < c.lo || newV > c.hi * 1.1) return null;
        if (kind === "addvalue") {
          const stem = `The mean of the ${c.what} for ${k} ${c.who} is ${m0}. When the value for one more of the ${c.who} is included, the mean of all ${k + 1} values is ${m1}. What is the value that was included?`;
          const wrongs = [[m1 + delta, "mn-spread-add-change"], [dec(m1 * 2 - m0), "mn-spread-average-means"], [m1 * (k + 1) - m0 * (k + 1), "mn-spread-wrong-count"], [m1 * (k + 1), "mn-spread-total-not-value"]];
          const ok = wrongs.filter(w => w[0] !== newV && w[0] >= 0).map(w => [fmt(w[0]), w[1]]);
          return either(wantTyped, { d, topic: ST, hint: H, ctx: c.id + "-a", stem, key: fmt(newV), answer: newV, wrongs: ok,
            ex: ex(`Work with totals: mean × count = sum.`, `The first ${k} values add to ${k} × ${m0} = ${k * m0}; all ${k + 1} add to ${k + 1} × ${m1} = ${(k + 1) * m1}. The new value is ${(k + 1) * m1} − ${k * m0} = ${newV}.`,
              `(${k * m0} + ${newV}) ÷ ${k + 1} = ${m1}.`, `Averaging the two means, or adding the change in the mean to the new mean, ignores how many values each mean is built from.`) });
        }
        // addvalue2: two groups combined
        const k2 = choose([4, 5, 6, 8, 10, 12]), mB = U.ri(c.lo, c.hi);
        const tot = dec((k * m0 + k2 * mB) / (k + k2));
        if (!isInt(tot * 10) || k === k2) return null;
        const names = choose([["the first class", "the second class"], ["the girls' team", "the boys' team"], ["Group A", "Group B"], ["the weekday sample", "the weekend sample"]]);
        const stem = `The mean of the ${c.what} for ${k} ${c.who} in ${names[0]} is ${m0}, and the mean for ${k2} ${c.who} in ${names[1]} is ${mB}. What is the mean for all ${k + k2} ${c.who} together?`;
        const wrongs = [[dec((m0 + mB) / 2), "mn-spread-average-means"], [dec((k2 * m0 + k * mB) / (k + k2)), "mn-spread-swap-weights"], [dec(k * m0 + k2 * mB), "mn-spread-sum-not-mean"]];
        const ok = wrongs.filter(w => w[0] !== tot && isInt(w[0] * 100)).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: ST, hint: H, ctx: c.id + "-c", stem, key: fmt(tot), answer: tot, wrongs: ok,
          ex: ex(`Combine totals, not means: each mean times its count gives that group's sum.`, `${k} × ${m0} + ${k2} × ${mB} = ${k * m0 + k2 * mB}, and ${k * m0 + k2 * mB} ÷ ${k + k2} = ${fmt(tot)}.`,
            `the combined mean is between ${Math.min(m0, mB)} and ${Math.max(m0, mB)}, closer to the larger group's mean.`, `Averaging ${m0} and ${mB} directly treats the groups as the same size.`) });
      }
      // iqr (hard)
      const m = choose([8, 10, 12]);
      const data = Array.from({ length: m }, () => U.ri(c.lo, c.hi)).sort((a, b) => a - b);
      const lower = data.slice(0, m / 2), upper = data.slice(m / 2);
      const q1 = median(lower), q3 = median(upper), iqr = dec(q3 - q1), range = data[m - 1] - data[0];
      if (iqr === 0 || iqr === range || q1 === 0) return null;
      const stem = `The ${c.what} for ${m} ${c.who} are ${data.join(", ")}. What is the interquartile range of the data?`;
      const wrongs = [[range, "mn-spread-range"], [dec(median(upper.slice(1)) - median(lower.slice(0, -1))), "mn-spread-quartile-method"], [dec(q3), "mn-spread-q3"], [dec(median(data)), "mn-spread-median"], [dec(q3 - median(data)), "mn-spread-half-box"], [dec(median(data) - q1), "mn-spread-half-box"]];
      const ok = wrongs.filter(w => w[0] !== iqr).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: ST, hint: H, ctx: c.id + "-iqr", stem, key: fmt(iqr), answer: iqr, wrongs: ok,
        ex: ex(`The IQR is Q3 − Q1: split the ordered data into a lower half and an upper half and take the median of each.`,
          `Lower half: ${lower.join(", ")}, so Q1 = ${fmt(q1)}. Upper half: ${upper.join(", ")}, so Q3 = ${fmt(q3)}. IQR = ${fmt(q3)} − ${fmt(q1)} = ${fmt(iqr)}.`,
          `the IQR (${fmt(iqr)}) is no more than the range (${range}).`,
          `The range uses the extremes; the IQR uses the quartiles, so it ignores the most extreme values.`) });
    },
  });

  // ── P5 Multi-step rates and unit conversion ───────────────────────────────
  const RATE = [
    { id: "printer", r: [12, 40, 2], ru: "pages per minute", tot: (r) => r * 60 * U.ri(2, 6), txt: (r, T) => `A printer prints ${r} pages per minute. At this rate, how many hours will it take to print ${fmt(T)} pages?`, f: (r, T) => T / r / 60, wrongs: (r, T) => [[T / r, "mn-rate-no-convert"], [T / r * 60, "mn-rate-convert-dir"], [T * r / 60, "mn-rate-invert"]] },
    { id: "tank", r: [15, 60, 5], ru: "liters per minute", tot: (r) => r * 60 * U.ri(2, 8), txt: (r, T) => `Water flows into a tank at ${r} liters per minute. How many hours does it take to add ${fmt(T)} liters?`, f: (r, T) => T / r / 60, wrongs: (r, T) => [[T / r, "mn-rate-no-convert"], [T / r * 60, "mn-rate-convert-dir"], [r * 60, "mn-rate-rate-only"]] },
    { id: "filament", r: [8, 20, 1], ru: "grams per hour", tot: (r) => r * U.ri(10, Math.floor(950 / r)), txt: (r, T) => `A 3D printer uses ${r} grams of filament per hour. A full spool holds 1 kilogram of filament, and a partly used spool has ${fmt(T)} grams left. For how many hours can the printer run before the partly used spool is empty?`, f: (r, T) => T / r, wrongs: (r, T) => [[T * r, "mn-rate-invert"], [1000 / r, "mn-rate-wrong-amount"], [T / r / 60, "mn-rate-extra-convert"]] },
    { id: "reading", r: [20, 50, 5], ru: "pages per hour", tot: (r) => r * U.ri(4, 15), txt: (r, T) => `Leah reads ${r} pages per hour. If she reads for 45 minutes each day, how many days will it take her to read a ${fmt(T)}-page book?`, f: (r, T) => T / (r * 0.75), wrongs: (r, T) => [[T / r, "mn-rate-ignore-time"], [T / (r * 45), "mn-rate-no-convert"], [T * 0.75 / r, "mn-rate-convert-dir"]] },
    { id: "cycling", r: [12, 30, 2], ru: "kilometers per hour", tot: (r) => r * U.ri(1, 5) / 4 * 4, txt: (r, T) => `A cyclist rides at a constant ${r} kilometers per hour. How many minutes does it take to ride ${fmt(T)} kilometers?`, f: (r, T) => T / r * 60, wrongs: (r, T) => [[T / r, "mn-rate-no-convert"], [T * r, "mn-rate-invert"], [T / r / 60, "mn-rate-convert-dir"]] },
    { id: "download", r: [4, 25, 1], ru: "megabytes per second", tot: (r) => r * 60 * U.ri(1, 6), txt: (r, T) => `A file downloads at ${r} megabytes per second. How many minutes does it take to download a ${fmt(T / 1000)}-gigabyte file? (1 gigabyte = 1,000 megabytes)`, f: (r, T) => T / r / 60, wrongs: (r, T) => [[T / r, "mn-rate-no-convert"], [T / 1000 / r, "mn-rate-forgot-gb"], [T / r * 60, "mn-rate-convert-dir"]] },
    { id: "paint", r: [8, 12, 1], ru: "square meters per liter", tot: (r) => r * U.ri(6, 20), txt: (r, T) => `One liter of paint covers ${r} square meters. Paint is sold in 2.5-liter cans. How many cans are needed to give a wall of ${fmt(T)} square meters two coats?`, f: (r, T) => Math.ceil(2 * T / r / 2.5), int: true, wrongs: (r, T) => [[Math.ceil(T / r / 2.5), "mn-rate-one-coat"], [Math.ceil(2 * T / r), "mn-rate-liters-not-cans"], [isInt(2 * T / r / 2.5) ? 2 * T / r : Math.floor(2 * T / r / 2.5), isInt(2 * T / r / 2.5) ? "mn-rate-liters-not-cans" : "mn-rate-round-down"]] },
    { id: "drip", r: [2, 8, 1], ru: "milliliters per second", tot: (r) => r * 3600 / 1000 * U.ri(1, 5) * 1000 / 3600, txt: (r) => `A leaking faucet drips ${r} milliliters of water per second. How many liters does it waste in one day? (1 liter = 1,000 milliliters)`, f: (r) => r * 86400 / 1000, wrongs: (r) => [[r * 3600 / 1000, "mn-rate-one-hour"], [r * 86400, "mn-rate-forgot-liters"], [r * 1440 / 1000, "mn-rate-minutes"]] },
    { id: "conveyor", r: [30, 90, 5], ru: "boxes per minute", tot: (r) => r * 60 * U.ri(2, 8), txt: (r, T) => `A conveyor belt moves ${r} boxes per minute, and a truck holds 600 boxes. How many trucks can be filled in an 8-hour shift?`, f: (r) => Math.floor(r * 480 / 600), int: true, wrongs: (r) => [[Math.floor(r * 8 / 600 * 60 / 8), "mn-rate-one-hour"], [r * 480, "mn-rate-boxes-not-trucks"], [(r * 480) % 600 ? Math.ceil(r * 480 / 600) : null, "mn-rate-round-up"]] },
    { id: "fuel", r: [28, 40, 2], ru: "miles per gallon", tot: (r) => r * U.ri(5, 15), txt: (r, T) => `A car travels ${r} miles per gallon of fuel, and fuel costs $3.50 per gallon. What is the fuel cost, in dollars, of a ${fmt(T)}-mile trip?`, f: (r, T) => T / r * 3.5, wrongs: (r, T) => [[T * r * 3.5, "mn-rate-invert"], [T / r, "mn-rate-gallons-not-cost"], [T * 3.5, "mn-rate-skip-step"]] },
  ];
  add({
    name: "unit-rates", seed: 20261163, topic: RA, targets: { easy: 0, medium: 20, hard: 47 }, typedShare: 0.35,
    gen(d, wantTyped) {
      const H = "mn-rates";
      const hardIds = ["reading", "download", "paint", "drip", "conveyor"];
      const pool = RATE.filter(c => (d === "hard") === hardIds.includes(c.id));
      const c = choose(pool);
      const r = rstep(...c.r), T = c.tot(r);
      const key = dec(c.f(r, T));
      if (!isInt(key * 100) || key <= 0) return null;
      if (c.id === "download" && !isInt(T / 100)) return null;
      const wrongs = c.wrongs(r, T).map(w => [w[0] === null ? null : dec(w[0]), w[1]]).filter(w => w[0] !== null && w[0] > 0 && w[0] !== key && isInt(w[0] * 100));
      const stem = c.txt(r, T);
      return either(wantTyped, { d, topic: RA, hint: H, ctx: c.id, stem, key: fmt(key), answer: key, wrongs: wrongs.map(w => [fmt(w[0]), w[1]]),
        ex: ex(`Write each rate as a fraction with units, then multiply or divide so the units you don't want cancel.`,
          `${rateStep(c, r, T, key)}`,
          `the units work out: the answer comes out in the unit the question asks for.`,
          `Forgetting one conversion (minutes and hours, milliliters and liters) or flipping a rate is the usual error; check that the size of the answer makes sense.`) });
    },
  });
  function rateStep(c, r, T, key) {
    switch (c.id) {
      case "printer": return `${fmt(T)} pages ÷ ${r} pages per minute = ${fmt(T / r)} minutes, and ${fmt(T / r)} ÷ 60 = ${fmt(key)} hours.`;
      case "tank": return `${fmt(T)} liters ÷ ${r} liters per minute = ${fmt(T / r)} minutes = ${fmt(key)} hours.`;
      case "filament": return `${fmt(T)} grams ÷ ${r} grams per hour = ${fmt(key)} hours.`;
      case "reading": return `45 minutes is 0.75 hour, so she reads ${r} × 0.75 = ${fmt(dec(r * 0.75))} pages a day, and ${fmt(T)} ÷ ${fmt(dec(r * 0.75))} = ${fmt(key)} days.`;
      case "cycling": return `${fmt(T)} km ÷ ${r} km per hour = ${fmt(dec(T / r))} hours = ${fmt(key)} minutes.`;
      case "download": return `${fmt(T / 1000)} gigabytes = ${fmt(T)} megabytes; ${fmt(T)} ÷ ${r} = ${fmt(T / r)} seconds = ${fmt(key)} minutes.`;
      case "paint": return `Two coats cover 2 × ${fmt(T)} = ${fmt(2 * T)} square meters, which needs ${fmt(2 * T)} ÷ ${r} = ${fmt(dec(2 * T / r))} liters, or ${fmt(dec(2 * T / r / 2.5))} cans; round up to ${fmt(key)} cans.`;
      case "drip": return `One day is 24 × 60 × 60 = 86,400 seconds, so ${r} × 86,400 = ${fmt(r * 86400)} milliliters = ${fmt(key)} liters.`;
      case "conveyor": return `8 hours is 480 minutes, so ${r} × 480 = ${fmt(r * 480)} boxes; ${fmt(r * 480)} ÷ 600 = ${fmt(dec(r * 480 / 600))}, so ${fmt(key)} trucks can be filled.`;
      case "fuel": return `${fmt(T)} miles ÷ ${r} miles per gallon = ${fmt(dec(T / r))} gallons, and ${fmt(dec(T / r))} × $3.50 = ${money(key)}.`;
      default: return "";
    }
  }

  // ── P6 Reverse and successive percents ────────────────────────────────────
  const PCT = [
    { id: "jacket", kind: "succ", txt: (P, a, b) => `The price of a jacket was increased by ${a}%, and the new price was then decreased by ${b}%. The final price is ${money(P)}. What was the original price, in dollars?`, cash: true },
    { id: "sub", kind: "succ", txt: (P, a, b) => `A streaming service raised its monthly price by ${a}% one year and then lowered the new price by ${b}% the next year. The price is now ${money(P)}. What was the price, in dollars, before both changes?`, cash: true },
    { id: "town", kind: "succ", txt: (P, a, b) => `A town's population grew by ${a}% one year and then fell by ${b}% the next year, ending at ${fmt(P)}. What was the population at the start?`, cash: false },
    { id: "sale", kind: "rev", txt: (P, a) => `After a ${a}% discount, a bicycle helmet costs ${money(P)}. What was the price, in dollars, before the discount?`, cash: true },
    { id: "tax", kind: "revup", txt: (P, a) => `The total cost of a printer, including ${a}% sales tax, is ${money(P)}. What was the price, in dollars, before tax?`, cash: true },
    { id: "goal", kind: "revup", txt: (P, a) => `A fundraiser raised ${money(P)}, which was ${a}% more than its goal. What was the goal, in dollars?`, cash: true },
    { id: "plant", kind: "revup", txt: (P, a) => `A plant's height after a month is ${fmt(P)} centimeters, which is ${a}% greater than its height at the start of the month. What was its height, in centimeters, at the start?`, cash: false },
    { id: "score", kind: "net", txt: (P, a, b) => `A student's score rose by ${a}% from the first test to the second, and by ${b}% from the second to the third. By what percent did the score increase from the first test to the third?` },
    { id: "battery", kind: "points", txt: (P, a, b) => `A phone's battery was at ${a}% charge and is now at ${b}% charge. By what percent of its earlier level did the charge decrease?` },
    { id: "wins", kind: "base", txt: (P, a, b) => `A team won ${a} of its first ${b} games. How many of its next 20 games must it win to have won exactly ${P}% of all its games?` },
  ];
  add({
    name: "pct-reverse", seed: 20261164, topic: PC, targets: { easy: 0, medium: 16, hard: 66 }, typedShare: 0.35,
    gen(d, wantTyped) {
      const H = "mn-pct2";
      const c = choose(PCT.filter(x => (d === "medium") === (x.kind === "rev" || x.kind === "revup")));
      const show = (v) => (c.cash ? money(v) : fmt(v));
      if (c.kind === "succ") {
        const O = choose({ jacket: [80, 120, 150, 200, 240, 250, 300], sub: [10, 12, 15, 16, 20, 24, 25], town: [2000, 4000, 5000, 8000, 12000, 20000, 25000] }[c.id]), a = choose([10, 20, 25, 40, 50]), b = choose([10, 15, 20, 25, 40]);
        const P = dec(O * (1 + a / 100) * (1 - b / 100));
        if (!isInt(P * 100) || (c.id === "town" && !isInt(P))) return null;
        const wrongs = [[dec(P / (1 + (a - b) / 100)), "mn-pct-net"], [dec(P * (1 - a / 100) * (1 + b / 100)), "mn-pct-undo-same"], [dec(P * (1 + (b - a) / 100)), "mn-pct-net"], [dec(P / (1 + a / 100)), "mn-pct-one-step"], [dec(P / (1 - b / 100)), "mn-pct-one-step"], [P, "mn-pct-final-not-original"], [dec(P * (1 + a / 100) * (1 - b / 100)), "mn-pct-apply-again"]];
        const ok = wrongs.filter(w => w[0] > 0 && w[0] !== O && isInt(w[0] * 100)).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [show(w[0]), w[1]]);
        return either(wantTyped, { d, topic: PC, hint: H, ctx: c.id, stem: c.txt(P, a, b), key: show(O), answer: O, wrongs: ok,
          ex: ex(`Each change multiplies by a factor; undo both by dividing by the product of the factors.`,
            `The factors are ${dec(1 + a / 100)} and ${dec(1 - b / 100)}, with product ${dec((1 + a / 100) * (1 - b / 100))}. ${fmt(P)} ÷ ${dec((1 + a / 100) * (1 - b / 100))} = ${fmt(O)}.`,
            `${fmt(O)} × ${dec(1 + a / 100)} = ${fmt(dec(O * (1 + a / 100)))}, and × ${dec(1 - b / 100)} = ${fmt(P)}.`,
            `A ${a}% increase followed by a ${b}% decrease is not a ${Math.abs(a - b)}% ${a > b ? "increase" : "decrease"}, because the ${b}% is taken of the larger, new amount.`) });
      }
      if (c.kind === "rev" || c.kind === "revup") {
        const O = choose([40, 60, 80, 120, 150, 200, 240, 300, 400, 500]) * (c.id === "goal" ? 10 : 1), a = c.kind === "rev" ? choose([10, 15, 20, 25, 30, 40]) : c.id === "tax" ? choose([4, 5, 6, 8, 10]) : choose([5, 8, 10, 20, 25, 40]);
        const f = c.kind === "rev" ? 1 - a / 100 : 1 + a / 100;
        const P = dec(O * f);
        if (!isInt(P * 100) || (!c.cash && !isInt(P * 10))) return null;
        const wrongs = c.kind === "rev" ? [[dec(P * (1 + a / 100)), "mn-pct-reverse"], [dec(P + a), "mn-pct-add-number"], [dec(P / (a / 100)), "mn-pct-divide-rate"], [dec(P * (1 - a / 100)), "mn-pct-apply-again"], [dec(P * a / 100), "mn-pct-amount-not-price"]] : [[dec(P * (1 - a / 100)), "mn-pct-reverse"], [dec(P - a), "mn-pct-add-number"], [dec(P / (a / 100)), "mn-pct-divide-rate"], [dec(P * (1 + a / 100)), "mn-pct-apply-again"], [dec(P * a / 100), "mn-pct-amount-not-price"]];
        const ok = wrongs.filter(w => w[0] > 0 && w[0] !== O && isInt(w[0] * 100)).map(w => [show(w[0]), w[1]]);
        return either(wantTyped, { d, topic: PC, hint: H, ctx: c.id, stem: c.txt(P, a), key: show(O), answer: O, wrongs: ok,
          ex: ex(`The given amount is the original times ${dec(f)}; divide by ${dec(f)} to undo it.`,
            `${fmt(P)} ÷ ${dec(f)} = ${fmt(O)}.`,
            `${fmt(O)} × ${dec(f)} = ${fmt(P)}.`,
            `${c.kind === "rev" ? "Adding" : "Subtracting"} ${a}% of ${fmt(P)} takes the percent of the wrong amount: the ${a}% was of the original, not of ${fmt(P)}.`) });
      }
      if (c.kind === "net") {
        const a = choose([10, 20, 25, 30, 50]), b = choose([10, 20, 25, 40, 50]);
        const tot = dec(((1 + a / 100) * (1 + b / 100) - 1) * 100);
        const wrongs = [[a + b, "mn-pct-add-shares"], [dec((1 + a / 100) * (1 + b / 100) * 100), "mn-exp-factor-as-rate"], [dec(a * b / 100), "mn-pct-multiply-rates"]];
        return either(wantTyped, { d, topic: PC, hint: H, ctx: c.id, stem: c.txt(0, a, b), key: fmt(tot) + "%", answer: tot, wrongs: wrongs.filter(w => w[0] !== tot).map(w => [fmt(w[0]) + "%", w[1]]),
          ex: ex(`Multiply the growth factors, then subtract 1.`, `${dec(1 + a / 100)} × ${dec(1 + b / 100)} = ${dec((1 + a / 100) * (1 + b / 100))}, an increase of ${fmt(tot)}%.`,
            `from a score of 100: 100 → ${100 + a} → ${fmt(dec((100 + a) * (1 + b / 100)))}.`, `Adding ${a}% and ${b}% ignores that the second increase is on the larger score.`) });
      }
      if (c.kind === "points") {
        const b = choose([20, 30, 40, 45, 60]), a = choose([50, 60, 75, 80, 100]);
        if (b >= a) return null;
        const keyV = dec((a - b) / a * 100);
        if (!isInt(keyV * 10)) return null;
        const wrongs = [[a - b, "mn-pct-points"], [dec((a - b) / b * 100), "mn-pct-base"], [b, "mn-pct-new-value"]];
        return either(wantTyped, { d, topic: PC, hint: H, ctx: c.id, stem: c.txt(0, a, b), key: fmt(keyV) + "%", answer: keyV, wrongs: wrongs.filter(w => w[0] !== keyV && isInt(w[0] * 10)).map(w => [fmt(w[0]) + "%", w[1]]),
          ex: ex(`Percent change = (change ÷ original) × 100, even when the quantity is itself a percent.`, `The charge fell ${a - b} percentage points, and ${a - b} ÷ ${a} = ${dec((a - b) / a)}, a ${fmt(keyV)}% decrease.`,
            `${a} × (1 − ${dec(keyV / 100)}) = ${b}.`, `A drop of ${a - b} percentage points is not a ${a - b}% decrease; the percent change compares the drop with the starting ${a}%.`) });
      }
      // base: wins
      const a = U.ri(6, 18), b = a + U.ri(4, 10), P = choose([50, 60, 70, 75, 80]);
      const need = P / 100 * (b + 20) - a;
      if (!isInt(need) || need < 0 || need > 20) return null;
      const wrongs = [[dec(P / 100 * 20), "mn-pct-next-only"], [dec(P / 100 * (b + 20)), "mn-pct-total-not-more"], [dec(P / 100 * b - a + 20) > 0 && dec(P / 100 * b - a + 20) <= 20 ? dec(P / 100 * b - a + 20) : null, "mn-pct-wrong-total"]];
      const ok = wrongs.filter(w => w[0] !== null && w[0] !== need && isInt(w[0])).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: PC, hint: H, ctx: c.id, stem: c.txt(P, a, b), key: fmt(need), answer: need, wrongs: ok,
        ex: ex(`Find the total wins needed for ${P}% of all the games, then subtract the wins already earned.`, `After ${b + 20} games, ${P}% is ${dec(P / 100)} × ${b + 20} = ${fmt(dec(P / 100 * (b + 20)))} wins; ${fmt(dec(P / 100 * (b + 20)))} − ${a} = ${fmt(need)}.`,
          `${a} + ${fmt(need)} = ${fmt(dec(P / 100 * (b + 20)))}, and ${fmt(dec(P / 100 * (b + 20)))} ÷ ${b + 20} = ${dec(P / 100)}.`, `${P}% of the next 20 games ignores the first ${b} games, which count toward the total too.`) });
    },
  });

  // ── Rewrite: ratio-parts in context (part-to-part changes) ────────────────
  const RAT = [
    { id: "paint", inW: "In the mix", count: false, a: "blue paint", b: "white paint", u: "liters", whole: "the mix", c3: "yellow paint" },
    { id: "punch", inW: "In the punch", count: false, a: "juice", b: "sparkling water", u: "cups", whole: "the punch", c3: "ginger ale" },
    { id: "concrete", inW: "In the mix", count: false, a: "cement", b: "sand", u: "buckets", whole: "the mix", c3: "gravel" },
    { id: "seats", inW: "On the bus", count: true, a: "window seats", b: "aisle seats", u: "seats", whole: "the bus" },
    { id: "club", inW: "In the club", count: true, a: "seventh graders", b: "eighth graders", u: "students", whole: "the club", c3: "sixth graders" },
    { id: "garden", inW: "In the garden", count: true, a: "tomato plants", b: "pepper plants", u: "plants", whole: "the garden", c3: "bean plants" },
    { id: "library", inW: "On the shelf", count: true, a: "fiction books", b: "nonfiction books", u: "books", whole: "the shelf", c3: "poetry books" },
    { id: "trail", inW: "On a hiking route", count: false, a: "uphill trail", b: "flat trail", u: "kilometers", whole: "a hiking route" },
    { id: "orchestra", inW: "In the orchestra", count: true, a: "string players", b: "wind players", u: "players", whole: "the orchestra", c3: "percussion players" },
  ];
  add({
    name: "ratio-context", seed: 20261165, topic: RA, targets: { easy: 0, medium: 60, hard: 60 }, typedShare: 0.35,
    gen(d, wantTyped) {
      const H = "mn-ratio";
      const c = choose(RAT);
      const p = U.ri(1, 7), q = U.ri(1, 7);
      if (U.gcd(p, q) !== 1 || p === q) return null;
      const k = U.ri(3, 12);
      const A = p * k, B = q * k;
      if (d === "medium") {
        // Round 5 (2026-11-21): part-whole with the total given is easy (retired). Mediums chain two
        // ratios (a : b and b : c) or start from the difference between the parts.
        const what = (nm) => (c.count ? nm : `${c.u} of ${nm}`);
        if (c.c3 && ri(0, 1) === 0) {
          // a : b = p : q and b : c = r : s; given the amount of c, find a.
          const r = U.ri(1, 6), s0 = U.ri(1, 6);
          if (U.gcd(r, s0) !== 1 || r === s0) return null;
          const g = U.gcd(q, r), mA = p * r / g, mB = q * r / g, mC = q * s0 / g;
          const kk = U.ri(1, 6), a = mA * kk, b = mB * kk, cc = mC * kk;
          if (cc > 120 || a > 200 || a === cc) return null;
          const stem = `${c.inW}, the ratio of ${c.a} to ${c.b} is ${p} to ${q}, and the ratio of ${c.b} to ${c.c3} is ${r} to ${s0}. There are ${cc} ${c.count ? c.c3 : c.u + " of " + c.c3}. How many ${what(c.a)} are there?`;
          const wrongs = [[b, "mn-ratio-chain-middle"], [isInt(cc * p / s0) ? cc * p / s0 : null, "mn-ratio-chain-link"], [isInt(cc * q / s0) ? cc * q / s0 : null, "mn-ratio-chain-wrong-link"], [a + b + cc, "mn-ratio-total"], [isInt(cc * r / s0) ? cc * r / s0 : null, "mn-ratio-chain-wrong-link"]];
          const ok = wrongs.filter(w => w[0] !== null && w[0] !== a && w[0] > 0).filter((w, i2, arr) => arr.findIndex(z => z[0] === w[0]) === i2).map(w => [fmt(w[0]), w[1]]);
          return either(wantTyped, { d, topic: RA, hint: H, ctx: c.id + "-ch", stem, key: fmt(a), answer: a, wrongs: ok,
            ex: ex(`Link the two ratios through the shared quantity (${c.b}): rewrite them so that ${c.b} has the same number of parts in both.`,
              `${p} : ${q} = ${mA} : ${mB} and ${r} : ${s0} = ${mB} : ${mC}, so ${c.a} : ${c.b} : ${c.c3} = ${mA} : ${mB} : ${mC}. ${cc} ÷ ${mC} = ${kk} per part, so there are ${mA} × ${kk} = ${a}.`,
              `${a} : ${b} simplifies to ${p} : ${q}, and ${b} : ${cc} simplifies to ${r} : ${s0}.`,
              `The ${q} in the first ratio and the ${r} in the second are different numbers of parts for the same ${c.b}; using ${p} : ${s0} directly skips that step.`) });
        }
        // The difference between the parts is given; find the total (or the larger part).
        if (Math.abs(p - q) < 2) return null;
        const big = p > q ? "a" : "b";
        const D = Math.abs(A - B), T = A + B;
        const askT = ri(0, 1) === 0;
        const key = askT ? T : Math.max(A, B);
        const more = big === "a" ? c.a : c.b, less = big === "a" ? c.b : c.a;
        const stem = `${c.inW}, the ratio of ${c.a} to ${c.b} is ${p} to ${q}. There are ${D} more ${what(more)} than ${what(less)}. ${askT ? `How many ${c.u} are there in all?` : `How many ${what(more)} are there?`}`;
        const wrongs = askT ? [[D * (p + q), "mn-ratio-diff-as-part"], [Math.max(A, B), "mn-ratio-part-not-total"], [D + (p + q), "mn-ratio-add-parts"], [Math.min(A, B), "mn-ratio-other-part"], [isInt(D * (p + q) / Math.max(p, q)) ? D * (p + q) / Math.max(p, q) : null, "mn-ratio-diff-wrong-part"]]
          : [[D * Math.max(p, q), "mn-ratio-diff-as-part"], [Math.min(A, B), "mn-ratio-other-part"], [T, "mn-ratio-total"], [D, "mn-ratio-diff-only"], [isInt(D * Math.max(p, q) / (p + q)) ? D * Math.max(p, q) / (p + q) : null, "mn-ratio-sum-denominator"]];
        const ok = wrongs.filter(w => w[0] !== null && w[0] !== key && w[0] > 0).filter((w, i2, arr) => arr.findIndex(z => z[0] === w[0]) === i2).map(w => [fmt(w[0]), w[1]]);
        return either(wantTyped, { d, topic: RA, hint: H, ctx: c.id + "-df", stem, key: fmt(key), answer: key, wrongs: ok,
          ex: ex(`The parts differ by ${Math.abs(p - q)} ${Math.abs(p - q) === 1 ? "part" : "parts"} of the ratio, so the difference of ${D} gives the size of one part.`,
            `${D} ÷ ${Math.abs(p - q)} = ${k} per part, so there are ${p} × ${k} = ${A} ${what(c.a)} and ${q} × ${k} = ${B} ${what(c.b)}${askT ? `, ${T} ${c.u} in all` : ""}.`,
            `${Math.max(A, B)} − ${Math.min(A, B)} = ${D}, and ${A} : ${B} simplifies to ${p} : ${q}.`,
            `The difference ${D} is ${Math.abs(p - q)} ${Math.abs(p - q) === 1 ? "part" : "parts"}, not one part per unit of the ratio; multiplying ${D} by ${p + q} treats it as a single part.`) });
      }
      // hard: after adding x of one part, the ratio becomes p2 : q2
      const addTo = ri(0, 1) === 1 ? "a" : "b";
      const x = U.ri(2, 12);
      const A2 = addTo === "a" ? A + x : A, B2 = addTo === "b" ? B + x : B;
      const g = U.gcd(A2, B2), p2 = A2 / g, q2 = B2 / g;
      if (p2 > 15 || q2 > 15 || (p2 === p && q2 === q)) return null;
      const what = (nm) => (c.count ? nm : `${c.u} of ${nm}`);
      const stem = `${c.inW}, the ratio of ${c.a} to ${c.b} is ${p} to ${q}. After ${x} more ${what(addTo === "a" ? c.a : c.b)} are added, the ratio becomes ${p2} to ${q2}. How many ${what(c.a)} ${addTo === "a" ? "were there before the addition" : "are there"}?`;
      const key = A;
      // Errors: treat the new ratio as the old; add x to both parts; solve with the wrong part.
      const dPart = addTo === "a" ? p2 - p : q2 - q;
      const diffK = dPart > 0 && isInt(x / dPart) ? x / dPart : null;
      const wrongs = [[addTo === "a" ? A2 : B2, addTo === "a" ? "mn-ratio-after-not-before" : "mn-ratio-wrong-part"], [B, "mn-ratio-other-part"], [diffK !== null ? p * diffK : null, "mn-ratio-difference-parts"], [isInt(x * p / (p + q)) ? x * p / (p + q) : null, "mn-ratio-split-added"], [k !== A ? k : null, "mn-ratio-multiplier"]];
      const ok = wrongs.filter(w => w[0] !== null && w[0] !== key && w[0] > 0).filter((w, i, arr) => arr.findIndex(z => z[0] === w[0]) === i).map(w => [fmt(w[0]), w[1]]);
      return either(wantTyped, { d, topic: RA, hint: H, ctx: c.id + "-h", stem, key: fmt(key), answer: key, wrongs: ok,
        ex: ex(`Write the amounts as ${co(p)}k and ${co(q)}k, add ${x} to the right one, and set the new ratio equal to ${p2} : ${q2}.`,
          `${addTo === "a" ? `(${co(p)}k + ${x})/${co(q)}k` : `${co(p)}k/(${co(q)}k + ${x})`} = ${p2}/${q2} gives k = ${k}, so there ${addTo === "a" ? "were" : "are"} ${p} × ${k} = ${A} ${c.u} of ${c.a}${addTo === "a" ? " before" : ""}.`,
          `${A2} : ${B2} simplifies to ${p2} : ${q2}.`,
          `Adding to one part changes the ratio, so the old and new ratios can't share the same multiplier; using one ratio for both is the trap.`) });
    },
  });

  return { fams, mean, median };
};
