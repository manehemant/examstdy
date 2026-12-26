/*
 * lom-dynamics: Newton's laws with pulleys, inclines, friction, lifts and banked
 * roads; g = 10 m s^-2, light inextensible strings, light frictionless pulleys.
 *
 *   atwood (mcq-single)        two blocks over a fixed pulley: acceleration or tension.
 *   table (numeric)            block on a rough table pulled by a hanging block:
 *                              acceleration or tension (integer keys).
 *   incline-down (numeric)     released on a rough incline: speed after a distance,
 *                              distance to reach a speed, or time to slide a distance.
 *   incline-up (numeric)       projected up a rough incline: distance or time to stop.
 *   lift (mcq-single)          scale reading in an accelerating lift, with the
 *                              direction of acceleration given only through
 *                              "moving up/down, speeding up/slowing down"; the
 *                              person's mass or weight is given.
 *   banked (numeric)           banked curve with no friction needed: the speed for a
 *                              radius or the radius for a speed.
 *
 * The mcq-single questions use targetRank/straddle (lib.js): the key's sorted
 * position is uniform for atwood tension, and weighted towards the ranks the
 * natural slips allow for atwood acceleration and lift (every rank still drawn).
 */
"use strict";
const { pick, Retry, q, G, nice, num, u, mcq, targetRank, keep, straddle } = require("./lib.js");

