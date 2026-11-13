/*
 * kin-relvel: relative velocity in one and two dimensions.
 *
 *   river-drift (mcq-single)   quickest crossing: how far downstream the boat lands.
 *                              Distractors: inverted speed ratio, the shortest-path
 *                              time, "no drift when heading straight across".
 *   river-shortest (numeric)   crossing straight across: the time, or how much longer
 *                              than the quickest crossing (integer keys).
 *   rain (mcq-single)          vertical rain and a moving person: umbrella tilt, or
 *                              the rain's speed relative to the person.
 *   trains (numeric)           two trains passing on parallel tracks; km/h -> m/s
 *                              conversion checked by units (integer keys).
 */
"use strict";
const { pick, Retry, q, nice, num, u, mcq } = require("./lib.js");

const BOATS = [[5, 3], [5, 4], [13, 5], [10, 6], [13, 12], [25, 7], [17, 8], [10, 8]];
const WIDTHS = [60, 100, 120, 150, 180, 200, 240, 300, 360, 400, 500, 600];

function riverDrift(r) {
  const [VB, VR] = pick(r, BOATS);
  const D = pick(r, WIDTHS);
  const vb = q(VB, "mps"), vr = q(VR, "mps"), d = q(D, "m");
  const vperp = vb.pow2().sub(vr.pow2()).sqrt();
  const t = d.div(vb);
  const drift = vr.mul(t).as("m");
  const vres = vb.pow2().add(vr.pow2()).sqrt();
  // Pool of misconception distractors; three are drawn so the key's position varies.
  const pool = [
    { v: vb.mul(d.div(vr)).as("m"), why: "This inverts the speed ratio: the drift is (river speed) $\\times$ (crossing time), and the crossing time is width $\\div$ boat speed." },
    { v: vr.mul(d.div(vperp)).as("m"), why: "This uses the crossing time of the shortest-path heading, which is not the quickest crossing." },
    { v: 0, why: "Heading straight across is not moving straight across: the current carries the boat downstream for the whole crossing." },
    { v: vr.mul(d.div(vres)).as("m"), why: "This takes the crossing time as width $\\div$ resultant speed; only the across-river component, the boat's own speed, carries it across." },
    { v: vres.mul(d.div(vb)).as("m"), why: "This is the length of the boat's path over the ground, not how far downstream it lands." },
  ].filter(c => nice(c.v, 2));
  if (pool.length < 3) throw new Retry();
  const cands = [{ v: drift, key: true }];
  while (cands.length < 4) { const i = Math.floor(r() * pool.length); cands.push(pool.splice(i, 1)[0]); }
  for (const c of cands) { if (!nice(c.v, 2)) throw new Retry(); c.text = u(c.v, "m"); }
  const tv = t.as("s");
  return {
    topic: "phy.kinematics.relative-velocity", qtype: "mcq-single",
    stem: `A river ${u(D, "m")} wide flows at ${u(VR, "mps")}. A boat that moves at ${u(VB, "mps")} relative to the water crosses it in the least possible time. How far downstream of the point directly opposite its start does it reach the other bank?`,
    explanation: `The quickest crossing points the boat straight across, so the across-river speed is the full ${u(VB, "mps")} and $t = ${D}/${VB} = ${num(tv)}\\ \\text{s}$. During this time the current carries it downstream by $x = v_r t = ${VR} \\times ${num(tv)} = ${num(drift)}\\ \\text{m}$.`,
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

function rain(r) {
  const k = pick(r, [2, 3, 4]);
  const flip = r() < 0.5;
  const VR = flip ? 3 * k : 4 * k, VP = flip ? 4 * k : 3 * k;   // rain speed, person speed
  const ask = pick(r, ["angle", "speed"]);
  const who = pick(r, [["A cyclist", "rides"], ["A girl on a bicycle", "rides"], ["A delivery rider", "rides"]]);
  const vr = q(VR, "mps"), vp = q(VP, "mps");
  const rel = vr.pow2().add(vp.pow2()).sqrt().as("mps");
  const head = `Rain falls vertically at ${u(VR, "mps")} in still air. ${who[0]} ${who[1]} due east along a level road at ${u(VP, "mps")}.`;
  if (ask === "angle") {
    const key = flip ? 53 : 37, other = flip ? 37 : 53;
    const opt = (deg, dir) => `$${deg}^\\circ$ from the vertical, with the top tilted ${dir}`;
    const cands = [
      { text: opt(37, "towards the east"), key: key === 37, why: "" },
      { text: opt(37, "towards the west"), key: false, why: "" },
      { text: opt(53, "towards the east"), key: key === 53, why: "" },
      { text: opt(53, "towards the west"), key: false, why: "" },
    ];
    for (const c of cands) {
      if (c.key) continue;
      const deg = c.text.includes("37") ? 37 : 53, east = c.text.includes("east");
      c.why = deg === other && east ? "This takes $\\tan\\theta$ as (rain speed)/(rider speed), which is the angle from the horizontal, not from the vertical."
        : deg === key ? "The angle is right but the direction is reversed: relative to the rider the rain comes from the east, so the umbrella leans east."
        : "Both the angle (measured from the horizontal) and the direction are wrong.";
    }
    return {
      topic: "phy.kinematics.relative-velocity", qtype: "mcq-single",
      stem: `${head} How should the rider hold an umbrella to keep off the rain best? Take $\\tan 37^\\circ = \\tfrac{3}{4}$ and $\\tan 53^\\circ = \\tfrac{4}{3}$.`,
      explanation: `Relative to the rider, the rain has a downward component ${u(VR, "mps")} and a westward component ${u(VP, "mps")} (the rider's velocity reversed). It falls at angle $\\theta$ to the vertical with $\\tan\\theta = ${VP}/${VR}$, so $\\theta = ${key}^\\circ$, coming from the east. The umbrella should face into it: tilted $${key}^\\circ$ from the vertical, top towards the east.`,
      hint: "Find the rain's velocity relative to the rider: subtract the rider's velocity from the rain's.",
      ...mcq(cands, "keep"),
    };
  }
  const pool = [
    { v: VR + VP, why: "This adds the speeds; the two velocities are perpendicular, so they combine by Pythagoras." },
    { v: Math.abs(VR - VP), why: "This subtracts the speeds as if the velocities were along one line." },
    { v: VR, why: "This is the rain's speed relative to the ground; the rider's own motion changes what the rider sees." },
    { v: VP, why: "This is the rider's own speed, only the horizontal part of the rain's relative velocity." },
  ];
  const cands = [{ v: rel, key: true }];
  while (cands.length < 4) cands.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  for (const c of cands) c.text = u(c.v, "mps");
  return {
    topic: "phy.kinematics.relative-velocity", qtype: "mcq-single",
    stem: `${head} At what speed does the rain strike the rider, as measured by the rider?`,
    explanation: `$\\vec v_{\\text{rain, rider}} = \\vec v_{\\text{rain}} - \\vec v_{\\text{rider}}$: ${u(VR, "mps")} downward and ${u(VP, "mps")} westward. These are perpendicular, so the speed is $\\sqrt{${VR}^2 + ${VP}^2} = ${num(rel)}\\ \\text{m s}^{-1}$.`,
    hint: "Relative velocity is a vector difference; check the angle between the two velocities.",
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
