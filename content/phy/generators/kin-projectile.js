/*
 * kin-projectile: projectile motion with g = 10 m s^-2 and no air resistance.
 *
 *   flight (mcq-single)  launch from level ground; asks the range, the maximum
 *                        height or the time of flight. Distractors are named slips
 *                        on both sides of the key (sin(theta) for sin(2 theta), a
 *                        lost or extra factor 2, the wrong component, the time to
 *                        the top, the 45-degree maximum range, ...); targetRank
 *                        sets how many sit below the key, so its sorted position
 *                        is uniform for range and time and weighted low for
 *                        height (its common slips all overestimate H).
 *   cliff (numeric)      horizontal throw from a cliff; asks where it lands or its
 *                        speed on landing (integer keys, JEE Main Section B rule).
 */
"use strict";
const { pick, Retry, q, G, nice, num, u, mcq, targetRank, keep, straddle } = require("./lib.js");

const ANGLES = [
  { deg: 37, s: 0.6, c: 0.8, given: "$\\sin 37^\\circ = 0.6$ and $\\cos 37^\\circ = 0.8$" },
  { deg: 53, s: 0.8, c: 0.6, given: "$\\sin 53^\\circ = 0.8$ and $\\cos 53^\\circ = 0.6$" },
  { deg: 30, s: 0.5, c: Math.sqrt(3) / 2, given: null },
];
const THINGS = ["A ball", "A stone", "A small steel sphere", "A pebble"];

