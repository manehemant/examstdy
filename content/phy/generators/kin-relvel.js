/*
 * kin-relvel: relative velocity in one and two dimensions.
 *
 *   river-drift (mcq-single)   quickest crossing: how far downstream the boat lands.
 *                              Slips below the key (no drift, speeds added, width over
 *                              resultant speed) and above it (inverted ratio, the
 *                              shortest-path time, speeds subtracted, path length).
 *   river-shortest (numeric)   crossing straight across: the time, or how much longer
 *                              than the quickest crossing (integer keys).
 *   rain (mcq-single)          vertical rain and a person riding east or west: the
 *                              umbrella tilt, or the rain's speed relative to the
 *                              person from one component and the apparent slant.
 *   trains (numeric)           two trains passing on parallel tracks; km/h -> m/s
 *                              conversion checked by units (integer keys).
 *
 * The mcq-single questions use targetRank/straddle (lib.js), so the key's sorted
 * position is uniform for each question.
 */
"use strict";
const { pick, Retry, q, nice, num, u, mcq, targetRank, keep, straddle } = require("./lib.js");

const BOATS = [[5, 3], [5, 4], [13, 5], [10, 6], [13, 12], [25, 7], [17, 8], [10, 8]];
const WIDTHS = [60, 100, 120, 150, 180, 200, 240, 300, 360, 400, 500, 600];

// river-drift draws from wider tables than river-shortest (which needs integer
// times): boat/river pairs where sqrt(vb^2 - vr^2) is whole (the shortest-path
// slip), pairs where sqrt(vb^2 + vr^2) is whole (the resultant-speed slips) and
// plain pairs; widths include multiples of 70, which keep the slips exact for the
// 3-4-5 pairs (vb + vr = 7k).
const DRIFT_BOATS = [
  [5, 3], [5, 4], [10, 6], [10, 8], [13, 5], [13, 12], [17, 8], [2.5, 1.5], [2.5, 2], [6.5, 2.5], [3, 1.8],
  [4, 3], [8, 6], [12, 5], [12, 9], [15, 8], [2, 1.5], [6, 4.5], [10, 7.5], [2.4, 1.8], [1.6, 1.2], [3.2, 2.4], [4.8, 1.4], [2.4, 0.7], [6, 2.5],
  [2, 1], [3, 1], [3, 2], [4, 1], [4, 2], [5, 2], [6, 2], [6, 3], [8, 2], [8, 5], [10, 4],
];
const DRIFT_WIDTHS = [40, 48, 50, 60, 70, 72, 80, 90, 96, 100, 120, 140, 144, 150, 160, 180, 200, 210, 240, 250, 280, 300, 320, 350, 360, 400, 420, 450, 480, 500, 560, 600, 630, 700, 720, 800];

function riverDrift(r, ctx) {
  const rank = targetRank(r, ctx);
  const [VB, VR] = pick(r, DRIFT_BOATS);
  const D = pick(r, DRIFT_WIDTHS);
  const vb = q(VB, "mps"), vr = q(VR, "mps"), d = q(D, "m");
  const vperp = vb.pow2().sub(vr.pow2()).sqrt();
  const t = d.div(vb);
  const drift = vr.mul(t).as("m");
  const tv = t.as("s");
  if (!nice(drift, 2) || !nice(tv, 2)) throw new Retry();
  const vres = vb.pow2().add(vr.pow2()).sqrt();
  // Misconception slips on both sides of the key; straddle keeps the exact ones.
  const slips = [
    { v: 0, why: "Heading straight across is not moving straight across: the current carries the boat downstream for the whole crossing." },
    { v: vr.mul(d.div(vb.add(vr))).as("m"), why: "This takes the crossing speed as $v_b + v_r$, adding the two speeds as if they were along one line; only the boat's own speed carries it across." },
    { v: vr.mul(d.div(vres)).as("m"), why: "This takes the crossing time as width $\\div$ resultant speed; only the across-river component, the boat's own speed, carries it across." },
    { v: vb.mul(d.div(vr)).as("m"), why: "This inverts the speed ratio: the drift is (river speed) $\\times$ (crossing time), and the crossing time is width $\\div$ boat speed." },
    { v: vr.mul(d.div(vperp)).as("m"), why: "This uses the crossing time of the shortest-path heading, which is not the quickest crossing." },
    { v: vr.mul(d.div(vb.sub(vr))).as("m"), why: "This takes the crossing speed as $v_b - v_r$, as if the current slowed the boat; the current is at right angles to the heading and does not change the crossing time." },
    { v: vres.mul(d.div(vb)).as("m"), why: "This is the length of the boat's path over the ground, not how far downstream it lands." },
  ];
  const cands = straddle(r, { v: drift, key: true }, slips, rank);
  for (const c of cands) c.text = u(c.v, "m");
  return {
    topic: "phy.kinematics.relative-velocity", qtype: "mcq-single", variant: "drift",
    stem: `A river ${u(D, "m")} wide flows at ${u(VR, "mps")}. A boat that moves at ${u(VB, "mps")} relative to the water crosses it in the least possible time. How far downstream of the point directly opposite its start does it reach the other bank?`,
    explanation: `The quickest crossing points the boat straight across, so the across-river speed is the full ${u(VB, "mps")} and $t = ${D}/${num(VB)} = ${num(tv)}\\ \\text{s}$. During this time the current carries it downstream by $x = v_r t = ${num(VR)} \\times ${num(tv)} = ${num(drift)}\\ \\text{m}$.`,
    hint: "The across-river and along-river motions are independent; find the crossing time first.",
    ...mcq(cands),
  };
}

