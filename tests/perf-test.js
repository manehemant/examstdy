#!/usr/bin/env node
// Section load (download at ~1.6 Mbps using gzip sizes, plus parse/expand on a 4x slowed CPU)
// and full-test module generation time on a 4x slowed CPU.   node tests/perf-test.js
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const L = require("./lib");
const { info, check, BASE } = L;
(async () => {
  const ROOT = path.resolve(__dirname, "..");
  const gz = {};
  for (const s of ["reading", "writing", "math"]) gz[s] = zlib.gzipSync(fs.readFileSync(path.join(ROOT, "data/v4", s + ".json"))).length;
  const kbps = 200; // ~1.6 Mbps ("Fast 3G")
  info("gzip sizes (MB): " + JSON.stringify(Object.fromEntries(Object.entries(gz).map(([k, v]) => [k, (v / 1048576).toFixed(2)]))));
  const dl = (b) => (b / 1024 / kbps).toFixed(1) + " s";
  info(`download at ${kbps} KB/s: math ${dl(gz.math)}, Reading and Writing card ${dl(gz.reading + gz.writing)}, Mixed / full test ${dl(gz.reading + gz.writing + gz.math)}`);
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.goto(BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "sat" })); });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  const cdp = await page.createCDPSession();
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const t = await page.evaluate(async () => {
    const out = {};
    for (const s of ["math", "reading", "writing"]) {
      const res = await fetch("data/v4/" + s + ".json"); const txt = await res.text();
      const t0 = performance.now(); const raw = JSON.parse(txt); const t1 = performance.now(); sectionData[s] = expandSection(s, raw); const t2 = performance.now();
      out[s] = { parseMs: Math.round(t1 - t0), expandMs: Math.round(t2 - t1) };
    }
    const g = [];
    for (const test of ["sat", "psat89"]) for (const [section, n, tier] of [["rw", 1, "standard"], ["rw", 2, "harder"], ["math", 1, "standard"], ["math", 2, "harder"]]) {
      const t0 = performance.now(); buildModule({ section, n, tier }, test, new Set(), new Set()); g.push(Math.round(performance.now() - t0));
    }
    const t0 = performance.now(); IRT.estimate(Array.from({ length: 50 }, (_, i) => ({ a: 1, b: i / 25 - 1, c: 0.22, u: i % 2 })));
    out.eapMs = Math.round(performance.now() - t0);
    out.moduleBuildMs = g;
    return out;
  });
  info("4x CPU: " + JSON.stringify(t));
  const worstModule = Math.max(...t.moduleBuildMs);
  check(worstModule < 1500, `full-test module generation under 1.5 s on a 4x slowed CPU (worst ${worstModule} ms)`);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