// The natural acceleration slips (net force over one mass, a weight left out, the
// relative acceleration) all overestimate a; the only natural one below it is the
// centre-of-mass acceleration. So the acceleration key sits low a little more
// often (weights kept between 0.15 and 0.35), and the weak slips (halved, the
// lighter block's net force over a mass, T/m1, ...) only fill a short side.
const ATWOOD_ACCEL_RANKS = [0.35, 0.3, 0.2, 0.15];
function atwood(r, ctx) {
  const ask = keep(ctx, "ask", () => pick(r, ["accel", "tension"]));
  const rank = targetRank(r, ctx, 3, ask === "accel" ? ATWOOD_ACCEL_RANKS : null);
  const M1 = pick(r, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20]), M2 = pick(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14]);
  if (M2 >= M1 || M1 > 2 * M2) throw new Retry();   // keeps every distractor below g
  const m1 = q(M1, "kg"), m2 = q(M2, "kg"), sum = m1.add(m2);
  const a = m1.sub(m2).mul(G).div(sum);
  const T = m1.mul(m2).mul(2).mul(G).div(sum);
  if (!nice(a.as("mps2"), 2)) throw new Retry("a is shown in the explanation");
  const head = `Two blocks of masses ${u(M1, "kg")} and ${u(M2, "kg")} hang at the two ends of a light inextensible string that passes over a light frictionless pulley fixed to the ceiling. The blocks are released from rest. Take $g = 10\\ \\text{m s}^{-2}$.`;
  const sol = `For the heavier block, $m_1g - T = m_1a$; for the lighter one, $T - m_2g = m_2a$. Adding, $a = \\dfrac{(m_1 - m_2)g}{m_1 + m_2} = \\dfrac{(${M1} - ${M2}) \\times 10}{${M1 + M2}} = ${num(a.as("mps2"))}\\ \\text{m s}^{-2}$.`;
  let key, slips, stem, explanation, unit, hint;
  if (ask === "accel") {
    unit = "mps2";
    key = { v: a.as("mps2"), key: true };
    slips = [
      { v: m1.sub(m2).mul(G).div(m1).as("mps2"), why: "This divides the net force by the heavier mass only; both blocks are accelerated by it." },
      { v: m1.mul(G).div(sum).as("mps2"), why: "This leaves out the lighter block's weight, which opposes the motion." },
      { v: m1.sub(m2).mul(G).div(m2).as("mps2"), why: "This divides the net force by the lighter mass only." },
      { v: a.mul(2).as("mps2"), why: "This is the acceleration of one block relative to the other; each block's own acceleration is half of it." },
      { v: a.mul(m1.sub(m2).div(sum)).as("mps2"), why: "This is the acceleration of the centre of mass of the two blocks, $\\tfrac{m_1 - m_2}{m_1 + m_2}a$; each block moves with $a$ itself." },
      { v: a.div(2).as("mps2"), weak: true, why: "This halves the correct value, as if each block felt only half the net force." },
      { v: a.mul(m2).div(m1).as("mps2"), weak: true, why: "This divides the lighter block's net force, $T - m_2g = m_2a$, by the heavier mass." },
      { v: a.mul(m2).div(sum).as("mps2"), weak: true, why: "This divides the lighter block's net force, $T - m_2g = m_2a$, by the total mass." },
      { v: m1.sub(m2).mul(G).div(m1.mul(2)).as("mps2"), weak: true, why: "This divides the net force by the heavier mass and then halves it for two blocks; the net force accelerates the total mass $m_1 + m_2$." },
      { v: T.div(m1).as("mps2"), weak: true, why: "This divides the tension by the heavier mass but leaves out that block's weight: $m_1g - T = m_1a$." },
    ];
    stem = `${head} What is the magnitude of the acceleration of each block?`;
    explanation = sol;
    hint = "Write Newton's second law for each block.";
  } else {
    unit = "N";
    key = { v: T.as("N"), key: true };
    // The tension lies strictly between the two weights, so a student can rule out
    // anything outside (m2 g, m1 g) without solving: at most one option (`out`) may lie
    // there, and the others are slips with a wrong acceleration in T = m2(g + a).
    const aWrong = (x) => m2.mul(G.add(x)).as("N");
    slips = [
      { v: sum.mul(G).div(2).as("N"), why: "This averages the two weights; the tension is $2m_1m_2g/(m_1 + m_2)$, which is less than the average." },
      { v: aWrong(m1.sub(m2).mul(G).div(m1)), why: "This uses $a = (m_1 - m_2)g/m_1$, the net force divided by the heavier mass only, in $T = m_2(g + a)$; both blocks are accelerated by the net force." },
      { v: aWrong(a.mul(2)), why: "This uses $2a$, the acceleration of one block relative to the other, in $T = m_2(g + a)$; each block accelerates at $a$." },
      { v: aWrong(a.mul(m1.sub(m2).div(sum))), why: "This uses the acceleration of the centre of mass, $\\tfrac{m_1 - m_2}{m_1 + m_2}a$, in $T = m_2(g + a)$; the lighter block accelerates at $a$ itself." },
      { v: m2.mul(G).as("N"), out: true, why: "This is the lighter block's weight; the tension must exceed it to accelerate that block upward." },
      { v: m1.mul(G).as("N"), out: true, why: "This is the heavier block's weight; the tension must be less than it, since that block accelerates downward." },
      { v: aWrong(a.div(2)), weak: true, why: "This uses half the acceleration in $T = m_2(g + a)$." },
      { v: m1.mul(G.sub(a.div(2))).as("N"), weak: true, why: "This uses half the acceleration in $T = m_1(g - a)$." },
      { v: m1.mul(m2).mul(G).div(sum).as("N"), weak: true, out: true, why: "This drops the factor 2 in $T = 2m_1m_2g/(m_1 + m_2)$." },
      { v: m2.mul(G.sub(a)).as("N"), weak: true, out: true, why: "This is $m_2(g - a)$, as if the lighter block accelerated downward; it accelerates upward, so $T = m_2(g + a)$." },
      { v: m1.mul(G.add(a)).as("N"), weak: true, out: true, why: "This is $m_1(g + a)$, as if the heavier block accelerated upward; it accelerates downward, so $T = m_1(g - a)$." },
    ];
    stem = `${head} What is the tension in the string?`;
    explanation = `${sol} Then $T = m_2(g + a) = \\dfrac{2m_1m_2g}{m_1 + m_2} = ${num(T.as("N"))}\\ \\text{N}$.`;
    hint = "Write Newton's second law for each block.";
  }
  if (!nice(key.v, 2)) throw new Retry();
  const cands = straddle(r, key, slips, rank, 3, ask === "tension" ? { maxOut: 1 } : {});
  for (const c of cands) c.text = u(c.v, unit);
  return { topic: "phy.laws-of-motion.newton-laws", qtype: "mcq-single", variant: ask, stem, explanation, hint, ...mcq(cands) };
}

