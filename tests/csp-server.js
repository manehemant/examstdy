#!/usr/bin/env node
/*
 * A static server for the repository that sends the headers render.yaml
 * declares (Content-Security-Policy, Cache-Control, ...), like Render does, so
 * the pages can be tried under the production CSP. python3 -m http.server
 * sends none of them.
 *
 * The CSP gets "report-uri /__csp-report" added: every violation the browser
 * reports is printed ("CSP VIOLATION ...") and kept, and GET /__csp-reports
 * answers the list as JSON. Used by tests/csp-test.js; also on its own, to run
 * any browser suite under the CSP:
 *   node tests/csp-server.js 5520 &
 *   BASE_URL=http://127.0.0.1:5520/ node tests/phase4c-test.js
 *   curl -s http://127.0.0.1:5520/__csp-reports
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8",
};

// render.yaml's headers: [{ path, name, value }] (the simple YAML used there).
function renderHeaders() {
  const text = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
  const out = [];
  const re = /- path: (\S+)\s+name: (\S+)\s+value: ("(?:[^"\\]|\\.)*"|.+)/g;
  for (const m of text.matchAll(re)) {
    const v = m[3].trim();
    out.push({ path: m[1], name: m[2], value: v.startsWith('"') ? JSON.parse(v) : v });
  }
  return out;
}
// render.yaml's routes: [{ type, source, destination }].
function renderRoutes() {
  const text = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
  return [...text.matchAll(/- type: (redirect|rewrite)\s+source: (\S+)\s+destination: (\S+)/g)].map(m => ({ type: m[1], source: m[2], destination: m[3] }));
}
const matches = (pattern, p) => pattern.endsWith("/*") ? p.startsWith(pattern.slice(0, -1)) : p === pattern;

function start(port, opts = {}) {
  const reports = [];
  const headers = renderHeaders();
  const routes = renderRoutes();
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    if (url.pathname === "/__csp-report") {
      let body = "";
      req.on("data", (c) => { body += c; });
      req.on("end", () => {
        let r = null;
        try { r = JSON.parse(body)["csp-report"] || JSON.parse(body); } catch { r = { raw: body }; }
        reports.push(r);
        if (!opts.quiet) console.log("  CSP VIOLATION " + JSON.stringify({ page: r["document-uri"], directive: r["violated-directive"] || r["effective-directive"], blocked: r["blocked-uri"], sample: r["script-sample"] }));
        res.writeHead(204); res.end();
      });
      return;
    }
    if (url.pathname === "/__csp-reports") { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(reports)); return; }
    let p = decodeURIComponent(url.pathname);
    if (p.endsWith("/")) p += "index.html";
    // render.yaml's routes (E1.8 exam paths), applied as Render does: only
    // when no file is there.
    if (!fs.existsSync(path.join(ROOT, p))) {
      const r = routes.find(x => matches(x.source, url.pathname));
      if (r && r.type === "redirect") { res.writeHead(301, { Location: r.destination + url.search }); res.end(); return; }
      if (r) p = r.destination;
    }
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404, { "Content-Type": "text/plain" }); res.end("not found"); return; }
      const h = { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" };
      for (const x of headers) {
        if (!matches(x.path, url.pathname) && !(x.path === "/" && url.pathname === "/")) continue;
        h[x.name] = x.name === "Content-Security-Policy" ? x.value + "; report-uri /__csp-report" : x.value;
      }
      res.writeHead(200, h);
      res.end(data);
    });
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve({ server, reports, headers })));
}

module.exports = { start, renderHeaders, renderRoutes };

if (require.main === module) {
  const port = Number(process.argv[2] || 5520);
  start(port).then(() => console.log(`serving ${ROOT} with render.yaml's headers on http://127.0.0.1:${port}/`));
}
