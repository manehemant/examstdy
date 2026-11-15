#!/usr/bin/env node
/*
 * A production-like server for the exam paths (platform E1.8): builds the tree
 * the way Render does (a copy of the repo, then render.yaml's buildCommand, so
 * only the published files exist) and serves that public/ folder with
 * render.yaml's headers and its routes (redirects and rewrites), the way
 * Render applies them: a file that exists is served as is; otherwise the first
 * matching route applies ("/x/*" matches /x/ and everything under it); else 404.
 * python3 -m http.server does neither, so /sat/ would be a 404 there.
 *
 *   node tests/route-server.js [port] [--compat] [--dir <public dir>]
 *     port      default 5560
 *     --compat  also serve a published file under an exam prefix
 *               (/sat/confirm.html -> /confirm.html). Production doesn't (it
 *               serves index.html there; the page never asks for such a URL,
 *               its <base href="/"> makes every asset root-relative), but the
 *               older suites build URLs as BASE_URL + "confirm.html", so they
 *               need it when BASE_URL is http://127.0.0.1:<port>/sat/.
 *     --dir     serve an existing build instead of building
 *
 *   const RS = require("./route-server"); const { server, dir, requests } =
 *     await RS.start({ port, compat, dir });   // requests: [{ path, status, file }]
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const L = require("./lib");
const { renderHeaders } = require("./csp-server");

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8",
};

// render.yaml's routes: [{ type, source, destination }] (the simple YAML used there).
function renderRoutes(yamlText) {
  const text = yamlText || fs.readFileSync(path.join(L.ROOT, "render.yaml"), "utf8");
  const out = [];
  const re = /- type: (redirect|rewrite)\s+source: (\S+)\s+destination: (\S+)/g;
  for (const m of text.matchAll(re)) out.push({ type: m[1], source: m[2], destination: m[3] });
  return out;
}
const matches = (pattern, p) => (pattern.endsWith("/*") ? p.startsWith(pattern.slice(0, -1)) : p === pattern);

// A Render-like build of the working tree; returns its public/ folder.
function build() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-routes-"));
  L.copyTree(L.ROOT, dir, [".git", "node_modules", "public", "reports", "marketing", "screenshots", "content", "ops"]);
  return L.renderBuild(dir);
}

function start(opts = {}) {
  const dir = opts.dir || build();
  const headers = renderHeaders();
  const routes = renderRoutes();
  const examPrefixes = routes.filter(r => r.type === "rewrite" && r.source.endsWith("/*")).map(r => r.source.slice(0, -1));
  const requests = [];
  const fileFor = (p) => {
    let f = path.join(dir, decodeURIComponent(p));
    if (!f.startsWith(dir)) return null;
    try {
      if (fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
      return fs.statSync(f).isFile() ? f : null;
    } catch (_) { return null; }
  };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    const p = url.pathname;
    let file = fileFor(p);
    let status = 200;
    if (!file && opts.compat) {
      const pre = examPrefixes.find(x => p.startsWith(x) && p.length > x.length);
      if (pre) file = fileFor("/" + p.slice(pre.length));
    }
    if (!file) {
      const r = routes.find(x => matches(x.source, p));
      if (r && r.type === "redirect") {
        requests.push({ path: p, status: 301, location: r.destination });
        res.writeHead(301, { Location: r.destination + url.search });
        res.end();
        return;
      }
      if (r) file = fileFor(r.destination);
    }
    if (!file) {
      requests.push({ path: p, status: 404 });
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("not found");
      return;
    }
    const h = { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" };
    for (const x of headers) if (matches(x.path, p)) h[x.name] = x.value;
    requests.push({ path: p, status, file: path.relative(dir, file) });
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(500); res.end(); return; }
      res.writeHead(status, h);
      res.end(data);
    });
  });
  return new Promise((resolve) => server.listen(opts.port || 5560, "127.0.0.1", () => resolve({ server, dir, requests, routes })));
}

module.exports = { start, build, renderRoutes };

if (require.main === module) {
  const args = process.argv.slice(2);
  const port = Number(args.find(a => /^\d+$/.test(a)) || 5560);
  const di = args.indexOf("--dir");
  start({ port, compat: args.includes("--compat"), dir: di >= 0 ? path.resolve(args[di + 1]) : undefined }).then(({ dir }) => {
    console.log(`serving ${dir} with render.yaml's headers and routes on http://127.0.0.1:${port}/` + (args.includes("--compat") ? " (compat: exam-prefixed files)" : ""));
  });
}