function table(r) {
  const MB = pick(r, [2, 3, 4, 5, 6, 8, 10]), MH = pick(r, [1, 2, 3, 4, 5, 6]);
  const MU = pick(r, [0.1, 0.2, 0.25, 0.4, 0.5]);
  const ask = pick(r, ["accel", "tension"]);
  const M = q(MB, "kg"), m = q(MH, "kg");
  const drive = m.mul(G), fric = M.mul(G).mul(MU);
  if (drive.as("N") <= fric.as("N")) throw new Retry("does not move");
  const a = drive.sub(fric).div(M.add(m));
  const T = m.mul(G.sub(a));
  const av = a.as("mps2"), Tv = T.as("N");
  const val = ask === "accel" ? av : Tv;
  if (!nice(val, 0) || !nice(av, 2)) throw new Retry();
  const head = `A block of mass ${u(MB, "kg")} lies on a horizontal table. It is tied to a light string that runs horizontally to a light frictionless pulley at the edge of the table and then down to a hanging block of mass ${u(MH, "kg")}. The coefficient of friction between the block and the table is $${num(MU)}$ (take the static and kinetic values as equal). The system is released from rest. Take $g = 10\\ \\text{m s}^{-2}$.`;
  const sol = `The hanging weight $${MH} \\times 10 = ${num(drive.as("N"))}\\ \\text{N}$ exceeds the limiting friction $${num(MU)} \\times ${MB} \\times 10 = ${num(fric.as("N"))}\\ \\text{N}$, so the blocks move. For the system, $a = \\dfrac{mg - \\mu Mg}{M + m} = \\dfrac{${num(drive.as("N"))} - ${num(fric.as("N"))}}{${MB + MH}} = ${num(av)}\\ \\text{m s}^{-2}$.`;
  if (ask === "accel") return {
    topic: "phy.laws-of-motion.friction", qtype: "numeric",
    stem: `${head} What is the acceleration of the blocks, in $\\text{m s}^{-2}$?`,
    explanation: sol,
    hint: "Draw the forces on each block, including friction on the table.",
    key: { answers: [num(av)], integer: true, unit: "m s^-2" },
  };
  return {
    topic: "phy.laws-of-motion.friction", qtype: "numeric",
    stem: `${head} What is the tension in the string, in newtons?`,
    explanation: `${sol} For the hanging block, $mg - T = ma$, so $T = m(g - a) = ${MH} \\times (10 - ${num(av)}) = ${num(Tv)}\\ \\text{N}$.`,
    hint: "Draw the forces on each block, including friction on the table.",
    key: { answers: [num(Tv)], integer: true, unit: "N" },
  };
}

