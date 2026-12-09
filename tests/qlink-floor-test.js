#!/usr/bin/env node
/*
 * Question links (?q=) never reach a past question that practice's floor keeps
 * out (tester B3, ea50bca5: 350 new t1 link files, a signed-in ?q= opened one as
 * a one-question practice set).
 *
 *   node tests/qlink-floor-test.js
 *
 * On the shipped content of msse-4 and msse-7 (practice.pyq.floor):
 *   - no content-dist/q/ file names a pack whose floor its item is below
 *     (toughness 1, or rated easy in that pack): tools/build-content.js;
 *   - PYQ.linkable refuses such an item (core/runner.js loadLinked asks it for
 *     the signed-in one-question set) and takes it at toughness 2;
 *   - every landing question (landing.five, spare, linkOnly) and every campaign
 *     link still has its file and is linkable.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check } = L;

const ROOT = L.ROOT;
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const QDIR = path.join(ROOT, "content-dist", "q");
// The ads' and posts' links (reports/deploy/*-production.md, packs/msse-4/pack.json linkOnlyNote).
const CAMPAIGN = { "msse-4": ["7f0q5zl0je", "pr66sh6nad", "adp79gp1vv"], "msse-7": ["9628kptr47", "gxrhc76yjm"] };

const files = new Map(fs.readdirSync(QDIR).filter(f => f.endsWith(".json")).map(f => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(QDIR, f), "utf8"))]));
for (const id of ["msse-4", "msse-7"]) {
  const ctx = { console };
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const f of ["spr.js", "core/scoring.js", "core/qtypes.js", "core/exam-packs.js", "core/loader.js", "core/pyq.js", "packs/" + id + "/pack.js"]) vm.runInContext(read(f), ctx, { filename: f });
  const st = ctx.LOADER.forPack(id), PY = ctx.PYQ;
  const p = { id, json: JSON.parse(read("packs/" + id + "/pack.json")) };
  check(p.json.practice.pyq.floor === true, `${id}: practice.pyq.floor is on`);
  const all = [];
  for (const c of st.manifest.chunks) all.push(...st.expand(c.id, JSON.parse(read(st.dir + c.file))).questions.filter(q => q._pyq && q._levels && q._levels[id]));
  const short = (q) => q._id.slice(q._id.indexOf(":") + 1);
  const low = all.filter(q => PY.belowFloor(p, q));
  const leaked = low.filter(q => files.has(short(q)) && (files.get(short(q)).packs || []).includes(id));
  check(low.length > 0 && leaked.length === 0, `${id}: none of the ${low.length} past questions under the floor (toughness 1 or easy) has a link file for this pack`, leaked.slice(0, 5).map(q => q._id));
  const linked = all.filter(q => files.has(short(q)) && (files.get(short(q)).packs || []).includes(id));
  check(linked.length > 0 && linked.every(q => !PY.belowFloor(p, q)), `${id}: ${linked.length} link files remain, all for questions at or above the floor`);
  check(low.every(q => !PY.linkable(p, q)), `${id}: PYQ.linkable refuses every question under the floor (the signed-in ?q= set, core/runner.js loadLinked)`);
  const t1 = low.find(q => q._toughness === 1 && q._levels[id] !== "easy" && !PY.isReserved(p, q));
  check(!!t1 && PY.linkable(p, Object.assign({}, t1, { _toughness: 2 })), `${id}: the same question at toughness 2 is linkable (only the floor refuses it)`, t1 && t1._id);
  const L2 = p.json.landing || {};
  const want = [].concat(L2.five || [], L2.spare || [], L2.linkOnly || []).map(x => String(x).slice(String(x).indexOf(":") + 1)).concat(CAMPAIGN[id]);
  const bad = want.filter(s => { const q = all.find(x => short(x) === s); return !files.has(s) || !(files.get(s).packs || []).includes(id) || !q || !PY.linkable(p, q); });
  check(want.length > 0 && bad.length === 0, `${id}: every landing question and campaign link (${want.length}) keeps its link file and stays linkable`, bad);
}
process.exit(L.summary() ? 1 : 0);
