/*
 * lom-dynamics: Newton's laws with pulleys, inclines, friction, lifts and banked
 * roads; g = 10 m s^-2, light inextensible strings, light frictionless pulleys.
 *
 *   atwood (mcq-single)        two blocks over a fixed pulley: acceleration or tension.
 *   table (numeric)            block on a rough table pulled by a hanging block:
 *                              acceleration or tension (integer keys).
 *   incline-down (numeric)     released on a rough incline: speed after a distance.
 *   incline-up (numeric)       projected up a rough incline: distance before stopping.
 *   lift (mcq-single)          scale reading in an accelerating lift, with the
 *                              direction of acceleration given only through
 *                              "moving up/down, speeding up/slowing down".
 *   banked (numeric)           speed for which no friction is needed on a banked curve.
 */
"use strict";
const { pick, Retry, q, G, nice, num, u, mcq } = require("./lib.js");

function atwood(r) {
  const M1 = pick(r, [2, 3, 4, 5, 6, 7, 8, 9, 10]), M2 = pick(r, [1, 2, 3, 4, 5, 6, 7, 8]);
  if (M2 >= M1 || M1 > 2 * M2) throw new Retry();   // keeps every distractor below g
  const ask = pick(r, ["accel", "tension"]);
  const m1 = q(M1, "kg"), m2 = q(M2, "kg"), sum = m1.add(m2);
  const a = m1.sub(m2).mul(G).div(sum);
  const T = m1.mul(m2).mul(2).mul(G).div(sum);
  const head = `Two blocks of masses ${u(M1, "kg")} and ${u(M2, "kg")} hang at the two ends of a light inextensible string that passes over a light frictionless pulley fixed to the ceiling. The blocks are released from rest. Take $g = 10\\ \\text{m s}^{-2}$.`;
  const sol = `For the heavier block, $m_1g - T = m_1a$; for the lighter one, $T - m_2g = m_2a$. Adding, $a = \\dfrac{(m_1 - m_2)g}{m_1 + m_2} = \\dfrac{(${M1} - ${M2}) \\times 10}{${M1 + M2}} = ${num(a.as("mps2"))}\\ \\text{m s}^{-2}$.`;
  let cands, stem, explanation, unit, hint;
  if (ask === "accel") {
    unit = "mps2";
    const pool = [
      { v: m1.sub(m2).mul(G).div(m1).as("mps2"), why: "This divides the net force by the heavier mass only; both blocks are accelerated by it." },
      { v: m1.mul(G).div(sum).as("mps2"), why: "This leaves out the lighter block's weight, which opposes the motion." },
      { v: m1.sub(m2).mul(G).div(m2).as("mps2"), why: "This divides the net force by the lighter mass only." },
      { v: m1.sub(m2).mul(G).div(sum.mul(2)).as("mps2"), why: "This halves the correct value, as if each block felt only half the net force." },
    ].filter(c => nice(c.v, 2));
    if (pool.length < 3) throw new Retry();
    cands = [{ v: a.as("mps2"), key: true }];
    while (cands.length < 4) { const i = Math.floor(r() * pool.length); cands.push(pool.splice(i, 1)[0]); }
    stem = `${head} What is the magnitude of the acceleration of each block?`;
    explanation = sol;
    hint = "Treat the two blocks and the string as one system driven by the difference of the weights.";
  } else {
    unit = "N";
    const pool = [
      { v: m2.mul(G).as("N"), why: "This is the lighter block's weight; the tension must exceed it to accelerate that block upward." },
      { v: m1.mul(G).as("N"), why: "This is the heavier block's weight; the tension must be less than it, since that block accelerates downward." },
      { v: sum.mul(G).div(2).as("N"), why: "This averages the two weights; the tension is $2m_1m_2g/(m_1 + m_2)$, which is less than the average." },
      { v: m1.mul(m2).mul(G).div(sum).as("N"), why: "This drops the factor 2 in $T = 2m_1m_2g/(m_1 + m_2)$." },
      { v: m1.sub(m2).mul(G).as("N"), why: "This is the net driving force $(m_1 - m_2)g$, not the tension." },
    ];
    cands = [{ v: T.as("N"), key: true }];
    while (cands.length < 4) { const i = Math.floor(r() * pool.length); cands.push(pool.splice(i, 1)[0]); }
    stem = `${head} What is the tension in the string?`;
    explanation = `${sol} Then $T = m_2(g + a) = \\dfrac{2m_1m_2g}{m_1 + m_2} = ${num(T.as("N"))}\\ \\text{N}$.`;
    hint = "Find the acceleration first, then apply Newton's second law to one block.";
  }
  for (const c of cands) { if (!nice(c.v, 2)) throw new Retry(); c.text = u(c.v, unit); }
  return { topic: "phy.laws-of-motion.newton-laws", qtype: "mcq-single", stem, explanation, hint, ...mcq(cands) };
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
    hint: "Check first that the hanging weight can overcome the friction, then treat both blocks as one system.",
    key: { answers: [num(av)], integer: true, unit: "m s^-2" },
  };
  return {
    topic: "phy.laws-of-motion.friction", qtype: "numeric",
    stem: `${head} What is the tension in the string, in newtons?`,
    explanation: `${sol} For the hanging block, $mg - T = ma$, so $T = m(g - a) = ${MH} \\times (10 - ${num(av)}) = ${num(Tv)}\\ \\text{N}$.`,
    hint: "Find the common acceleration, then write Newton's second law for the hanging block alone.",
    key: { answers: [num(Tv)], integer: true, unit: "N" },
  };
}

