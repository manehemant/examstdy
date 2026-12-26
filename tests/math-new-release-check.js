#!/usr/bin/env node
/*
 * Release pin for the 2026-11-21 SAT Math new-family release (math-new/index.js RELEASED_FAMILIES).
 *   node tests/math-new-release-check.js [repoRoot]
 * Asserts, on data/v4/math.json:
 *   1. the served (medium + hard) math-new IDs are exactly the served IDs listed in
 *      reports/content/2026-11-20-math-new-families.ids.json (no item added, dropped or changed);
 *   2. no hint code of a withheld family appears in the data at any difficulty;
 *   3. no item withheld by the Tier-1 audit overrides (math-new/release-overrides.json) is in the data;
 *   4. RELEASED_FAMILIES names only families that exist.
 */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, ".."));
const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4/math.json"), "utf8"));
const ids = JSON.parse(fs.readFileSync(path.join(ROOT, "reports/content/2026-11-20-math-new-families.ids.json"), "utf8"));
const ovr = JSON.parse(fs.readFileSync(path.join(ROOT, "math-new/release-overrides.json"), "utf8"));
// Hint codes of the families that RELEASED_FAMILIES leaves out (lit-formula, rad-rat-eq, sys-param,
// lin-interp, scat-model, spread). Keep in step with math-new/index.js.
const WITHHELD_HINTS = ["mn-formula", "mn-rad", "mn-sys-param", "mn-lin-interp", "mn-scat-model", "mn-spread"];
const fails = [];
const items = raw.questions.map(r => { const kit = r.k !== undefined ? raw.kits[r.k] : null; return { id: r.id.replace(/^math:/, ""), d: r.d, hint: kit ? raw.codes[kit[0]] : "" }; }).filter(q => /^mn-/.test(q.hint));
const served = new Set(items.filter(q => q.d !== "easy").map(q => q.id));
const listed = new Set();
for (const f of Object.values(ids.families)) for (const d of ["medium", "hard"]) for (const i of f[d]) listed.add(i);
const extra = [...served].filter(i => !listed.has(i)), missing = [...listed].filter(i => !served.has(i));
if (extra.length || missing.length) fails.push(`served IDs differ from ids.json: ${extra.length} extra (${extra.slice(0, 5).join(", ")}), ${missing.length} missing (${missing.slice(0, 5).join(", ")})`);
const leaked = items.filter(q => WITHHELD_HINTS.includes(q.hint));
if (leaked.length) fails.push(`${leaked.length} items of withheld families in the data (${[...new Set(leaked.map(q => q.hint))].join(", ")})`);
const heldIn = Object.keys(ovr.withhold).filter(i => items.some(q => q.id === i));
if (heldIn.length) fails.push(`${heldIn.length} audit-withheld items in the data (${heldIn.slice(0, 5).join(", ")})`);
const H = { ri: () => 0, choose: (a) => a[0], shuf: (a) => a, makeQ: () => ({}), makeSpr: () => ({}), why: (v, c) => [v, c], dec: (x) => x, useStream: () => {}, rand: () => 0 };
const MN = require(path.join(ROOT, "math-new/index.js"))(H);
const names = new Set(MN.FAMILIES.map(f => f.name));
const unknown = MN.RELEASED_FAMILIES.filter(n => !names.has(n));
if (unknown.length) fails.push("RELEASED_FAMILIES names unknown families: " + unknown.join(", "));
console.log(`math-new release: ${served.size} served IDs, ${items.length} items in the data, ${MN.RELEASED_FAMILIES.length} released families`);
if (fails.length) { for (const f of fails) console.log("FAIL " + f); process.exit(1); }
console.log("MATH-NEW RELEASE CHECK PASSED");
