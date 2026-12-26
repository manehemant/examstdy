// Golden master: pixel baselines of the key screens.
//
// One seeded session per width (360x800 and 390x844 as phones with touch,
// 1280x800 and 1920x1080 as desktops), the same script each time: onboarding,
// a Reading and Writing question and its feedback, three days of practice, the
// settings dialog, a full test module and its score report, the dashboard.
// Screenshots go to tests/golden/shots/<width>-<screen>.png; manifest.json
// holds their sha256, size, the Chrome version and the platform.
//
// Before each shot: fonts ready, sync finished, every CSS animation and transition finished
// (document.getAnimations), no toast on screen (waits for it to go, as a user
// would), the page scrolled to the top, the text caret and overlay scrollbars
// hidden; a shot counts once two in a row are identical. A check
// compares bytes first, then pixels (decoded in Chrome itself, canvas
// getImageData; no extra packages), and writes a diff image for any
// difference: changed pixels in red over a faded copy of the baseline.
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const L = require("../lib");
const { Driver } = require("./flows");

const SHOT_DIR = path.join(__dirname, "shots");
const MANIFEST = path.join(SHOT_DIR, "manifest.json");
const WIDTHS = [[360, 800], [390, 844], [1280, 800], [1920, 1080]];
// Full-page shots for screens that scroll as a document. From 768px the quiz
// is a fixed app screen (the viewport is all of it), and capturing beyond the
// viewport there made the app re-place its panes, restarting the feedback's
// slide-in animation mid-shot.
const isFull = (name, width) => name === "dashboard" || name === "score-report" || (name === "feedback" && width < 768);
// A shot is kept once two in a row are identical (at most 5 tries).
async function stableShot(page, full) {
  let prev = null;
  for (let i = 0; i < 5; i++) {
    await settle(page);
    const buf = Buffer.from(await page.screenshot({ fullPage: full, captureBeyondViewport: full }));
    if (prev && prev.equals(buf)) return { buf, tries: i + 1 };
    prev = buf;
  }
  return { buf: prev, tries: 5, unstable: true };
}

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    // The account panel shows the sync state: let any sync in flight finish.
    const acct = self.SATPREP_ACCOUNT;
    if (acct && acct.engine) { try { await acct.engine.syncNow(); } catch (_) {} }
    if (!document.getElementById("golden-caret")) {
      const st = document.createElement("style");
      st.id = "golden-caret";
      st.textContent = "*, *::before, *::after { caret-color: transparent !important; } * { scrollbar-width: none !important; }";
      document.head.appendChild(st);
    }
  });
  // A toast goes away by itself after 5 s each.
  await page.waitForFunction(() => { const t = document.getElementById("toast"); return !t || t.hidden; }, { timeout: 60000, polling: 100 });
  // The score bars start 100-200 ms after the results show.
  await L.sleep(350);
  await page.evaluate(() => {
    document.getAnimations().forEach(a => { try { a.finish(); } catch (_) {} });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    for (const el of document.querySelectorAll("*")) if (el.scrollTop) el.scrollTop = 0;
  });
  await L.sleep(100);
  await page.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (_) {} }));
}

// Plays the script at one width; calls shoot(name) at each key screen.
async function script(width, height, shoot) {
  const d = new Driver("shots", { viewport: { width, height }, ability: { easy: 0.8, medium: 0.6, hard: 0.4 } });
  await d.start();
  const page = d.page;
  await d.waitScreen("onboarding");
  await shoot("onboarding", d);
  await d.onboard({ grade: 9, date: "2026-05-09", target: 1050 });
  // Day 1: a Reading and Writing set; the first question wrong, for the feedback.
  await d.practice("rw", { difficulty: "auto", length: 5 });
  await shoot("practice-question", d);
  const q = await page.evaluate(() => ({ correct: currentQuestions[currentIndex].correct }));
  await d.advance(50000);
  await d.click(`#options .option[data-idx="${(q.correct + 1) % 4}"]`);
  await d.click("#submitBtn");
  await shoot("feedback", d);
  await d.advance(10000);
  await d.click("#nextBtn");
  await d.playSet("rw rest");
  await d.toDashboard("day 1");
  await d.nextDay("day 2");
  await d.card("math");
  await d.playSet("day 2 math");
  await d.toDashboard("day 2 dashboard");
  await d.nextDay("day 3");
  await d.card("mixed");
  await d.playSet("day 3 mixed");
  await d.toDashboard("day 3 dashboard");
  await d.click("#settingsBtn");
  await page.waitForFunction(() => document.getElementById("settingsDialog").open);
  await shoot("settings", d);
  await d.click("#settingsClose");
  await d.click("#ftStart");
  await d.waitScreen("testIntro");
  let shotModule = false;
  await d.playTest("test", {
    onModule: async () => { if (!shotModule) { shotModule = true; await shoot("test-module", d); } },
    onReport: async () => { await shoot("score-report", d); },
  });
  await shoot("dashboard", d);
  const res = await d.finish();
  return res;
}

const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