function riverShortest(r) {
  const [VB, VR] = pick(r, BOATS);
  const D = pick(r, WIDTHS);
  const ask = pick(r, ["time", "extra"]);
  const vb = q(VB, "mps"), vr = q(VR, "mps"), d = q(D, "m");
  const vperp = vb.pow2().sub(vr.pow2()).sqrt();
  const vp = vperp.as("mps");
  const tShort = d.div(vperp).as("s"), tMin = d.div(vb).as("s");
  const val = ask === "time" ? tShort : tShort - tMin;
  if (!nice(val, 0) || !nice(tMin, 2) || !nice(tShort, 2)) throw new Retry();
  const head = `A boat moves at ${u(VB, "mps")} relative to the water in a river ${u(D, "m")} wide that flows at ${u(VR, "mps")}. The boat is steered so that it crosses along the shortest path and lands directly opposite its starting point.`;
  const common = `To land directly opposite, the boat heads upstream so that its upstream component cancels the current: $v_b\\sin\\alpha = v_r$. Its across-river speed is then $\\sqrt{v_b^2 - v_r^2} = \\sqrt{${VB}^2 - ${VR}^2} = ${num(vp)}\\ \\text{m s}^{-1}$, so the crossing takes $${D}/${num(vp)} = ${num(tShort)}\\ \\text{s}$.`;
  if (ask === "time") return {
    topic: "phy.kinematics.relative-velocity", qtype: "numeric",
    stem: `${head} How long, in seconds, does the crossing take?`,
    explanation: common,
    hint: "Only the component of the boat's velocity across the river carries it to the other bank.",
    key: { answers: [num(val)], integer: true, unit: "s" },
  };
  return {
    topic: "phy.kinematics.relative-velocity", qtype: "numeric",
    stem: `${head} By how many seconds is this crossing longer than the quickest possible crossing of the same river?`,
    explanation: `${common} The quickest crossing heads straight across at the full ${u(VB, "mps")}: $${D}/${VB} = ${num(tMin)}\\ \\text{s}$. Difference: $${num(tShort)} - ${num(tMin)} = ${num(val)}\\ \\text{s}$.`,
    hint: "Compare the across-river speed in the two headings.",
    key: { answers: [num(val)], integer: true, unit: "s" },
  };
}