// The common height slips (full speed, sin for sin^2, the horizontal component,
// a lost 2) all overestimate H, so the height key sits low a little more often
// (every rank weight is kept between 0.15 and 0.35).
const HEIGHT_RANKS = [0.3, 0.3, 0.25, 0.15];
function flight(r, ctx) {
  const ask = keep(ctx, "ask", () => pick(r, ["range", "height", "time"]));
  const rank = targetRank(r, ctx, 3, ask === "height" ? HEIGHT_RANKS : null);
  const U = pick(r, [10, 15, 20, 25, 30, 40, 50]);
  const A = pick(r, ANGLES);
  if (A.deg === 30 && ask !== "height") throw new Retry("irrational options");
  const uq = q(U, "mps"), s = A.s, c = A.c;
  const ang = `$${A.deg}^\\circ$`;
  const given = A.given ? `, ${A.given},` : "";
  const stemHead = `${pick(r, THINGS)} is projected from level ground with a speed of ${u(U, "mps")} at ${ang} above the horizontal. Take $g = 10\\ \\text{m s}^{-2}$${given} and ignore air resistance.`;
  let key, slips, stem, explanation, hint, unit;
  if (ask === "range") {
    unit = "m";
    const R = uq.pow2().mul(2 * s * c).div(G).as("m");
    key = { v: R, key: true };
    slips = [
      { v: uq.pow2().mul(s).div(G).as("m"), why: "This uses $\\sin\\theta$ in place of $\\sin 2\\theta$ in $R = u^2\\sin 2\\theta/g$." },
      { v: uq.pow2().mul(c).div(G).as("m"), why: "This uses $\\cos\\theta$ in place of $\\sin 2\\theta$ in $R = u^2\\sin 2\\theta/g$." },
      { v: uq.pow2().mul(s * c).div(G).as("m"), why: "This drops the factor 2: it is $u\\cos\\theta$ times the time to the top, not the whole flight." },
      { v: uq.pow2().div(G).as("m"), why: "This is the maximum possible range $u^2/g$, reached only at $45^\\circ$." },
      { v: uq.pow2().mul(2 * s).div(G).as("m"), why: "This multiplies the time of flight by the full speed $u$; only the horizontal component $u\\cos\\theta$ carries the projectile sideways." },
      { v: uq.pow2().mul(2).div(G).as("m"), why: "This ignores the angle: it uses the full speed both for the time of flight ($2u/g$) and for the horizontal motion." },
    ];
    stem = `${stemHead} What is its horizontal range?`;
    explanation = `$R = \\dfrac{u^2\\sin 2\\theta}{g} = \\dfrac{2u^2\\sin\\theta\\cos\\theta}{g} = \\dfrac{2 \\times ${U}^2 \\times ${num(s)} \\times ${num(c)}}{10} = ${num(R)}\\ \\text{m}$.`;
    hint = "Think about which part of the motion decides how long the projectile is in the air, and which decides how far it travels.";
  } else if (ask === "height") {
    unit = "m";
    const H = uq.mul(s).pow2().div(G.mul(2)).as("m");
    key = { v: H, key: true };
    slips = [
      { v: uq.mul(s).pow2().div(G).as("m"), why: "This drops the 2 in $H = u_y^2/2g$." },
      { v: uq.pow2().mul(s).div(G.mul(2)).as("m"), why: "This uses $\\sin\\theta$ instead of $\\sin^2\\theta$." },
      { v: uq.mul(c).pow2().div(G.mul(2)).as("m"), why: "This uses the horizontal component $u\\cos\\theta$, which does not change during the flight." },
      { v: uq.pow2().div(G.mul(2)).as("m"), why: "This uses the full speed, as if the projectile were thrown straight up." },
      { v: uq.pow2().mul(s * c).div(G.mul(2)).as("m"), why: "This is a quarter of the range; the greatest height is $H = \\tfrac{1}{4}R\\tan\\theta$, not $\\tfrac{1}{4}R$." },
      { v: uq.mul(s).pow2().div(G.mul(4)).as("m"), weak: true, why: "This divides by $4g$ instead of $2g$: with $v = 0$ at the top, $0 = u_y^2 - 2gH$ gives $H = u_y^2/2g$." },
      { v: uq.mul(s).pow2().mul(3).div(G.mul(8)).as("m"), weak: true, why: "This uses half the time to the top, $u\\sin\\theta/2g$, in $H = u_yt - \\tfrac{1}{2}gt^2$; the projectile keeps rising until $t = u\\sin\\theta/g$." },
    ];
    stem = `${stemHead} What is the greatest height it reaches above the ground?`;
    const sTxt = A.deg === 30 ? "\\tfrac{1}{2}" : num(s);
    explanation = `At the top the vertical velocity is zero, so $H = \\dfrac{(u\\sin\\theta)^2}{2g} = \\dfrac{(${U} \\times ${sTxt})^2}{2 \\times 10} = ${num(H)}\\ \\text{m}$.`;
    hint = "Think about what is true of the velocity at the highest point.";
  } else {
    unit = "s";
    const T = uq.mul(2 * s).div(G).as("s");
    key = { v: T, key: true };
    slips = [
      { v: uq.mul(s).div(G).as("s"), why: "This is the time to reach the highest point, half the time of flight." },
      { v: uq.mul(2 * c).div(G).as("s"), why: "This uses the horizontal component $u\\cos\\theta$ instead of the vertical one." },
      { v: uq.mul(2).div(G).as("s"), why: "This uses the full speed, as if the projectile were thrown straight up." },
      { v: uq.mul(c).div(G).as("s"), why: "This uses the horizontal component and also stops at the highest point." },
      { v: uq.mul(2 * s * c).div(G).as("s"), why: "This puts the $\\sin 2\\theta$ of the range formula in place of $2\\sin\\theta$." },
      { v: uq.mul(4 * s * c).div(G).as("s"), why: "This uses $\\sin 2\\theta$ in place of $\\sin\\theta$ in $T = 2u\\sin\\theta/g$." },
      { v: uq.mul(2 * (s + c)).div(G).as("s"), why: "This adds the two components, $u\\sin\\theta + u\\cos\\theta$, as if their sum were the vertical launch speed." },
    ];
    stem = `${stemHead} For how long is it in the air?`;
    explanation = `The vertical launch velocity is $u\\sin\\theta = ${U} \\times ${num(s)} = ${num(U * s)}\\ \\text{m s}^{-1}$. It returns to the ground after $T = \\dfrac{2u\\sin\\theta}{g} = \\dfrac{2 \\times ${num(U * s)}}{10} = ${num(T)}\\ \\text{s}$.`;
    hint = "Only the vertical motion decides when the projectile lands.";
  }
  if (!nice(key.v, 2)) throw new Retry("not exact to 2 dp");
  // The key plus three slips, `rank` of them below it (lib.js straddle).
  const chosen = straddle(r, key, slips, rank);
  for (const cd of chosen) cd.text = u(cd.v, unit);
  const m = mcq(chosen);
  return { topic: "phy.kinematics.projectile", qtype: "mcq-single", variant: ask, stem, explanation, hint, ...m };
}