const INCL = [
  { deg: 37, s: 0.6, c: 0.8, given: "$\\sin 37^\\circ = 0.6$, $\\cos 37^\\circ = 0.8$" },
  { deg: 53, s: 0.8, c: 0.6, given: "$\\sin 53^\\circ = 0.8$, $\\cos 53^\\circ = 0.6$" },
];

function inclineDown(r) {
  const A = pick(r, INCL);
  const MU = pick(r, [0.125, 0.25, 0.375, 0.5]);
  const L = pick(r, [2, 4, 5, 8, 9, 10, 12, 16, 18, 20, 25]);
  if (MU >= A.s / A.c) throw new Retry("does not slide");
  const aq = G.mul(A.s - MU * A.c);
  const v = aq.mul(q(L, "m")).mul(2).sqrt().as("mps");
  if (!nice(v, 0)) throw new Retry();
  const av = aq.as("mps2");
  return {
    topic: "phy.laws-of-motion.friction", qtype: "numeric",
    stem: `A small block is released from rest on a rough plane inclined at $${A.deg}^\\circ$ to the horizontal and slides down it. The coefficient of kinetic friction between the block and the plane is $${num(MU)}$. What is its speed, in $\\text{m s}^{-1}$, after it has slid ${u(L, "m")} along the plane? Take $g = 10\\ \\text{m s}^{-2}$, ${A.given}.`,
    explanation: `Along the plane, $ma = mg\\sin\\theta - \\mu mg\\cos\\theta$, so $a = 10(${num(A.s)} - ${num(MU)} \\times ${num(A.c)}) = ${num(av)}\\ \\text{m s}^{-2}$ (the mass cancels). From rest, $v = \\sqrt{2aL} = \\sqrt{2 \\times ${num(av)} \\times ${L}} = ${num(v)}\\ \\text{m s}^{-1}$.`,
    hint: "Resolve the weight along and perpendicular to the plane; friction depends on the perpendicular part.",
    key: { answers: [num(v)], integer: true, unit: "m s^-1" },
  };
}

function inclineUp(r) {
  const A = pick(r, INCL);
  const MU = pick(r, [0.125, 0.25, 0.5, 0.75]);
  const U = pick(r, [4, 5, 6, 8, 10, 12, 14, 15, 16, 20]);
  const dec = G.mul(A.s + MU * A.c);
  const d = q(U, "mps").pow2().div(dec.mul(2)).as("m");
  if (!nice(d, 0)) throw new Retry();
  const dv = dec.as("mps2");
  return {
    topic: "phy.laws-of-motion.friction", qtype: "numeric",
    stem: `A small block is given a speed of ${u(U, "mps")} up a rough plane inclined at $${A.deg}^\\circ$ to the horizontal. The coefficient of kinetic friction between the block and the plane is $${num(MU)}$. How far, in metres, does it travel up the plane before it stops? Take $g = 10\\ \\text{m s}^{-2}$, ${A.given}.`,
    explanation: `Going up, both gravity's component and friction act down the plane: $a = g(\\sin\\theta + \\mu\\cos\\theta) = 10(${num(A.s)} + ${num(MU)} \\times ${num(A.c)}) = ${num(dv)}\\ \\text{m s}^{-2}$ (deceleration). Then $d = \\dfrac{u^2}{2a} = \\dfrac{${U}^2}{2 \\times ${num(dv)}} = ${num(d)}\\ \\text{m}$.`,
    hint: "While the block moves up, friction acts down the plane, adding to the pull of gravity.",
    key: { answers: [num(d)], integer: true, unit: "m" },
  };
}