// The speed question gives the larger component of the rain's velocity relative
// to the rider (the rain's own speed with a 37-degree slant, or the rider's speed
// with a 53-degree slant) and the slant; trig slips then fall on both sides of
// the key. (The Pythagoras form "rain at a, rider at b" has the key above every
// natural slip but "add the speeds", so its key was never in the bottom two.)
const SLANT = {
  37: { s: 0.6, c: 0.8, t: 0.75, tTxt: "0.75" },
  53: { s: 0.8, c: 0.6, t: 4 / 3, tTxt: "\\tfrac{4}{3}" },
};
function rain(r, ctx) {
  const ask = keep(ctx, "ask", () => pick(r, ["angle", "speed"]));
  const dir = pick(r, ["east", "west"]), back = dir === "east" ? "west" : "east";
  const who = pick(r, [["A cyclist", "rides"], ["A girl on a bicycle", "rides"], ["A delivery rider", "rides"]]);
  if (ask === "angle") {
    const k = pick(r, [2, 3, 4]);
    const flip = r() < 0.5;
    const VR = flip ? 3 * k : 4 * k, VP = flip ? 4 * k : 3 * k;   // rain speed, person speed
    const head = `Rain falls vertically at ${u(VR, "mps")} in still air. ${who[0]} ${who[1]} due ${dir} along a level road at ${u(VP, "mps")}.`;
    const key = flip ? 53 : 37, other = flip ? 37 : 53;
    const opt = (deg, d) => `$${deg}^\\circ$ from the vertical, with the top tilted towards the ${d}`;
    const cands = [];
    for (const deg of [37, 53]) for (const d of ["east", "west"]) {
      const isKey = deg === key && d === dir;
      const why = isKey ? "" : deg === other && d === dir ? "This takes $\\tan\\theta$ as (rain speed)/(rider speed), which is the angle from the horizontal, not from the vertical."
        : deg === key ? `The angle is right but the direction is reversed: relative to the rider the rain comes from the ${dir}, so the umbrella leans ${dir}.`
        : "Both the angle (measured from the horizontal) and the direction are wrong.";
      cands.push({ text: opt(deg, d), key: isKey, why });
    }
    return {
      topic: "phy.kinematics.relative-velocity", qtype: "mcq-single", variant: "angle",
      stem: `${head} How should the rider hold an umbrella to keep off the rain best? Take $\\tan 37^\\circ = \\tfrac{3}{4}$ and $\\tan 53^\\circ = \\tfrac{4}{3}$.`,
      explanation: `Relative to the rider, the rain has a downward component ${u(VR, "mps")} and a ${back}ward component ${u(VP, "mps")} (the rider's velocity reversed). It falls at angle $\\theta$ to the vertical with $\\tan\\theta = ${VP}/${VR}$, so $\\theta = ${key}^\\circ$, coming from the ${dir}. The umbrella should face into it: tilted $${key}^\\circ$ from the vertical, top towards the ${dir}.`,
      hint: "Find the rain's velocity relative to the rider: subtract the rider's velocity from the rain's.",
      ...mcq(cands, "keep"),
    };
  }
  const rank = targetRank(r, ctx);
  const rainGiven = r() < 0.5;
  const deg = rainGiven ? 37 : 53, T = SLANT[deg];
  const L = rainGiven ? pick(r, [3, 4.5, 6, 7.5, 9]) : pick(r, [3, 4.5, 6, 7.5, 9, 12]);
  const Lq = q(L, "mps");
  const rel = Lq.div(rainGiven ? T.c : T.s).as("mps");            // the given component is v cos(slant) or v sin(slant)
  const other = Lq.mul(rainGiven ? T.t : 1 / T.t).as("mps");     // the component not given
  if (!nice(rel, 2) || !nice(other, 2)) throw new Retry("not exact to 2 dp");
  const given = `Take $\\sin ${deg}^\\circ = ${num(T.s)}$, $\\cos ${deg}^\\circ = ${num(T.c)}$ and $\\tan ${deg}^\\circ = ${T.tTxt}$.`;
  const ang = `$${deg}^\\circ$`;
  const stem = rainGiven
    ? `Rain falls vertically at ${u(L, "mps")} in still air. To ${who[0].replace(/^A /, "a ")} who ${who[1]} due ${dir} along a level road, the rain appears to fall at ${ang} to the vertical. ${given} At what speed does the rain strike the rider, as measured by the rider?`
    : `${who[0]} ${who[1]} due ${dir} along a level road at ${u(L, "mps")}. Rain is falling vertically in still air, and to the rider it appears to fall at ${ang} to the vertical. ${given} At what speed does the rain strike the rider, as measured by the rider?`;
  const part = rainGiven ? "vertical component, the rain's own speed," : `horizontal component, the rider's speed reversed,`;
  const fn = rainGiven ? "\\cos" : "\\sin", wrongFn = rainGiven ? "\\sin" : "\\cos";
  const slips = [
    { v: L, why: rainGiven ? "This is the rain's speed relative to the ground; the rider's motion adds a horizontal component." : "This is the rider's own speed, only the horizontal component of the rain's relative velocity." },
    { v: other, why: rainGiven ? `This is the rider's speed, $${num(L)}\\tan ${deg}^\\circ$: only the horizontal component of the relative velocity.` : `This is the rain's speed relative to the ground, $${num(L)}/\\tan ${deg}^\\circ$: only the vertical component of the relative velocity.` },
    { v: Lq.mul(rainGiven ? T.c : T.s).as("mps"), why: `This multiplies by $${fn} ${deg}^\\circ$ instead of dividing: the ${part} is $v${fn} ${deg}^\\circ$.` },
    { v: Lq.mul(rainGiven ? T.s : T.c).as("mps"), why: `This multiplies by $${wrongFn} ${deg}^\\circ$; the ${part} is $v${fn} ${deg}^\\circ$, so divide by $${fn} ${deg}^\\circ$.` },
    { v: Lq.div(rainGiven ? T.s : T.c).as("mps"), why: `This mixes up sine and cosine: the ${part} is $v${fn} ${deg}^\\circ$, not $v${wrongFn} ${deg}^\\circ$.` },
    { v: L + other, why: "This adds the vertical and horizontal components as if they were along one line; perpendicular components combine by Pythagoras." },
    { v: rainGiven ? Lq.div(T.t).as("mps") : Lq.mul(T.t).as("mps"), why: `This ${rainGiven ? "divides by" : "multiplies by"} $\\tan ${deg}^\\circ$, which relates the two components to each other, not a component to the resultant.` },
  ];
  const cands = straddle(r, { v: rel, key: true }, slips, rank);
  for (const c of cands) c.text = u(c.v, "mps");
  const what = rainGiven ? `the rain's own speed, ${u(L, "mps")}, downward` : `the rider's speed reversed, ${u(L, "mps")} towards the ${back}`;
  return {
    topic: "phy.kinematics.relative-velocity", qtype: "mcq-single", variant: "speed", stem,
    explanation: `$\\vec v_{\\text{rain, rider}} = \\vec v_{\\text{rain}} - \\vec v_{\\text{rider}}$ has a vertical part (the rain's own velocity) and a horizontal part (the rider's velocity reversed). Here the known part is ${what}. The relative velocity makes ${ang} with the vertical, so this part is $v${fn} ${deg}^\\circ$: $v = ${num(L)}/${num(rainGiven ? T.c : T.s)} = ${num(rel)}\\ \\text{m s}^{-1}$. (Check: the other part is $${num(other)}\\ \\text{m s}^{-1}$, and $\\sqrt{${num(L)}^2 + ${num(other)}^2} = ${num(rel)}$.)`,
    hint: "Draw the rain's velocity relative to the rider and resolve it into its vertical and horizontal parts.",
    ...mcq(cands),
  };
}