// Heights with a whole-second fall (g = 10): h = 5 t^2.
const FALL = [{ h: 5, t: 1 }, { h: 20, t: 2 }, { h: 45, t: 3 }, { h: 80, t: 4 }];
// Horizontal speeds that make the landing speed a whole number, per fall time.
const TRIPLES = { 1: [24], 2: [15, 21], 3: [16, 40], 4: [9, 30, 42] };

function cliff(r) {
  const F = pick(r, FALL);
  const ask = pick(r, ["distance", "speed"]);
  const U = ask === "speed" ? pick(r, TRIPLES[F.t]) : pick(r, [4, 5, 6, 7, 8, 9, 10, 12, 15, 18, 20, 25]);
  const uq = q(U, "mps"), h = q(F.h, "m");
  const t = h.mul(2).div(G).sqrt();
  const tv = t.as("s");
  if (Math.abs(tv - F.t) > 1e-9) throw new Error("fall table wrong");
  const thing = pick(r, ["A stone", "A ball", "A small packet"]);
  const where = pick(r, ["the top of a vertical cliff", "the flat roof of a building", "the edge of a vertical cliff"]);
  const head = `${thing} is thrown horizontally with a speed of ${u(U, "mps")} from ${where} ${u(F.h, "m")} above level ground. Take $g = 10\\ \\text{m s}^{-2}$ and ignore air resistance.`;
  if (ask === "distance") {
    const x = uq.mul(t).as("m");
    if (!Number.isInteger(Math.round(x * 1e9) / 1e9)) throw new Retry();
    return {
      topic: "phy.kinematics.projectile", qtype: "numeric",
      stem: `${head} How far from the base, in metres, does it land?`,
      explanation: `The fall time comes from the vertical motion alone: $h = \\tfrac{1}{2}gt^2$ gives $t = \\sqrt{2h/g} = \\sqrt{2 \\times ${F.h}/10} = ${F.t}\\ \\text{s}$. The horizontal velocity stays ${u(U, "mps")}, so $x = ut = ${U} \\times ${F.t} = ${num(x)}\\ \\text{m}$.`,
      hint: "The horizontal and vertical motions can be treated separately.",
      key: { answers: [num(x)], integer: true, unit: "m" },
    };
  }
  const vy = G.mul(t);
  const v = uq.pow2().add(vy.pow2()).sqrt().as("mps");
  if (!nice(v, 0)) throw new Error("triple table wrong");
  return {
    topic: "phy.kinematics.projectile", qtype: "numeric",
    stem: `${head} With what speed, in $\\text{m s}^{-1}$, does it hit the ground?`,
    explanation: `The fall takes $t = \\sqrt{2h/g} = ${F.t}\\ \\text{s}$, so the vertical velocity on landing is $v_y = gt = ${num(vy.as("mps"))}\\ \\text{m s}^{-1}$. The horizontal velocity is still ${u(U, "mps")}. Speed $= \\sqrt{${U}^2 + ${num(vy.as("mps"))}^2} = ${num(v)}\\ \\text{m s}^{-1}$.`,
    hint: "Think about what happens to each component of the velocity during the fall.",
    key: { answers: [num(v)], integer: true, unit: "m s^-1" },
  };
}

module.exports = { name: "kin-projectile", templates: { flight, cliff } };