const INCL = [
  { deg: 37, s: 0.6, c: 0.8, given: "$\\sin 37^\\circ = 0.6$, $\\cos 37^\\circ = 0.8$" },
  { deg: 53, s: 0.8, c: 0.6, given: "$\\sin 53^\\circ = 0.8$, $\\cos 53^\\circ = 0.6$" },
];
const MUS = [0.1, 0.125, 0.2, 0.25, 0.3, 0.375, 0.4, 0.5, 0.6, 0.625, 0.7, 0.75, 0.8, 0.875, 1];
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Asks the speed after sliding a distance, the distance to reach a speed, or the
// time to slide a distance (integer keys).
function inclineDown(r) {
  const A = pick(r, INCL);
  const MU = pick(r, MUS);
  const ask = pick(r, ["speed", "distance", "time"]);
  if (MU >= A.s / A.c) throw new Retry("does not slide");
  const aq = G.mul(A.s - MU * A.c);
  const av = aq.as("mps2");
  const head = `A small block is released from rest on a rough plane inclined at $${A.deg}^\\circ$ to the horizontal and slides down it. The coefficient of kinetic friction between the block and the plane is $${num(MU)}$.`;
  const tail = `Take $g = 10\\ \\text{m s}^{-2}$, ${A.given}.`;
  const accel = `Along the plane, $ma = mg\\sin\\theta - \\mu mg\\cos\\theta$, so $a = 10(${num(A.s)} - ${num(MU)} \\times ${num(A.c)}) = ${num(av)}\\ \\text{m s}^{-2}$ (the mass cancels).`;
  const out = { topic: "phy.laws-of-motion.friction", qtype: "numeric", variant: ask, hint: "Draw the forces on the block as it slides." };
  if (ask === "speed") {
    const L = pick(r, range(1, 50));
    const v = aq.mul(q(L, "m")).mul(2).sqrt().as("mps");
    if (!nice(v, 0)) throw new Retry();
    return { ...out,
      stem: `${head} What is its speed, in $\\text{m s}^{-1}$, after it has slid ${u(L, "m")} along the plane? ${tail}`,
      explanation: `${accel} From rest, $v = \\sqrt{2aL} = \\sqrt{2 \\times ${num(av)} \\times ${L}} = ${num(v)}\\ \\text{m s}^{-1}$.`,
      key: { answers: [num(v)], integer: true, unit: "m s^-1" } };
  }
  if (ask === "distance") {
    const V = pick(r, range(2, 20));
    const L = q(V, "mps").pow2().div(aq.mul(2)).as("m");
    if (!nice(L, 0) || L > 60) throw new Retry();
    return { ...out,
      stem: `${head} How far, in metres, must it slide along the plane to reach a speed of ${u(V, "mps")}? ${tail}`,
      explanation: `${accel} From rest, $v^2 = 2aL$, so $L = \\dfrac{v^2}{2a} = \\dfrac{${V}^2}{2 \\times ${num(av)}} = ${num(L)}\\ \\text{m}$.`,
      key: { answers: [num(L)], integer: true, unit: "m" } };
  }
  const L = pick(r, range(1, 60));
  const t = q(L, "m").mul(2).div(aq).sqrt().as("s");
  if (!nice(t, 0)) throw new Retry();
  return { ...out,
    stem: `${head} How long, in seconds, does it take to slide ${u(L, "m")} along the plane? ${tail}`,
    explanation: `${accel} From rest, $L = \\tfrac{1}{2}at^2$, so $t = \\sqrt{2L/a} = \\sqrt{2 \\times ${L}/${num(av)}} = ${num(t)}\\ \\text{s}$.`,
    key: { answers: [num(t)], integer: true, unit: "s" } };
}

// Asks how far the block goes up before it stops, or how long it takes to stop.
function inclineUp(r) {
  const A = pick(r, INCL);
  const MU = pick(r, MUS);
  const U = pick(r, range(2, 30));
  const ask = pick(r, ["distance", "time"]);
  const dec = G.mul(A.s + MU * A.c);
  const dv = dec.as("mps2");
  const head = `A small block is given a speed of ${u(U, "mps")} up a rough plane inclined at $${A.deg}^\\circ$ to the horizontal. The coefficient of kinetic friction between the block and the plane is $${num(MU)}$.`;
  const tail = `Take $g = 10\\ \\text{m s}^{-2}$, ${A.given}.`;
  const decel = `Going up, both gravity's component and friction act down the plane: $a = g(\\sin\\theta + \\mu\\cos\\theta) = 10(${num(A.s)} + ${num(MU)} \\times ${num(A.c)}) = ${num(dv)}\\ \\text{m s}^{-2}$ (deceleration).`;
  const out = { topic: "phy.laws-of-motion.friction", qtype: "numeric", variant: ask, hint: "Draw the forces on the block while it moves up the plane." };
  if (ask === "distance") {
    const d = q(U, "mps").pow2().div(dec.mul(2)).as("m");
    if (!nice(d, 0) || d > 60) throw new Retry();
    return { ...out,
      stem: `${head} How far, in metres, does it travel up the plane before it stops? ${tail}`,
      explanation: `${decel} Then $d = \\dfrac{u^2}{2a} = \\dfrac{${U}^2}{2 \\times ${num(dv)}} = ${num(d)}\\ \\text{m}$.`,
      key: { answers: [num(d)], integer: true, unit: "m" } };
  }
  const t = q(U, "mps").div(dec).as("s");
  if (!nice(t, 0)) throw new Retry();
  return { ...out,
    stem: `${head} How long, in seconds, does it take to come to rest? ${tail}`,
    explanation: `${decel} It stops when $0 = u - at$, so $t = \\dfrac{u}{a} = \\dfrac{${U}}{${num(dv)}} = ${num(t)}\\ \\text{s}$.`,
    key: { answers: [num(t)], integer: true, unit: "s" } };
}

