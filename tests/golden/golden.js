#!/usr/bin/env node
/*
 * Golden master for the multi-exam refactor (platform plan E1.1): what the app
 * does for SAT users today, recorded once and compared after every change.
 * Tests only; nothing here changes the app.
 *
 *   node tests/golden/golden.js record [parts...] [--session name]
 *   node tests/golden/golden.js check  [parts...] [--session name] [--keep]
 *     parts: data, flows, shots (default: all three)
 *   node tests/run-suites.js "golden/golden check"
 *
 * data    sha256 of data/v4/*.json and data/legacy/*.json   -> baseline/data.json
 * flows   scripted, seeded sessions (flows.js) on the virtual clock (env.js):
 *         onboarding for four grades/tests, practice in every section and
 *         difficulty incl. typed answers, hints, cross-outs, marks, the
 *         navigator, letter keys, spaced and topic review over several days,
 *         plan tasks, a goal change, badges, settings, full adaptive tests
 *         (both modules of both sections, break, review page, leave/resume,
 *         time running out) with their score reports. Per step: questions
 *         picked, each answer and how it was scored, IRT estimates, scaled
 *         scores, plan state, skill levels, level estimate, dashboard text and
 *         chart SVG, estimate card, the server's sync digest and localStorage
 *         (as the keys that changed since the step before, plus the whole of
 *         it at the end)                                     -> baseline/<session>.json
 * shots   screenshots of the key screens at 360, 390, 1280 and 1920 wide
 *         (shots.js)                                         -> shots/*.png + shots/manifest.json
 *
 * check exits 1 on any difference and prints where (JSON path, recorded vs
 * now); with shots, differing pixels and a diff image (path printed, under the
 * OS temp dir). Needs the site at BASE_URL (default http://127.0.0.1:5500/).
 *
 * Determinism comes from the environment, not from loosening comparisons
 * (env.js): a virtual clock (Date, Intl formatting; moved only by the script,
 * which then lets the study timer, set timer and test clock catch up at once),
 * seeded Math.random and crypto.getRandomValues/randomUUID per session and page
 * load, fixed time zone (America/New_York), en-US, light colour scheme, no
 * internet (other hosts refused, so Desmos never loads), a fresh browser
 * profile per session, and a sync finished before every capture.
 * Normalised (nothing else is): whitespace in captured text and between tags
 * in captured HTML (the chart SVG). Screenshots (shots.js): CSS animations and
 * transitions finished, toasts waited out, the page and its panes scrolled to
 * the top, the text caret and overlay scrollbars hidden, Chrome's partial
 * raster off, and a shot taken again until two in a row are identical.
 * Pixel baselines depend on the machine's fonts and Chrome version (both in
 * shots/manifest.json; check warns when they differ); re-record them, on the
 * unchanged app, after a Chrome update or on another machine.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const L = require("../lib");

const DIR = __dirname;
const BASE_DIR = path.join(DIR, "baseline");
const args = process.argv.slice(2);
const mode = args[0];
if (mode !== "record" && mode !== "check") {
  console.log("usage: node tests/golden/golden.js record|check [data] [flows] [shots] [--session name] [--keep]");
  process.exit(2);
}
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const parts = args.slice(1).filter((a, i, all) => !a.startsWith("--") && all[i - 1] !== "--session");
const want = (p) => parts.length === 0 || parts.includes(p);
const onlySession = opt("--session");

// ── Diff ──
function diff(a, b, p = "", out = [], max = 200) {
  if (out.length >= max) return out;
  if (a === b) return out;
  const ta = Array.isArray(a) ? "array" : a === null ? "null" : typeof a;
  const tb = Array.isArray(b) ? "array" : b === null ? "null" : typeof b;
  if (ta !== tb || (ta !== "object" && ta !== "array")) {
    if (ta === "number" && tb === "number" && Number.isNaN(a) && Number.isNaN(b)) return out;
    out.push({ path: p || "(root)", recorded: a, now: b });
    return out;
  }
  if (ta === "array") {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (i >= a.length) out.push({ path: p + "[" + i + "]", recorded: "(missing)", now: b[i] });
      else if (i >= b.length) out.push({ path: p + "[" + i + "]", recorded: a[i], now: "(missing)" });
      else diff(a[i], b[i], p + "[" + i + "]", out, max);
      if (out.length >= max) break;
    }
    return out;
  }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const kp = p + (/^[A-Za-z_$][\w$]*$/.test(k) ? "." + k : "[" + JSON.stringify(k) + "]");
    if (!(k in b)) out.push({ path: kp, recorded: a[k], now: "(missing)" });
    else if (!(k in a)) out.push({ path: kp, recorded: "(missing)", now: b[k] });
    else diff(a[k], b[k], kp, out, max);
    if (out.length >= max) break;
  }
  return out;
}
const show = (v) => { const s = typeof v === "string" ? JSON.stringify(v) : JSON.stringify(v); return s === undefined ? String(v) : s.length > 300 ? s.slice(0, 300) + "…(" + s.length + " chars)" : s; };
function printDiffs(title, list) {
  console.log("  DIFF " + title + ": " + list.length + (list.length >= 200 ? "+" : "") + " difference(s)");
  for (const d of list.slice(0, 40)) {
    console.log("    " + d.path);
    console.log("      recorded: " + show(d.recorded));
    console.log("      now:      " + show(d.now));
  }
  if (list.length > 40) console.log("    … " + (list.length - 40) + " more");
}

// ── Data checksums ──
function dataSums() {
  const out = {};
  for (const sub of ["data/v4", "data/legacy"]) {
    const dir = path.join(L.ROOT, sub);
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort()) {
      const buf = fs.readFileSync(path.join(dir, f));
      out[sub + "/" + f] = { sha256: crypto.createHash("sha256").update(buf).digest("hex"), bytes: buf.length };
    }
  }
  return out;
}

// ── Flows: steps with localStorage as deltas ──
// The view, model, digest and server keys of a step keep only what differs
// from the step before (the first step has everything), so a change shows up
// once, where it happened.
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function compact(result) {
  let prev = {}, last = {};
  const steps = result.steps.map((st) => {
    const { ls, view, model, digest, serverKeys, ...rest } = st;
    const changed = {}, removed = [];
    for (const [k, v] of Object.entries(ls)) if (!same(prev[k], v)) changed[k] = v;
    for (const k of Object.keys(prev)) if (!(k in ls)) removed.push(k);
    prev = ls;
    const out = { ...rest };
    for (const [name, obj] of [["view", view], ["model", model]]) {
      const was = last[name] || {}, d = {};
      for (const [k, v] of Object.entries(obj)) if (!(k in was) || !same(was[k], v)) d[k] = v;
      for (const k of Object.keys(was)) if (!(k in obj)) d[k] = "(gone)";
      out[name] = d;
      last[name] = obj;
    }
    if (!("digest" in last) || !same(last.digest, digest)) out.digest = digest;
    if (!("serverKeys" in last) || !same(last.serverKeys, serverKeys)) out.serverKeys = serverKeys;
    last.digest = digest; last.serverKeys = serverKeys;
    out.lsChanged = changed;
    out.lsRemoved = removed;
    return out;
  });
  return { steps, lsFinal: prev, errors: result.errors, external: result.external };
}
// Steps compared by position; a step's name is part of what's compared.
function compareFlows(rec, now) {
  const out = [];
  const n = Math.max(rec.steps.length, now.steps.length);
  for (let i = 0; i < n && out.length < 200; i++) {
    const a = rec.steps[i], b = now.steps[i];
    const label = "steps[" + i + "] " + JSON.stringify((a || b).step);
    if (!a || !b) { out.push({ path: label, recorded: a ? a.step : "(missing)", now: b ? b.step : "(missing)" }); continue; }
    diff(a, b, label, out);
  }
  diff(rec.lsFinal, now.lsFinal, "lsFinal", out);
  diff(rec.errors, now.errors, "errors", out);
  diff(rec.external, now.external, "external", out);
  return out;
}
const writeJson = (file, v) => fs.writeFileSync(file, JSON.stringify(v, null, 1) + "\n");
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

async function main() {
  fs.mkdirSync(BASE_DIR, { recursive: true });
  let bad = 0, compared = 0;
  const t0 = Date.now();
  console.log(`golden ${mode}: ${parts.length ? parts.join(", ") : "data, flows, shots"} (site ${L.BASE})`);
  if (!(await L.waitServer(L.BASE, 3000))) { console.log("  FAIL site not reachable at " + L.BASE + " (start: python3 -m http.server 5500 --bind 127.0.0.1)"); process.exit(1); }

  if (want("data")) {
    const sums = dataSums();
    const file = path.join(BASE_DIR, "data.json");
    if (mode === "record") { writeJson(file, sums); console.log("  recorded data checksums: " + Object.keys(sums).length + " files"); }
    else {
      compared++;
      const d = diff(readJson(file), sums);
      if (d.length) { bad++; printDiffs("data checksums", d); } else console.log("  PASS data checksums (" + Object.keys(sums).length + " files)");
    }
  }

  if (want("flows")) {
    const { SESSIONS } = require("./flows");
    for (const name of Object.keys(SESSIONS)) {
      if (onlySession && onlySession !== name) continue;
      const s0 = Date.now();
      let result;
      try { result = compact(await SESSIONS[name]()); }
      catch (e) { bad++; console.log("  FAIL session " + name + " crashed: " + (e.stack || e.message).split("\n").slice(0, 4).join(" | ")); continue; }
      const file = path.join(BASE_DIR, name + ".json");
      const secs = ((Date.now() - s0) / 1000).toFixed(0);
      const nAns = result.steps.reduce((s, st) => s + (st.answers ? st.answers.length : 0), 0);
      if (result.errors.length) console.log("  info " + name + ": page errors recorded: " + result.errors.slice(0, 3).join(" | "));
      if (mode === "record") {
        writeJson(file, result);
        console.log(`  recorded ${name}: ${result.steps.length} steps, ${nAns} answers, ${(fs.statSync(file).size / 1024).toFixed(0)} KB, ${secs} s`);
      } else {
        compared++;
        if (!fs.existsSync(file)) { bad++; console.log("  FAIL " + name + ": no baseline (run record first)"); continue; }
        const d = compareFlows(readJson(file), JSON.parse(JSON.stringify(result)));
        if (d.length) {
          bad++;
          printDiffs("session " + name, d);
          if (args.includes("--keep")) { const f = path.join(os.tmpdir(), "golden-now-" + name + ".json"); writeJson(f, result); console.log("    current run written to " + f); }
        } else console.log(`  PASS session ${name}: ${result.steps.length} steps, ${nAns} answers identical (${secs} s)`);
      }
    }
  }

  if (want("shots")) {
    const shots = require("./shots");
    const r = await shots.run(mode, { only: onlySession });
    compared += r.compared;
    bad += r.bad;
  }

  console.log(`\ngolden ${mode} done in ${((Date.now() - t0) / 1000).toFixed(0)} s` + (mode === "check" ? `: ${compared - bad} passed, ${bad} failed` : ""));
  if (mode === "check") console.log(`${compared - bad} passed, ${bad} failed`);
  process.exit(bad ? 1 : 0);
}

main().catch((e) => { console.log("  FAIL " + (e.stack || e.message)); process.exit(1); });
