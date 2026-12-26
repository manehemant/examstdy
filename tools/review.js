#!/usr/bin/env node
/*
 * Review status (content/_templates/REVIEW.md, content/SCHEMA.md "review"):
 * moves items through the pipeline by appending to their review log, so nobody
 * hand-edits JSONL. Each transition is { from, to, by, at, note }; earlier log
 * entries are never touched, and only the changed items' lines are rewritten.
 *
 *   node tools/review.js promote <target...> --to auto-checked|solved-agree|reviewed --by <who> --note <text>
 *       appends every intermediate step (draft -> auto-checked -> solved-agree
 *       -> reviewed; sets and written prompts skip solved-agree). Items already
 *       at or past the target are left alone. Refused for an item that fails
 *       `validate-content --strict`, or that is flagged, rejected, approved or retired.
 *   node tools/review.js approve <target...> --by <who> --note <text> (--spotcheck <ref> | --no-spotcheck)
 *       reviewed -> approved. Needs a recorded human spot check (--spotcheck
 *       "<who, where it is recorded>") or an explicit --no-spotcheck; either is
 *       written into the log note. Refused when strict validation fails.
 *   node tools/review.js flag <target...> --by <who> --note <text>
 *       -> flagged from any status that allows it (the note says what is wrong).
 *
 *   targets   a bank ("gre-v"), a chapter file ("content/gre-v/rc.jsonl" or
 *             "gre-v/rc.jsonl") or an item id ("gre-v:f42gxnnvud")
 *   options   --dry-run (print, write nothing), --at YYYY-MM-DD (default today),
 *             --root <dir> (default the repo; used by tests)
 *
 * Exit code 0 when every item ends where asked (or already was), 1 when any
 * item was refused (the others are still written unless --dry-run), 2 on usage.
 *
 * Module: run(args, { root, today, out }) -> { code, results } (tests/content-toolchain-test.js).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const S = require("./content-schema.js");
const V = require("./validate-content.js");

const PROMOTE_PATH = ["draft", "auto-checked", "solved-agree", "reviewed"];
const USAGE = "usage: node tools/review.js promote <target...> --to <auto-checked|solved-agree|reviewed> --by <who> --note <text> [--dry-run] [--at YYYY-MM-DD]\n" +
  "       node tools/review.js approve <target...> --by <who> --note <text> (--spotcheck <ref> | --no-spotcheck) [--dry-run]\n" +
  "       node tools/review.js flag <target...> --by <who> --note <text> [--dry-run]";

function today() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

// The steps from `from` to `to` along the forward pipeline, or null.
function promoteSteps(item, to) {
  const noSolver = S.NO_SOLVER.includes(item.qtype);
  const chain = noSolver ? PROMOTE_PATH.filter(s => s !== "solved-agree") : PROMOTE_PATH;
  const a = chain.indexOf(item.review.status), b = chain.indexOf(to);
  if (a < 0 || b < 0) return null;
  return a >= b ? [] : chain.slice(a + 1, b + 1);
}

// Targets -> { bank -> Set of ids (or "*" for every item in a file/bank) }.
function resolveTargets(targets, root) {
  const want = new Map();   // bank -> { all: bool, files: Set, ids: Set }
  const slot = (bank) => { if (!want.has(bank)) want.set(bank, { all: false, files: new Set(), ids: new Set() }); return want.get(bank); };
  const bad = [];
  for (const t of targets) {
    const id = /^([a-z][a-z0-9-]{0,19}):[0-9a-z]{10}$/.exec(t);
    const file = /^(?:content\/)?([a-z][a-z0-9-]{0,19})\/([^/]+\.jsonl)$/.exec(t.replace(/\\/g, "/"));
    if (id) slot(id[1]).ids.add(t);
    else if (file && fs.existsSync(path.join(root, "content", file[1], file[2]))) slot(file[1]).files.add(file[2]);
    else if (S.BANK_RE.test(t) && fs.existsSync(path.join(root, "content", t))) slot(t).all = true;
    else bad.push(t);
  }
  return { want, bad };
}

function run(args, opts = {}) {
  const root = opts.root || S.ROOT;
  const out = opts.out || ((s) => console.log(s));
  args = args.slice();
  const flag = (n) => { const i = args.indexOf(n); if (i < 0) return false; args.splice(i, 1); return true; };
  const value = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v === undefined ? "" : v; };
  const dry = flag("--dry-run"), noSpot = flag("--no-spotcheck");
  const to = value("--to"), by = value("--by"), note = value("--note"), spot = value("--spotcheck"), at = value("--at") || opts.today || today();
  const rootArg = value("--root");
  const R = rootArg || root;
  const cmd = args.shift();
  const usage = (msg) => { out((msg ? msg + "\n" : "") + USAGE); return { code: 2, results: [] }; };
  if (!["promote", "approve", "flag"].includes(cmd)) return usage(cmd ? "unknown command " + JSON.stringify(cmd) : "");
  if (!args.length) return usage("no targets");
  if (!by || !by.trim()) return usage("--by <who> is required");
  if (!note || !note.trim()) return usage("--note <text> is required (for example the report path)");
  if (!S.DATE_RE.test(at)) return usage("--at is a date, YYYY-MM-DD");
  if (cmd === "promote" && !["auto-checked", "solved-agree", "reviewed"].includes(to)) return usage("promote needs --to auto-checked, solved-agree or reviewed (use approve for approved, flag for flagged)");
  if (cmd !== "promote" && to) return usage("--to is only for promote");
  if (cmd === "approve" && !!spot === noSpot) return usage("approve needs a recorded human spot check (--spotcheck \"<who, where recorded>\") or an explicit --no-spotcheck");
  if (cmd !== "approve" && (spot || noSpot)) return usage("--spotcheck / --no-spotcheck are only for approve");

  const { want, bad } = resolveTargets(args, R);
  if (bad.length) return usage("not a bank, chapter file or item id here: " + bad.join(", "));

  const results = [];
  for (const [bank, w] of want) {
    const bankDir = path.join(R, "content", bank);
    const { rows } = V.readBank(bankDir, bank);
    const picked = rows.filter(r => r.item && (w.all || w.files.has(r.file) || w.ids.has(r.item.id)));
    for (const id of w.ids) if (!picked.some(r => r.item.id === id)) results.push({ id, ok: false, msg: "no such item in content/" + bank + "/" });
    if (!picked.length) continue;
    // Strict validation: errors that name the item block it.
    const needValid = cmd !== "flag";
    const report = needValid ? V.validateBank(bank, { root: R, strict: true }) : null;
    const errsOf = (id) => report ? report.issues.filter(i => i.level === "error" && i.id === id) : [];
    if (report) {
      const general = report.issues.filter(i => i.level === "error" && !i.id);
      if (general.length) out(`note: content/${bank}/ has ${general.length} bank-level --strict error(s) not tied to one item (not blocking): ` + general.slice(0, 3).map(i => `[${i.code}] ${i.msg}`).join("; "));
    }
    const changed = new Map();   // file -> Map line -> item
    for (const r of picked) {
      const it = r.item;
      const res = { id: it.id, file: r.file, from: it.review && it.review.status, ok: true, steps: [] };
      results.push(res);
      const refuse = (msg) => { res.ok = false; res.msg = msg; };
      if (!it.review || !S.STATUSES.includes(it.review.status) || !Array.isArray(it.review.log || [])) { refuse("no valid review.status / log"); continue; }
      const log = it.review.log || [];
      const last = log.length ? log[log.length - 1].at : "";
      if (last && at < last) { refuse(`the log's last entry is dated ${last}, after ${at}`); continue; }
      let steps;
      if (cmd === "promote") {
        steps = promoteSteps(it, to);
        if (steps === null) { refuse(`${it.review.status} can't be promoted to ${to} (flagged or rejected items go back to draft first; approved and retired items are past review)`); continue; }
        if (!steps.length) { res.msg = `already ${it.review.status}`; continue; }
      } else if (cmd === "approve") {
        if (it.review.status === "approved") { res.msg = "already approved"; continue; }
        if (it.review.status !== "reviewed") { refuse(`${it.review.status} -> approved is not allowed: promote it to reviewed first`); continue; }
        steps = ["approved"];
      } else {
        if (it.review.status === "flagged") { res.msg = "already flagged"; continue; }
        if (!S.TRANSITIONS[it.review.status].includes("flagged")) { refuse(`${it.review.status} -> flagged is not allowed`); continue; }
        steps = ["flagged"];
      }
      const errs = errsOf(it.id);
      if (errs.length) { refuse(`validate --strict fails: ` + errs.slice(0, 3).map(i => `[${i.code}]${i.path ? " " + i.path : ""} ${i.msg}`).join("; ") + (errs.length > 3 ? ` (+${errs.length - 3} more)` : "")); continue; }
      const n = cmd === "approve" ? note + (spot ? " | human spot-check: " + spot : " | no human spot-check (--no-spotcheck)") : note;
      const next = JSON.parse(JSON.stringify(it));
      next.review.log = log.slice();
      let state = it.review.status;
      for (const s of steps) { next.review.log.push({ from: state, to: s, by, at, note: n }); state = s; }
      next.review.status = state;
      // The new log must still validate (transitions, dates).
      const check = S.validateItem(next, { bank, topics: new Map([[next.syllabus && next.syllabus.topic, null]]), checkMath: false })
        .filter(i => i.level === "error" && /^review/.test(i.code));
      if (check.length) { refuse("the new log would not validate: " + check.map(i => i.msg).join("; ")); continue; }
      res.steps = steps;
      if (!changed.has(r.file)) changed.set(r.file, new Map());
      changed.get(r.file).set(r.line, next);
    }
    if (!dry) for (const [f, lines] of changed) {
      const file = path.join(bankDir, f);
      const text = fs.readFileSync(file, "utf8").split("\n");
      for (const [line, item] of lines) {
        const old = JSON.parse(text[line - 1]);
        if (old.id !== item.id) throw new Error(`${f}:${line} changed while reviewing (expected ${item.id}); nothing written for this file`);
        text[line - 1] = JSON.stringify(item);
      }
      fs.writeFileSync(file, text.join("\n"));
    }
  }
  for (const r of results) {
    if (!r.ok) out(`REFUSED ${r.id}: ${r.msg}`);
    else if (r.steps && r.steps.length) out(`${dry ? "would move" : "moved"} ${r.id}: ${[r.from].concat(r.steps).join(" -> ")}`);
    else out(`skip ${r.id}: ${r.msg}`);
  }
  const moved = results.filter(r => r.ok && r.steps && r.steps.length).length, refused = results.filter(r => !r.ok).length;
  out(`${moved} item(s) ${dry ? "would move" : "moved"}, ${results.length - moved - refused} unchanged, ${refused} refused${dry ? " (dry run: nothing written)" : ""}`);
  return { code: refused ? 1 : 0, results };
}

module.exports = { run, promoteSteps, resolveTargets };

if (require.main === module) process.exit(run(process.argv.slice(2)).code);