const LIFT = [
  { text: "moving upward and speeding up", sign: 1 },
  { text: "moving upward and slowing down", sign: -1 },
  { text: "moving downward and speeding up", sign: -1 },
  { text: "moving downward and slowing down", sign: 1 },
];
// The person's mass or weight is given; with the weight, putting it in place of
// the mass in ma gives slips above the key. No option is more than 2.2 times the
// key or above 1500 N (the weight-as-mass slip W(g +- a), ten times too big, is
// not used). A key that is the smallest option needs those capped slips or the
// half-acceleration filler, so it is drawn less often (weights 0.15-0.35).
const LIFT_RANKS = [0.15, 0.3, 0.3, 0.25];
function lift(r, ctx) {
  const rank = targetRank(r, ctx, 3, LIFT_RANKS);
  const M = pick(r, [40, 45, 50, 55, 60, 65, 70, 75, 80]);
  const A = pick(r, [1, 1.5, 2, 2.5, 3, 4]);
  const mot = pick(r, LIFT);
  const byWeight = r() < 0.5;
  const m = q(M, "kg"), a = q(A, "mps2"), W = m.mul(G).as("N");
  const up = mot.sign > 0;
  const key = m.mul(up ? G.add(a) : G.sub(a)).as("N");
  const plus = m.mul(G.add(a)).as("N"), minus = m.mul(G.sub(a)).as("N");
  const slips = [
    { v: up ? minus : plus, why: up ? "This takes the acceleration as downward. Speeding up while moving up, or slowing down while moving down, both mean the acceleration is upward." : "This takes the acceleration as upward. Slowing down while moving up, or speeding up while moving down, both mean the acceleration is downward." },
    { v: W, why: "This is the reading when the lift moves at constant velocity; here it accelerates." },
    { v: m.mul(a).as("N"), why: "This is only the net force $ma$; the scale reads the normal force, which must also balance the weight." },
    { v: m.mul(up ? G.add(a.div(2)) : G.sub(a.div(2))).as("N"), weak: true, why: "This uses half the acceleration; at that instant the lift accelerates at the full rate given." },
  ];
  if (byWeight) {
    slips.push({ v: W * A, why: `This is $ma$ with the weight, ${u(W, "N")}, in place of the mass $${M}\\ \\text{kg}$.` });
    if (up) slips.push({ v: W + W * A, why: `This adds $ma$ to the weight but uses the weight, ${u(W, "N")}, in place of the mass in $ma$.` });
  }
  const cands = straddle(r, { v: key, key: true }, slips, rank, 3, { max: Math.min(2.2 * key, 1500) });
  for (const c of cands) c.text = u(c.v, "N");
  const who = byWeight ? `A person whose weight is ${u(W, "N")}` : `A person of mass ${u(M, "kg")}`;
  const mass = byWeight ? `The mass is $m = W/g = ${num(W)}/10 = ${M}\\ \\text{kg}$. ` : "";
  return {
    topic: "phy.laws-of-motion.newton-laws", qtype: "mcq-single", variant: "reading",
    stem: `${who} stands on a weighing scale, calibrated in newtons, on the floor of a lift. At a certain instant the lift is ${mot.text} at a rate of ${u(A, "mps2")}. What does the scale read at that instant? Take $g = 10\\ \\text{m s}^{-2}$.`,
    explanation: `The acceleration is ${up ? "upward" : "downward"} (${mot.text}). The scale reads the normal force $N$. ${mass}Taking up as positive, $N - mg = m(${up ? "+" : "-"}a)$, so $N = m(g ${up ? "+" : "-"} a) = ${M} \\times ${num(up ? 10 + A : 10 - A)} = ${num(key)}\\ \\text{N}$.`,
    hint: "Draw the forces on the person.",
    ...mcq(cands),
  };
}

