#!/usr/bin/env node
/*
 * A production-like server for the exam paths (platform E1.8): builds the tree
 * the way Render does (a copy of the repo, then render.yaml's buildCommand, so
 * only the published files exist) and serves that public/ folder the way
 * Render's static hosting does, with render.yaml's headers:
 *   - a file that exists is served as is;
 *   - a directory with an index.html: /dir/ serves it, /dir answers 301 to /dir/
 *     (live, Render does that for /jee-main, /neet, ... but serves /msse-4, /msse-7,
 *     /auth/confirm and /trademarks as 200: the slashless option below);
 *   - every header rule that matches is sent, one line each, as Render does, so
 *     two rules for one header show up as two lines (csp-server.js addHeaders);
 *   - anything else is 404. No redirect or rewrite rules are applied: in
 *     production (2026-11-16) Render's static-site routes didn't behave as
 *     written (/jee-main/ looped on its own redirect, the aliases weren't
 *     applied), so render.yaml has none and the exam paths and aliases are
 *     real files (see its header). Serving rules here that Render ignores
 *     would hide exactly that kind of mismatch.
 *
 *   node tests/route-server.js [port] [--compat] [--dir <public dir>]
 *     port      default 5560
 *     --compat  also serve a published file under an exam directory
 *               (/neet/confirm.html -> /confirm.html). Production doesn't; the
 *               page never asks for such a URL (its <base href="/"> makes every
 *               asset root-relative), but older suites may build URLs from a
 *               BASE_URL under an exam path.
 *     --dir     serve an existing build instead of building
 *     --slashless-live  serve /msse-4, /msse-7, /auth/confirm and /trademarks (no
 *               slash) as 200 with the page, as Render does (others stay 301)
 *
 *   const RS = require("./route-server"); const { server, dir, requests } =
 *     await RS.start({ port, compat, dir, slashless, headers });   // requests: [{ path, status, file }]
 *     slashless: true (every directory) or a list of paths (RS.LIVE_SLASHLESS_200) whose
 *       slashless URL answers 200 with the directory's index.html; default none (301), which
 *       tests/adults-first-test.js expects for /trademarks.
 *     headers: rules to use instead of render.yaml's (for tests).
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const L = require("./lib");
// matches: header paths matched as Render does (csp-server.js; a rule written "/x/" doesn't serve /x/).
const { renderHeaders, matches, addHeaders, LIVE_SLASHLESS_200, servesSlashless } = require("./csp-server");

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2",
};

// render.yaml's routes: [{ type, source, destination }] (the simple YAML used there).
function renderRoutes(yamlText) {
  const text = yamlText || fs.readFileSync(path.join(L.ROOT, "render.yaml"), "utf8");
  const out = [];
  const re = /- type: (redirect|rewrite)\s+source: (\S+)\s+destination: (\S+)/g;
  for (const m of text.matchAll(re)) out.push({ type: m[1], source: m[2], destination: m[3] });
  return out;
}
// A Render-like build of the working tree; returns its public/ folder.
function build() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-routes-"));
  L.copyTree(L.ROOT, dir, [".git", "node_modules", "public", "reports", "marketing", "screenshots", "content", "ops"]);
  // SATPREP_MINOR_ACCOUNTS=on|off (tests/lib.js): FEATURES.minorAccounts in the built config.js.
  const minor = L.minorAccountsMode();
  if (minor !== null) {
    const cfg = path.join(dir, "config.js");
    fs.writeFileSync(cfg, L.configWithMinorAccounts(fs.readFileSync(cfg, "utf8"), minor));
  }
  return L.renderBuild(dir);
}

function start(opts = {}) {
  const dir = opts.dir || build();
  const headers = opts.headers || renderHeaders();
  const routes = renderRoutes();
  const requests = [];
  // What a path names: { file } to serve, { slash: true } for a directory asked
  // for without its trailing slash, or null.
  const lookup = (p) => {
    let f = path.join(dir, decodeURIComponent(p));
    if (!f.startsWith(dir)) return null;
    try {
      if (fs.statSync(f).isDirectory()) {
        if (!fs.statSync(path.join(f, "index.html")).isFile()) return null;
        return p.endsWith("/") || servesSlashless(opts.slashless, p) ? { file: path.join(f, "index.html") } : { slash: true };
      }
      return fs.statSync(f).isFile() ? { file: f } : null;
    } catch (_) { return null; }
  };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    const p = url.pathname;
    let hit = lookup(p);
    const status = 200;
    if (hit && hit.slash) {
      requests.push({ path: p, status: 301, location: p + "/" });
      res.writeHead(301, { Location: p + "/" + url.search });
      res.end();
      return;
    }
    if (!hit && opts.compat) {
      const seg = p.split("/").filter(Boolean);
      const top = seg.length > 1 ? lookup("/" + seg[0] + "/") : null;
      if (top && top.file) hit = lookup("/" + seg.slice(1).join("/"));
      if (hit && hit.slash) hit = null;
    }
    let file = hit && hit.file;
    if (!file) {
      requests.push({ path: p, status: 404 });
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("not found");
      return;
    }
    const h = { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" };
    addHeaders(h, headers, p);
    // Forward slashes on every OS: suites compare it with "neet/index.html" (Windows would give "neet\\index.html").
    requests.push({ path: p, status, file: path.relative(dir, file).split(path.sep).join("/") });
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(500); res.end(); return; }
      res.writeHead(status, h);
      res.end(data);
    });
  });
  return new Promise((resolve) => server.listen(opts.port || 5560, "127.0.0.1", () => resolve({ server, dir, requests, routes })));
}

module.exports = { start, build, renderRoutes, matches, LIVE_SLASHLESS_200 };

if (require.main === module) {
  const args = process.argv.slice(2);
  const port = Number(args.find(a => /^\d+$/.test(a)) || 5560);
  const di = args.indexOf("--dir");
  const slashless = args.includes("--slashless-live") ? LIVE_SLASHLESS_200 : undefined;
  start({ port, compat: args.includes("--compat"), slashless, dir: di >= 0 ? path.resolve(args[di + 1]) : undefined }).then(({ dir }) => {
    console.log(`serving ${dir} with render.yaml's headers and routes on http://127.0.0.1:${port}/` + (args.includes("--compat") ? " (compat: exam-prefixed files)" : ""));
  });
}
