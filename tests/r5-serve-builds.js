#!/usr/bin/env node
// Serves the builds the comparison suites need, and keeps running until killed:
//   5730: `git archive <OLD_REF, default origin/master>` built with its own render.yaml
//   5600: the working tree built with its render.yaml (public/)
//   5520: the working tree as is (repo root; mock backend), for the round-5 link tests
// Usage: node tests/r5-serve-builds.js [oldRef]
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const oldRef = process.argv[2] || "origin/master";
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-builds-"));
const oldDir = path.join(scratch, "old");
const newDir = path.join(scratch, "new");
L.gitArchive(oldRef, oldDir);
const oldPub = L.renderBuild(oldDir);
L.copyTree(L.ROOT, newDir, [".git", "node_modules", "public", "reports", "marketing", "screenshots"]);
const newPub = L.renderBuild(newDir);
L.serveStatic(oldPub, 5730);
L.serveStatic(newPub, 5600);
L.serveStatic(L.ROOT, 5520);
(async () => {
  for (const u of ["http://127.0.0.1:5730/", "http://127.0.0.1:5600/", "http://127.0.0.1:5520/"]) console.log(u, await L.waitServer(u) ? "up" : "DOWN");
  const sv = (d) => /SHELL_VERSION = "([^"]+)"/.exec(fs.readFileSync(path.join(d, "sw.js"), "utf8"))[1];
  console.log("old build", oldPub, "SHELL_VERSION", sv(oldPub));
  console.log("new build", newPub, "SHELL_VERSION", sv(newPub));
  setInterval(() => {}, 1 << 30);
})();