const LIFT = [
  { text: "moving upward and speeding up", sign: 1 },
  { text: "moving upward and slowing down", sign: -1 },
  { text: "moving downward and speeding up", sign: -1 },
  { text: "moving downward and slowing down", sign: 1 },
];
function lift(r) {
  const M = pick(r, [40, 45, 50, 55, 60, 65, 70, 75, 80]);
  const A = pick(r, [1, 1.5, 2, 2.5, 3, 4]);
  const mot = pick(r, LIFT);
  const m = q(M, "kg"), a = q(A, "mps2");
  const key = m.mul(mot.sign > 0 ? G.add(a) : G.sub(a)).as("N");
  const plus = m.mul(G.add(a)).as("N"), minus = m.mul(G.sub(a)).as("N");
  const cands = [
    { v: key, key: true },
    { v: mot.sign > 0 ? minus : plus, why: mot.sign > 0 ? "This takes the acceleration as downward. Speeding up while moving up, or slowing down while moving down, both mean the acceleration is upward." : "This takes the acceleration as upward. Slowing down while moving up, or speeding up while moving down, both mean the acceleration is downward." },
    { v: m.mul(G).as("N"), why: "This is the reading when the lift moves at constant velocity; here it accelerates." },
    { v: m.mul(a).as("N"), why: "This is only the net force $ma$; the scale reads the normal force, which must also balance the weight." },
  ];
  for (const c of cands) { if (!nice(c.v, 2)) throw new Retry(); c.text = u(c.v, "N"); }
  return {
    topic: "phy.laws-of-motion.newton-laws", qtype: "mcq-single",
    stem: `A person of mass ${u(M, "kg")} stands on a weighing scale, calibrated in newtons, on the floor of a lift. At a certain instant the lift is ${mot.text} at a rate of ${u(A, "mps2")}. What does the scale read at that instant? Take $g = 10\\ \\text{m s}^{-2}$.`,
    explanation: `The acceleration is ${mot.sign > 0 ? "upward" : "downward"} (${mot.text}). The scale reads the normal force $N$. Taking up as positive, $N - mg = m(${mot.sign > 0 ? "+" : "-"}a)$, so $N = m(g ${mot.sign > 0 ? "+" : "-"} a) = ${M} \\times ${num(mot.sign > 0 ? 10 + A : 10 - A)} = ${num(key)}\\ \\text{N}$.`,
    hint: "Work out the direction of the acceleration from how the velocity is changing, not from the direction of motion.",
    ...mcq(cands),
  };
}

const BANK = [
  { deg: 37, t: 0.75, given: "$\\tan 37^\\circ = 0.75$" },
  { deg: 45, t: 1, given: "$\\tan 45^\\circ = 1$" },
  { deg: 53, t: 4 / 3, given: "$\\tan 53^\\circ = \\tfrac{4}{3}$" },
];
function banked(r) {
  const B = pick(r, BANK);
  const V = pick(r, [10, 15, 20, 25, 30, 35, 40]);
  const R = (V * V) / (10 * B.t);
  if (!nice(R, 0) || R < 20 || R > 300) throw new Retry();
  const v = q(R, "m").mul(G).mul(B.t).sqrt().as("mps");
  if (Math.abs(v - V) > 1e-9) throw new Error("banked check failed");
  const tTxt = B.deg === 53 ? "\\tfrac{4}{3}" : num(B.t);
  return {
    topic: "phy.laws-of-motion.circular-dynamics", qtype: "numeric",
    stem: `A curve on a road has a radius of ${u(R, "m")} and is banked at $${B.deg}^\\circ$ to the horizontal. At what speed, in $\\text{m s}^{-1}$, can a car take the curve without needing any friction? Take $g = 10\\ \\text{m s}^{-2}$ and ${B.given}.`,
    explanation: `Without friction only the normal force and the weight act. Vertically, $N\\cos\\theta = mg$; horizontally, $N\\sin\\theta = mv^2/r$. Dividing, $\\tan\\theta = \\dfrac{v^2}{rg}$, so $v = \\sqrt{rg\\tan\\theta} = \\sqrt{${num(R)} \\times 10 \\times ${tTxt}} = ${num(v)}\\ \\text{m s}^{-1}$.`,
    hint: "The horizontal component of the normal force must supply the whole centripetal force.",
    key: { answers: [num(v)], integer: true, unit: "m s^-1" },
  };
}

module.exports = { name: "lom-dynamics", templates: { atwood, table, "incline-down": inclineDown, "incline-up": inclineUp, lift, banked } };
