#!/usr/bin/env node
/*
 * The Supabase part of the Content-Security-Policy's connect-src in
 * render.yaml (compliance R-A: allow only our own Supabase project, not every
 * *.supabase.co). Render serves headers from render.yaml as written, and
 * render.yaml can't read config.js, so this keeps the two in step:
 *
 *   node tools/csp-connect.js           rewrite render.yaml from config.js's SUPABASE_URL
 *   node tools/csp-connect.js --check   exit 1 if render.yaml doesn't match config.js
 *
 * With SUPABASE_URL set, every page may connect to that host only
 * (https://<project-ref>.supabase.co, and wss:// for the app's page). With it
 * empty (the mock backend; nothing is deployed), the placeholder
 * *.supabase.co stays. tests/phase4c-unit-test.js runs the check, so filling
 * in config.js without running this fails the tests (supabase/README.md,
 * "Deploy the site").
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const RENDER = path.join(ROOT, "render.yaml");
// checkout.html (P7) also connects to Razorpay (its API and telemetry); the
// app's pages to Google Identity Services ("Continue with Google", account.js).
const NOT_SUPABASE = new Set(["'self'", "https://www.desmos.com", "https://api.razorpay.com", "https://lumberjack.razorpay.com", "https://accounts.google.com", "https://accounts.google.com/gsi/"]);

function supabaseUrl() {
  const box = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "config.js"), "utf8"), box);
  return String((box.self.SATPREP_CONFIG || {}).SUPABASE_URL || "").trim();
}

// The Supabase sources a page's connect-src should list.
function wanted(url, withSocket) {
  const host = url ? new URL(url).host : "*.supabase.co";
  return ["https://" + host].concat(withSocket ? ["wss://" + host] : []);
}

// Each Content-Security-Policy line of render.yaml, with its connect-src rewritten.
function rewrite(yaml, url) {
  return yaml.replace(/(connect-src )([^;"]+)/g, (all, head, list) => {
    const parts = list.trim().split(/\s+/);
    const socket = parts.some(p => p.startsWith("wss://"));
    const keep = parts.filter(p => NOT_SUPABASE.has(p));
    const self = keep.filter(p => p === "'self'"), rest = keep.filter(p => p !== "'self'");
    return head + self.concat(wanted(url, socket), rest).join(" ");
  });
}

// What's wrong with render.yaml for config.js's URL (empty: nothing).
function problems() {
  const url = supabaseUrl();
  const yaml = fs.readFileSync(RENDER, "utf8");
  const out = [];
  if (url) {
    let u = null;
    try { u = new URL(url); } catch (_) { out.push("config.js SUPABASE_URL isn't a URL: " + url); }
    if (u && u.protocol !== "https:") out.push("config.js SUPABASE_URL must be https: " + url);
  }
  if (!out.length && rewrite(yaml, url) !== yaml) out.push("render.yaml's connect-src doesn't match config.js SUPABASE_URL (" + (url || "empty") + "): run node tools/csp-connect.js");
  if (!/connect-src /.test(yaml)) out.push("render.yaml has no connect-src");
  return out;
}

module.exports = { problems, rewrite, supabaseUrl };

if (require.main === module) {
  if (process.argv.includes("--check")) {
    const p = problems();
    for (const x of p) console.error(x);
    process.exit(p.length ? 1 : 0);
  }
  const url = supabaseUrl();
  const yaml = fs.readFileSync(RENDER, "utf8");
  const next = rewrite(yaml, url);
  if (next !== yaml) fs.writeFileSync(RENDER, next);
  console.log("render.yaml connect-src: " + wanted(url, true).join(" ") + (next === yaml ? " (unchanged)" : " (updated)"));
}
