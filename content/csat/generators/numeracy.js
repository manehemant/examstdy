/*
 * CSAT basic-numeracy generators (bank csat, chapter csat.numeracy).
 *
 * Each family takes a seeded PRNG and returns one mcq-single item body:
 * the stem, four options (each with its value and the slip that leads to it),
 * the key, an explanation and a hint. The key is computed here with exact
 * integer/rational arithmetic; parameters are drawn by rejection until every
 * option is a clean, distinct value. build.js turns these into schema items.
 *
 * The same (family, seed) always gives the same item (mulberry32 PRNG).
 * Units: money in rupees, lengths in metres, speeds in km/h (converted to m/s
 * with 5/18), time in seconds, minutes or days as each stem states.
 */
"use strict";

function mulberry32(seed) {
  // Mix the seed first so that nearby seeds give unrelated streams.
  let a = Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  a = Math.imul(a ^ (a >>> 13), 0xc2b2ae35) >>> 0;
  a = (a ^ (a >>> 16)) >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => a / gcd(a, b) * b;
const isInt = (x) => Math.abs(x - Math.round(x)) < 1e-9;
// Up to `dp` decimals, trailing zeros dropped; exact only (null if not exact at dp).
function dec(x, dp) {
  const s = Math.round(x * 10 ** dp) / 10 ** dp;
  if (Math.abs(s - x) > 1e-9) return null;
  return String(s);
}
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const num = (n) => Number(n).toLocaleString("en-IN");
const numM = (n) => num(n).replace(/,/g, "{,}");   // inside $...$: no punctuation space after the comma
function frac(p, q) { const g = gcd(p, q); p /= g; q /= g; return q === 1 ? String(p) : `\\dfrac{${p}}{${q}}`; }

// Options: [{ v: number, text, why }], first one is the key. Distinct values required.
function distinct(opts) { return new Set(opts.map(o => o.v.toFixed(9))).size === opts.length && new Set(opts.map(o => o.text)).size === opts.length; }

const FAMILIES = {
  // ---------------------------------------------------------------------
  "pct-successive": {
    topic: "csat.numeracy.percent-ratio",
    make(rng) {
      const a = pick(rng, [10, 20, 25, 30, 40, 50]);
      const b = pick(rng, [10, 20, 25, 30, 40, 50]);
      const c = a - b - a * b / 100;           // net % change, exact
      const lab = (x) => { const s = dec(Math.abs(x), 2); return x > 0 ? `An increase of ${s}%` : x < 0 ? `A decrease of ${s}%` : "No change"; };
      if (c === 0) return null;
      const opts = [
        { v: c, text: lab(c), why: "" },
        { v: a - b, text: lab(a - b), why: "Adds and subtracts the two percentages directly, but the second change applies to the already raised price." },
        { v: a - b + a * b / 100, text: lab(a - b + a * b / 100), why: `Gets the cross term $\\tfrac{${a}\\times${b}}{100}$ right but adds it instead of subtracting it.` },
        { v: -c, text: lab(-c), why: "Gets the size of the change right but its direction wrong." },
      ];
      if (!distinct(opts) || opts.some(o => dec(Math.abs(o.v), 2) === null)) return null;
      return {
        params: { a, b }, level: Math.abs(a - b) < 15 ? "easy" : "medium", toughness: 2,
        stem: `The price of an article is first increased by ${a}%, and the new price is then reduced by ${b}%. What is the overall change in the price compared with the original price?`,
        explanation: `Take the original price as 100. After a ${a}% rise it is ${100 + a}. A ${b}% cut on ${100 + a} removes ${dec((100 + a) * b / 100, 2)}, leaving ${dec((100 + a) * (100 - b) / 100, 2)}. The net change is $${a} - ${b} - \\tfrac{${a}\\times${b}}{100} = ${dec(c, 2)}$, so the answer is: ${lab(c).toLowerCase()}.`,
        hint: "The second percentage is taken on the new price, not on the original one.",
        opts, sort: "value",
      };
    },
  },
  // ---------------------------------------------------------------------
  "ratio-difference": {
    topic: "csat.numeracy.percent-ratio",
    make(rng) {
      const names = pick(rng, [["Anil", "Bina", "Chetan"], ["Farah", "Gopal", "Hema"], ["Ishaan", "Jaya", "Kabir"]]);
      const p = int(rng, 2, 7), q = int(rng, 2, 9), r = int(rng, 3, 11);
      if (!(r > p) || q === r || q === p || gcd(gcd(p, q), r) !== 1) return null;
      const S = p + q + r;
      const unit = pick(rng, [150, 200, 250, 300, 400, 500, 600]);
      const N = S * unit;
      const ans = (r - p) * unit;
      const d1 = r * unit;                       // C's whole share
      const d2 = (r - p) * N / (r + p);          // ignores B
      const d3 = Math.abs(q - p) * unit;         // B's and C's terms swapped
      if (!isInt(d2)) return null;
      const opts = [
        { v: ans, text: inr(ans), why: "" },
        { v: d1, text: inr(d1), why: `This is ${names[2]}'s whole share, not the difference.` },
        { v: d2, text: inr(d2), why: `Splits the whole sum between ${names[0]} and ${names[2]} only, leaving out ${names[1]}'s part.` },
        { v: d3, text: inr(d3), why: `Reads the ratio terms in the wrong order and uses ${names[1]}'s term in place of ${names[2]}'s.` },
      ];
      if (!distinct(opts)) return null;
      return {
        params: { p, q, r, N }, level: "easy", toughness: 2,
        stem: `A sum of ${inr(N)} is divided among ${names[0]}, ${names[1]} and ${names[2]} in the ratio $${p} : ${q} : ${r}$. How much more does ${names[2]} receive than ${names[0]}?`,
        explanation: `The ratio has $${p} + ${q} + ${r} = ${S}$ parts, so one part is $${numM(N)} \\div ${S} = ${unit}$ rupees. ${names[2]} gets ${r} parts and ${names[0]} gets ${p}, a difference of $${r - p} \\times ${unit} = ${ans}$, that is ${inr(ans)}.`,
        hint: "Find the value of one part of the ratio first.",
        opts, sort: "value",
      };
    },
  },
  // ---------------------------------------------------------------------
  "avg-teacher": {
    topic: "csat.numeracy.averages-mixtures",
    make(rng) {
      const n = int(rng, 20, 40);
      const A = int(rng, 11, 16);
      const d = pick(rng, [1, 1, 0.5]);
      const T = A + (n + 1) * d;
      if (!isInt(T) || T < 30 || T > 60) return null;
      const opts = [
        { v: T, text: `${T} years`, why: "" },
        { v: A + n * d, text: `${dec(A + n * d, 1)} years`, why: `Multiplies the rise by the ${n} students only and forgets that the new average is over ${n + 1} people.` },
        { v: A + (n - 1) * d, text: `${dec(A + (n - 1) * d, 1)} years`, why: `Uses ${n - 1} people, one fewer than the class, instead of ${n + 1}.` },
        { v: (n + 1) * d, text: `${dec((n + 1) * d, 1)} years`, why: `Finds the extra $${n + 1} \\times ${dec(d, 1)}$ years the teacher adds but forgets to add the old average of ${A} years.` },
      ];
      if (!distinct(opts) || opts.some(o => !isInt(o.v * 2))) return null;
      return {
        params: { n, A, d }, level: "easy", toughness: 2,
        stem: `The average age of the ${n} students in a class is ${A} years. When the teacher's age is included, the average rises by ${d === 1 ? "1 year" : "half a year"}. What is the teacher's age?`,
        explanation: `The students' ages total $${n} \\times ${A} = ${n * A}$. With the teacher there are ${n + 1} people averaging ${dec(A + d, 1)} years, a total of $${n + 1} \\times ${dec(A + d, 1)} = ${dec((n + 1) * (A + d), 1)}$. The teacher is $${dec((n + 1) * (A + d), 1)} - ${n * A} = ${T}$ years old (in short, $${A} + ${n + 1} \\times ${dec(d, 1)}$).`,
        hint: "Compare the total of all ages before and after the teacher is counted.",
        opts, sort: "value",
      };
    },
  },
  // ---------------------------------------------------------------------
  "mixture-replacement": {
    topic: "csat.numeracy.averages-mixtures",
    make(rng) {
      const V = pick(rng, [40, 50, 60, 80, 100]);
      const f = pick(rng, [[1, 10], [1, 5], [1, 4]]);
      const x = V * f[0] / f[1];
      const t = pick(rng, [2, 3]);
      if (!isInt(x)) return null;
      const keep = 1 - f[0] / f[1];
      const ans = V * keep ** t;
      const opts = [
        { v: ans, text: `${dec(ans, 3)} litres`, why: "" },
        { v: V - t * x, text: `${dec(V - t * x, 3)} litres`, why: `Subtracts ${x} litres of milk each time, but later draws take out a mixture, which has less milk in it.` },
        { v: V * keep ** (t - 1), text: `${dec(V * keep ** (t - 1), 3)} litres`, why: `Applies the reduction factor ${t - 1} time${t - 1 === 1 ? "" : "s"} instead of ${t}.` },
        { v: V * keep ** (t + 1), text: `${dec(V * keep ** (t + 1), 3)} litres`, why: `Applies the reduction factor ${t + 1} times instead of ${t}.` },
      ];
      if (!distinct(opts) || opts.some(o => dec(o.v, 3) === null || o.v <= 0)) return null;
      const times = t === 2 ? "once more" : "twice more";
      return {
        params: { V, x, t }, level: "medium-hard", toughness: 3,
        stem: `A can holds ${V} litres of pure milk. ${x} litres are taken out and replaced with water. This is then done ${times} with the mixture. How much milk is left in the can at the end?`,
        explanation: `Each round removes $\\tfrac{${x}}{${V}} = \\tfrac{${f[0]}}{${f[1]}}$ of whatever milk is in the can, so the milk is multiplied by $\\tfrac{${f[1] - f[0]}}{${f[1]}}$ each round. After ${t} rounds: $${V} \\times \\left(\\tfrac{${f[1] - f[0]}}{${f[1]}}\\right)^{${t}} = ${dec(ans, 3)}$ litres.`,
        hint: "Each replacement removes the same fraction of the milk then present, not the same amount.",
        opts, sort: "value",
      };
    },
  },
  // ---------------------------------------------------------------------
  "trains-crossing": {
    topic: "csat.numeracy.time-work-speed",
    make(rng) {
      const L1 = 10 * int(rng, 10, 30), L2 = 10 * int(rng, 10, 30);
      const s1 = 6 * int(rng, 8, 16), s2 = 6 * int(rng, 5, 12);
      if (s1 <= s2) return null;
      const rel = (s) => s * 5 / 18;               // km/h -> m/s
      const ans = (L1 + L2) / rel(s1 + s2);
      const dSame = (L1 + L2) / rel(s1 - s2);
      const dOne = L1 / rel(s1 + s2);
      if (![ans, dSame, dOne].every(isInt)) return null;
      // Fourth option: only the longer train's length (needs L1 < L2 so it differs from dOne).
      const dLong = Math.max(L1, L2) / rel(s1 + s2);
      if (!isInt(dLong) || dLong === dOne) return null;
      const opts = [
        { v: ans, text: `${ans} seconds`, why: "" },
        { v: dSame, text: `${dSame} seconds`, why: "Uses the difference of the speeds, which is right only for trains moving in the same direction." },
        { v: dOne, text: `${dOne} seconds`, why: "Counts only the first train's length; the trains have crossed only when both lengths have been covered." },
        { v: dLong, text: `${dLong} seconds`, why: "Counts only the longer train's length instead of the sum of both lengths." },
      ];
      if (L1 === L2 || !distinct(opts)) return null;
      return {
        params: { L1, L2, s1, s2 }, level: "medium", toughness: 3,
        stem: `A train ${L1} m long running at ${s1} km/h meets a train ${L2} m long running at ${s2} km/h on a parallel track in the opposite direction. How long do the two trains take to cross each other completely?`,
        explanation: `Moving towards each other, the relative speed is $${s1} + ${s2} = ${s1 + s2}$ km/h $= ${s1 + s2} \\times \\tfrac{5}{18} = ${dec(rel(s1 + s2), 4)}$ m/s. They must together cover both lengths, $${L1} + ${L2} = ${L1 + L2}$ m. Time $= \\tfrac{${L1 + L2}}{${dec(rel(s1 + s2), 4)}} = ${ans}$ seconds.`,
        hint: "Find the relative speed in m/s and the total distance to be covered.",
        opts, sort: "value",
      };
    },
  },
  // ---------------------------------------------------------------------
  "work-leaves": {
    topic: "csat.numeracy.time-work-speed",
    make(rng) {
      const names = pick(rng, [["Ravi", "Sunita"], ["Meena", "Arjun"], ["Pooja", "Deepak"]]);
      const a = int(rng, 8, 30), b = int(rng, 10, 40), k = int(rng, 2, 8);
      if (a === b) return null;
      // remaining work after k days together, exact rational: 1 - k(a+b)/(ab)
      const remNum = a * b - k * (a + b), den = a * b;
      if (remNum <= 0) return null;
      const daysB = b * remNum / den;            // B finishes alone
      const daysA = a * remNum / den;            // wrong worker
      if (!isInt(daysB) || !isInt(daysA)) return null;
      const opts = [
        { v: daysB, text: `${daysB} days`, why: "" },
        { v: daysB + k, text: `${daysB + k} days`, why: `This is the total time for the whole job; the question asks only for the days ${names[1]} works alone.` },
        { v: b - k, text: `${b - k} days`, why: `Assumes ${names[1]} alone still has ${b} days of work minus the ${k} days already spent, ignoring what ${names[0]} did.` },
        { v: daysA, text: `${daysA} days`, why: `Gives the time ${names[0]} would need for the remaining work, not ${names[1]}.` },
      ];
      if (!distinct(opts) || opts.some(o => o.v <= 0)) return null;
      const g = gcd(remNum, den);
      return {
        params: { a, b, k }, level: "medium", toughness: 3,
        stem: `${names[0]} can finish a piece of work in ${a} days and ${names[1]} can finish it in ${b} days. They work together for ${k} days, and then ${names[0]} leaves. In how many more days will ${names[1]} finish the remaining work?`,
        explanation: `Together they do $\\tfrac{1}{${a}} + \\tfrac{1}{${b}} = ${frac(a + b, a * b)}$ of the work per day, so in ${k} days they finish $${frac(k * (a + b), a * b)}$. The rest, $${frac(remNum / g, den / g)}$, takes ${names[1]} $${frac(remNum / g, den / g)} \\times ${b} = ${daysB}$ days.`,
        hint: "Work out what fraction of the job is left when the first worker leaves.",
        opts, sort: "value",
      };
    },
  },
  // ---------------------------------------------------------------------
  "ci-si-difference": {
    topic: "csat.numeracy.profit-interest",
    make(rng) {
      const P = 1000 * int(rng, 5, 60);
      const r = pick(rng, [4, 5, 6, 8, 10, 12, 15, 20]);
      const ans = P * r * r / 10000;
      const d1 = P * r / 100;
      const d2 = 2 * ans;
      const d3 = P * r * r * (300 + r) / 1000000;
      if (![ans, d1, d2, d3].every(isInt)) return null;
      const opts = [
        { v: ans, text: inr(ans), why: "" },
        { v: d1, text: inr(d1), why: "This is one year's simple interest, not the difference between the two kinds of interest." },
        { v: d2, text: inr(d2), why: "Counts the interest-on-interest twice; in two years it arises only once, on the first year's interest." },
        { v: d3, text: inr(d3), why: "This is the difference over three years, not two." },
      ];
      if (!distinct(opts)) return null;
      return {
        params: { P, r }, level: "medium", toughness: 2,
        stem: `What is the difference between the compound interest (compounded annually) and the simple interest on ${inr(P)} for 2 years at ${r}% per annum?`,
        explanation: `Simple interest for each year is $${numM(P)} \\times \\tfrac{${r}}{100} = ${numM(d1)}$. Compound interest earns the same in the first year, and in the second year also earns interest on the first year's ${inr(d1)}: $${numM(d1)} \\times \\tfrac{${r}}{100} = ${numM(ans)}$. That extra ${inr(ans)} is the difference ($P\\left(\\tfrac{r}{100}\\right)^2$).`,
        hint: "Over two years, compound interest exceeds simple interest only by the interest on the first year's interest.",
        opts, sort: "value",
      };
    },
  },
  // ---------------------------------------------------------------------
  "markup-discount": {
    topic: "csat.numeracy.profit-interest",
    make(rng) {
      const m = pick(rng, [20, 25, 30, 40, 50, 60]);
      const d = pick(rng, [10, 15, 20, 25]);
      const p = m - d - m * d / 100;
      if (p <= 0) return null;
      const onMarkup = m * (100 - d) / 100;       // discount taken off the markup only
      const lab = (x) => `${dec(x, 2)}%`;
      const opts = [
        { v: p, text: lab(p), why: "" },
        { v: m - d, text: lab(m - d), why: "Subtracts the discount from the markup directly, but the discount is on the marked price, not on the cost." },
        { v: m - d + m * d / 100, text: lab(m - d + m * d / 100), why: `Gets the term $\\tfrac{${m}\\times${d}}{100}$ right but adds it instead of subtracting it.` },
        { v: onMarkup, text: lab(onMarkup), why: `Takes the ${d}% discount off the ${m}% markup only, as if the discount came out of the profit margin rather than the whole marked price.` },
      ];
      if (!distinct(opts) || opts.some(o => dec(o.v, 2) === null)) return null;
      return {
        params: { m, d }, level: "medium", toughness: 2,
        stem: `A shopkeeper marks an article ${m}% above its cost price and then allows a discount of ${d}% on the marked price. What is his profit as a percentage of the cost price?`,
        explanation: `Let the cost price be 100. The marked price is ${100 + m}. A ${d}% discount on ${100 + m} is ${dec((100 + m) * d / 100, 2)}, so the selling price is ${dec((100 + m) * (100 - d) / 100, 2)}. Profit $= ${dec(p, 2)}$ on a cost of 100, that is ${lab(p)}.`,
        hint: "Take the cost price as 100 and work out the selling price step by step.",
        opts, sort: "value",
      };
    },
  },
  // ---------------------------------------------------------------------
  "lcm-bells": {
    topic: "csat.numeracy.number-system",
    make(rng) {
      const pool = [6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36, 40, 45];
      const a = pick(rng, pool), b = pick(rng, pool), c = pick(rng, pool);
      if (!(a < b && b < c)) return null;
      const L = lcm(lcm(a, b), c);
      if (L % 60 !== 0 || L / 60 > 30 || L / 60 < 2) return null;
      const ab = lcm(a, b), bc = lcm(b, c);
      const prod = a * b * c;
      const mins = (x) => `${dec(x, 2)} minute${x === 1 ? "" : "s"}`;
      const cand = [
        { v: L / 60, text: mins(L / 60), why: "" },
        { v: ab / 60, text: mins(ab / 60), why: `This is the LCM of ${a} and ${b} only; the bell ringing every ${c} seconds is left out.` },
        { v: bc / 60, text: mins(bc / 60), why: `This is the LCM of ${b} and ${c} only; the bell ringing every ${a} seconds is left out.` },
        { v: prod / 60, text: mins(prod / 60), why: "Multiplies the three intervals; the product is a common multiple but not the least one." },
        { v: 2 * L / 60, text: mins(2 * L / 60), why: "This is the second time they ring together after the start, not the first." },
      ];
      // key + the first three of LCM(a,b), LCM(b,c), product, twice the LCM that are whole minutes
      const opts = [cand[0]];
      for (const o of cand.slice(1)) {
        if (opts.length === 4) break;
        if (o.v > 0 && isInt(o.v) && o.v !== L / 60 && !opts.some(x => x.v === o.v) && o.v <= 400) opts.push(o);
      }
      if (opts.length !== 4 || !distinct(opts)) return null;
      return {
        params: { a, b, c }, level: "easy", toughness: 2,
        stem: `Three bells ring at intervals of ${a}, ${b} and ${c} seconds. They ring together at 9:00 a.m. After how many minutes will they next ring together?`,
        explanation: `They next ring together after the least common multiple of the intervals: $\\operatorname{LCM}(${a}, ${b}, ${c}) = ${L}$ seconds $= ${L / 60}$ minutes.`,
        hint: "Look for the smallest time that is a multiple of every interval.",
        opts, sort: "value",
      };
    },
  },
  // ---------------------------------------------------------------------
  "prob-two-draws": {
    topic: "csat.numeracy.counting-probability",
    make(rng) {
      const r = int(rng, 3, 7), b = int(rng, 2, 7), n = r + b;
      const P = [r * (r - 1), n * (n - 1)];
      const cand = [
        { p: P, why: "" },
        { p: [r * r, n * n], why: "Treats the draws as independent, as if the first ball were put back before the second draw." },
        { p: [r * (r - 1), n * n], why: "Reduces the red count for the second draw but forgets that the total also falls by one." },
        { p: [r - 1, n - 1], why: "This is only the chance that the second ball is red given that the first was red." },
      ];
      const opts = cand.map(o => ({ v: o.p[0] / o.p[1], text: `$${frac(o.p[0], o.p[1])}$`, why: o.why }));
      if (!distinct(opts)) return null;
      return {
        params: { r, b }, level: "medium", toughness: 3,
        stem: `A bag contains ${r} red balls and ${b} blue balls. Two balls are drawn at random, one after the other, without replacement. What is the probability that both are red?`,
        explanation: `First ball red: $\\tfrac{${r}}{${n}}$. Then ${r - 1} red balls remain out of ${n - 1}: $\\tfrac{${r - 1}}{${n - 1}}$. Both: $\\tfrac{${r}}{${n}} \\times \\tfrac{${r - 1}}{${n - 1}} = ${frac(P[0], P[1])}$.`,
        hint: "After the first red ball is taken out, both the red count and the total fall by one.",
        opts, sort: "value",
      };
    },
  },
};

// Run a family from a seed: rejection-sample with one PRNG stream.
function generate(family, seed) {
  const F = FAMILIES[family];
  if (!F) throw new Error("unknown family " + family);
  const rng = mulberry32(seed);
  for (let i = 0; i < 20000; i++) {
    const body = F.make(rng);
    if (body) {
      const order = body.opts.map((o, i) => ({ o, i }));
      order.sort((x, y) => x.o.v - y.o.v);
      const options = order.map(x => x.o.text);
      const why = order.map(x => x.o.why);
      const correct = order.findIndex(x => x.i === 0);
      return { topic: F.topic, ...body, options, why, correct, tries: i + 1 };
    }
  }
  throw new Error(`${family} seed ${seed}: no valid parameters in 20000 tries`);
}

module.exports = { FAMILIES, generate, mulberry32 };
