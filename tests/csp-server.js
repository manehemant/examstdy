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

const yaml = () => fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
// render.yaml's headers: [{ path, name, value }] (the simple YAML used there).
function renderHeaders() {
  const text = yaml();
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
// Which request paths a render.yaml path (a header rule's, a route's source) applies to, as
// Render was seen to match them on examstdy.com (scholar-r14, 2026-12-09; deploy report
// scholar-r12 D3): "/x/*" covers every path under /x/, the directory URL /x/ itself too; a
// rule written "/x/" covers /x (no slash) only, never /x/ (/auth/confirm/, which the email
// links open, got none of its headers); "/" and any other path, only itself. Matching paths
// literally, as this did before, hid that gap. route-server.js uses this too.
const matches = (pattern, p) => pattern.endsWith("/*") ? p.startsWith(pattern.slice(0, -1))
  : pattern !== "/" && pattern.endsWith("/") ? p === pattern.slice(0, -1) : p === pattern;

// The pages served from a directory index (public/<dir>/index.html), from render.yaml's
// buildCommand: the exam paths (its "for d in ..." loop) and each "cp <dir>/index.html
// public/<dir>/". The aliases (redirects/) aren't: meta-refresh pages with no headers.
function dirPages(text = yaml()) {
  const loop = /for d in ([a-z0-9 -]+); do mkdir -p "public\/\$d"/.exec(text);
  const copied = [...text.matchAll(/cp ([a-z0-9/-]+)\/index\.html public\/\1\//g)].map(m => m[1]);
  return [...new Set((loop ? loop[1].trim().split(/\s+/) : []).concat(copied))];
}
// What's wrong with the headers of the directory pages and the root (scholar-r14): /x/
// (what links and emails open), /x/index.html and /x (no slash: Render serves it without
// redirecting) must get the same headers, a Content-Security-Policy among them, each header
// from one rule (two would send it twice). With render.yaml's rules, or the ones given.
function dirHeaderProblems(headers = renderHeaders()) {
  const out = [];
  const got = (url) => headers.filter(h => matches(h.path, url));
  const sig = (list) => list.map(h => h.name + ": " + h.value).sort().join("\n");
  for (const d of [""].concat(dirPages())) {
    const urls = d ? ["/" + d + "/", "/" + d + "/index.html", "/" + d] : ["/", "/index.html"];
    const lists = urls.map(got);
    if (!lists[0].some(h => h.name === "Content-Security-Policy")) out.push(urls[0] + ": no Content-Security-Policy");
    urls.forEach((u, i) => {
      const names = lists[i].map(h => h.name);
      if (i && sig(lists[i]) !== sig(lists[0])) out.push(u + " gets other headers than " + urls[0] + ": [" + names.join(", ") + "] / [" + lists[0].map(h => h.name).join(", ") + "]");
      const twice = names.filter((n, j) => names.indexOf(n) !== j);
      if (twice.length) out.push(u + ": " + [...new Set(twice)].join(", ") + " from two rules");
    });
  }
  return out;
}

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

module.exports = { start, renderHeaders, renderRoutes, matches, dirPages, dirHeaderProblems };

if (require.main === module) {
  const port = Number(process.argv[2] || 5520);
  start(port).then(() => console.log(`serving ${ROOT} with render.yaml's headers on http://127.0.0.1:${port}/`));
}