// Pixel comparison in a browser page: { w, h, diff, bbox, png (diff image) }.
async function pixelDiff(page, a, b) {
  return page.evaluate(async (a64, b64) => {
    const load = async (b64) => {
      const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      const bmp = await createImageBitmap(new Blob([bin], { type: "image/png" }), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const x = c.getContext("2d", { colorSpace: "srgb" });
      x.drawImage(bmp, 0, 0);
      return { w: bmp.width, h: bmp.height, d: x.getImageData(0, 0, bmp.width, bmp.height).data };
    };
    const A = await load(a64), B = await load(b64);
    const w = Math.max(A.w, B.w), h = Math.max(A.h, B.h);
    const c = new OffscreenCanvas(w, h);
    const x = c.getContext("2d");
    const out = x.createImageData(w, h);
    let diff = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
      const o = (y * w + i) * 4;
      const inA = i < A.w && y < A.h, inB = i < B.w && y < B.h;
      const ia = (y * A.w + i) * 4, ib = (y * B.w + i) * 4;
      const same = inA && inB && A.d[ia] === B.d[ib] && A.d[ia + 1] === B.d[ib + 1] && A.d[ia + 2] === B.d[ib + 2] && A.d[ia + 3] === B.d[ib + 3];
      if (same) {
        const g = (A.d[ia] + A.d[ia + 1] + A.d[ia + 2]) / 3;
        out.data[o] = out.data[o + 1] = out.data[o + 2] = 255 - (255 - g) * 0.25; out.data[o + 3] = 255;
      } else {
        diff++; if (i < x0) x0 = i; if (y < y0) y0 = y; if (i > x1) x1 = i; if (y > y1) y1 = y;
        out.data[o] = 255; out.data[o + 1] = 0; out.data[o + 2] = 0; out.data[o + 3] = 255;
      }
    }
    x.putImageData(out, 0, 0);
    const blob = await c.convertToBlob({ type: "image/png" });
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return { sizeA: [A.w, A.h], sizeB: [B.w, B.h], diff, total: w * h, bbox: diff ? [x0, y0, x1, y1] : null, png: btoa(s) };
  }, a.toString("base64"), b.toString("base64"));
}

async function run(mode, { only } = {}) {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : { files: {} };
  const out = mode === "record" ? { files: {} } : null;
  const diffDir = mode === "check" ? fs.mkdtempSync(path.join(os.tmpdir(), "golden-shots-")) : null;
  let compared = 0, bad = 0, chrome = null;
  const failures = [];
  const taken = {};
  const unstable = [];
  for (const [w, h] of WIDTHS) {
    if (only && only !== "shots-" + w) continue;
    const t0 = Date.now();
    const res = await script(w, h, async (name, d) => {
      if (!chrome) chrome = await d.s.browser.version();
      const r = await stableShot(d.page, isFull(name, w));
      if (r.unstable) { unstable.push(w + "-" + name); console.log(`  WARN ${w}-${name}: the screen kept changing (5 shots, no two in a row identical)`); }
      taken[w + "-" + name] = r.buf;
    });
    if (res.errors.length) console.log(`  info shots ${w}: page errors: ${res.errors.slice(0, 3).join(" | ")}`);
    console.log(`  shots ${w}x${h}: ${Object.keys(taken).filter(k => k.startsWith(w + "-")).length} screens in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  const env = { chrome, platform: process.platform + "-" + process.arch, node: process.version };
  if (mode === "check" && manifest.env && (manifest.env.chrome !== env.chrome || manifest.env.platform !== env.platform))
    console.log(`  WARN screenshots were recorded with ${manifest.env.chrome} on ${manifest.env.platform}; this is ${env.chrome} on ${env.platform}. Pixel differences may come from that: re-record on the unchanged app first.`);
  let cmp = null;
  for (const [key, buf] of Object.entries(taken)) {
    const file = path.join(SHOT_DIR, key + ".png");
    if (mode === "record") {
      fs.writeFileSync(file, buf);
      out.files[key] = { sha256: sha(buf), bytes: buf.length };
      continue;
    }
    compared++;
    const rec = manifest.files[key];
    if (!rec || !fs.existsSync(file)) { bad++; failures.push(key + ": no baseline"); continue; }
    if (sha(buf) === rec.sha256) continue;
    if (!cmp) { cmp = await L.requireTool("puppeteer-core").launch({ executablePath: L.CHROME, headless: true, args: ["--force-color-profile=srgb"] }); }
    const page = await cmp.newPage();
    const r = await pixelDiff(page, fs.readFileSync(file), buf);
    await page.close();
    if (r.diff === 0 && r.sizeA.join() === r.sizeB.join()) continue; // same pixels, other bytes
    bad++;
    fs.writeFileSync(path.join(diffDir, key + "-now.png"), buf);
    fs.writeFileSync(path.join(diffDir, key + "-diff.png"), Buffer.from(r.png, "base64"));
    failures.push(`${key}: ${r.diff} of ${r.total} pixels differ (${(100 * r.diff / r.total).toFixed(3)}%)` +
      (r.sizeA.join() !== r.sizeB.join() ? `, size ${r.sizeA.join("x")} -> ${r.sizeB.join("x")}` : "") + (r.bbox ? `, box ${r.bbox.join(",")}` : ""));
  }
  if (cmp) await cmp.close();
  if (unstable.length) { bad += unstable.length; failures.push(...unstable.map(k => k + ": unstable (kept changing)")); }
  if (mode === "record") {
    if (unstable.length) console.log("  FAIL unstable screens recorded anyway: " + unstable.join(", "));
    out.env = env;
    out.widths = WIDTHS.map(([w, h]) => w + "x" + h);
    fs.writeFileSync(MANIFEST, JSON.stringify(out, null, 1) + "\n");
    const bytes = Object.values(out.files).reduce((s, f) => s + f.bytes, 0);
    console.log(`  recorded ${Object.keys(out.files).length} screenshots, ${(bytes / 1048576).toFixed(1)} MB`);
    return { compared: unstable.length, bad: unstable.length };
  }
  if (failures.length) {
    console.log(`  DIFF screenshots: ${failures.length} of ${compared} differ (now/diff images in ${diffDir})`);
    for (const f of failures) console.log("    " + f);
  } else {
    console.log(`  PASS screenshots: ${compared} identical`);
    fs.rmSync(diffDir, { recursive: true, force: true });
  }
  // One result per screenshot.
  return { compared, bad };
}

module.exports = { run, settle, pixelDiff, WIDTHS };