const KMH = q(1000, "m").div(q(3600, "s"));   // 1 km/h in m/s, units checked
function trains(r) {
  const V1 = pick(r, [36, 54, 72, 90, 108]), V2 = pick(r, [36, 54, 72, 90, 108]);
  const L1 = pick(r, [100, 120, 150, 180, 200, 240, 250, 300]), L2 = pick(r, [100, 120, 150, 180, 200, 240, 250, 300]);
  const same = r() < 0.5;
  if (same && V1 === V2) throw new Retry();
  if (L1 === L2) throw new Retry();
  const v1 = KMH.mul(V1), v2 = KMH.mul(V2);
  const vrel = same ? (V1 > V2 ? v1.sub(v2) : v2.sub(v1)) : v1.add(v2);
  const t = q(L1 + L2, "m").div(vrel).as("s");
  if (!nice(t, 0)) throw new Retry();
  const fast = V1 > V2 ? "first" : "second", slow = V1 > V2 ? "second" : "first";
  const stem = same
    ? `A train ${u(L1, "m")} long runs at ${u(V1, "kmh")} on a straight track. A second train ${u(L2, "m")} long runs at ${u(V2, "kmh")} in the same direction on a parallel track. How long, in seconds, does the ${fast} train take to overtake the ${slow} completely, from the moment its front draws level with the rear of the ${slow} train until its rear draws level with the front of the ${slow} train?`
    : `A train ${u(L1, "m")} long runs at ${u(V1, "kmh")} on a straight track. A second train ${u(L2, "m")} long runs at ${u(V2, "kmh")} towards it on a parallel track. How long, in seconds, do the two trains take to pass each other, from the moment their fronts meet until their rear ends separate?`;
  const vr = vrel.as("mps");
  return {
    topic: "phy.kinematics.relative-velocity", qtype: "numeric", stem,
    explanation: `In the frame of one train the other moves at the relative speed ${same ? "$|v_1 - v_2|$" : "$v_1 + v_2$"}. With $1\\ \\text{km h}^{-1} = \\tfrac{5}{18}\\ \\text{m s}^{-1}$: $v_1 = ${num(v1.as("mps"))}\\ \\text{m s}^{-1}$, $v_2 = ${num(v2.as("mps"))}\\ \\text{m s}^{-1}$, relative speed $${num(vr)}\\ \\text{m s}^{-1}$. The relative distance to cover is the sum of the lengths, $${L1} + ${L2} = ${L1 + L2}\\ \\text{m}$, so $t = ${L1 + L2}/${num(vr)} = ${num(t)}\\ \\text{s}$.`,
    hint: "Work in the frame of one train: the other covers both lengths at the relative speed.",
    key: { answers: [num(t)], integer: true, unit: "s" },
  };
}

module.exports = { name: "kin-relvel", templates: { "river-drift": riverDrift, "river-shortest": riverShortest, rain, trains } };