// Standard angles, plus gentler road banking given by tan(theta) alone. Asks the
// speed for a radius or the radius for a speed (integer keys).
const BANK = [
  { deg: 37, t: 0.75, given: "$\\tan 37^\\circ = 0.75$", tTxt: "0.75" },
  { deg: 45, t: 1, given: "$\\tan 45^\\circ = 1$", tTxt: "1" },
  { deg: 53, t: 4 / 3, given: "$\\tan 53^\\circ = \\tfrac{4}{3}$", tTxt: "\\tfrac{4}{3}" },
  ...[0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6].map(t => ({ deg: null, t, tTxt: num(t) })),
];
function banked(r) {
  const B = pick(r, BANK);
  const ask = B.deg ? pick(r, ["speed", "speed", "radius"]) : pick(r, ["speed", "radius"]);
  const V = B.deg ? pick(r, [10, 15, 20, 25, 30, 35, 40]) : pick(r, range(6, 40));
  const R = (V * V) / (10 * B.t);
  if (!nice(R, 0) || R < 20 || R > (B.deg ? 300 : 600)) throw new Retry();
  const v = q(R, "m").mul(G).mul(B.t).sqrt().as("mps");
  if (Math.abs(v - V) > 1e-9) throw new Error("banked check failed");
  const bank = B.deg ? `banked at $${B.deg}^\\circ$ to the horizontal` : `banked at an angle $\\theta$ to the horizontal, where $\\tan\\theta = ${B.tTxt}$`;
  const take = B.deg ? `Take $g = 10\\ \\text{m s}^{-2}$ and ${B.given}.` : "Take $g = 10\\ \\text{m s}^{-2}$.";
  const derive = "Without friction only the normal force and the weight act. Vertically, $N\\cos\\theta = mg$; horizontally, $N\\sin\\theta = mv^2/r$. Dividing, $\\tan\\theta = \\dfrac{v^2}{rg}$";
  const out = { topic: "phy.laws-of-motion.circular-dynamics", qtype: "numeric", variant: ask, hint: "Draw the forces on the car; think about which of them can point towards the centre of the curve." };
  if (ask === "speed") return { ...out,
    stem: `A curve on a road has a radius of ${u(R, "m")} and is ${bank}. At what speed, in $\\text{m s}^{-1}$, can a car take the curve without needing any friction? ${take}`,
    explanation: `${derive}, so $v = \\sqrt{rg\\tan\\theta} = \\sqrt{${num(R)} \\times 10 \\times ${B.tTxt}} = ${num(v)}\\ \\text{m s}^{-1}$.`,
    key: { answers: [num(v)], integer: true, unit: "m s^-1" } };
  return { ...out,
    stem: `A curve on a road is ${bank}. For what radius, in metres, can a car take the curve at ${u(V, "mps")} without needing any friction? ${take}`,
    explanation: `${derive}, so $r = \\dfrac{v^2}{g\\tan\\theta} = \\dfrac{${V}^2}{10 \\times ${B.tTxt}} = ${num(R)}\\ \\text{m}$.`,
    key: { answers: [num(R)], integer: true, unit: "m" } };
}

module.exports = { name: "lom-dynamics", templates: { atwood, table, "incline-down": inclineDown, "incline-up": inclineUp, lift, banked } };
