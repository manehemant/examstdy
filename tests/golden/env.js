// Golden master: a deterministic browser for the app.
//
// Every page gets, before any of its scripts run:
//   - a virtual clock: Date / Date.now / new Date() read a time the harness
//     sets (it only moves when the harness calls advance), so study time, the
//     test clock, "today", streaks and every timestamp the app writes are the
//     same on every run;
//   - a seeded Math.random (mulberry32) and seeded crypto.getRandomValues /
//     randomUUID (the mock backend's user ID, tokens), seeded per session and
//     per page load;
//   - the mock backend's autologin test hook, exactly as tests/lib.js sets it.
// Chrome runs headless with en-US, a fixed time zone and fixed device scale.
// Real timers (setTimeout, setInterval, requestAnimationFrame) are left alone;
// nothing the harness records depends on when they fire (see advance()).
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("../lib");

const TZ = "America/New_York";
// Day 0 of every session: Monday 2 March 2026, 4 pm local (EST, before DST).
const DAY0 = Date.UTC(2026, 2, 2, 21, 0, 0);
const DAY_MS = 86400000;

// Runs in the page before its own scripts (stringified; no closures).
function pageEnv(cfg) {
  const RealDate = Date;
  const state = { now: cfg.now };
  function FakeDate(...a) {
    if (!new.target) return new RealDate(state.now).toString();
    return a.length ? new RealDate(...a) : new RealDate(state.now);
  }
  FakeDate.prototype = RealDate.prototype;
  FakeDate.now = () => state.now;
  FakeDate.parse = RealDate.parse;
  FakeDate.UTC = RealDate.UTC;
  Object.defineProperty(FakeDate, "name", { value: "Date" });
  // Intl formatters with no date argument use the current time.
  const DTF = Intl.DateTimeFormat;
  const fmtGet = Object.getOwnPropertyDescriptor(DTF.prototype, "format").get, fmtParts = DTF.prototype.formatToParts;
  Object.defineProperty(DTF.prototype, "format", { get() { const f = fmtGet.call(this); return (d) => f(d === undefined ? state.now : d); }, configurable: true });
  DTF.prototype.formatToParts = function (d) { return fmtParts.call(this, d === undefined ? state.now : d); };
  window.Date = FakeDate;

  // mulberry32
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = rng(cfg.seed);
  Math.random = rand;
  const crand = rng(cfg.seed ^ 0x9E3779B9);
  const C = window.Crypto && Crypto.prototype;
  if (C) {
    C.getRandomValues = function (arr) {
      const bytes = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(crand() * 256);
      return arr;
    };
    C.randomUUID = function () {
      const b = new Uint8Array(16);
      this.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
      const h = [...b].map(x => x.toString(16).padStart(2, "0")).join("");
      return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
    };
  }
  window.SATPREP_TEST_HOOK = cfg.hook;
  window.__golden = {
    now: () => state.now,
    set: (t) => { state.now = t; },
    advance: (ms) => { state.now += ms; },
  };
}

// FNV-1a, for seeds from names.
function hash(s) {
  let h = 0x811c9dc5;
  for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
// Node-side seeded generator (the scripted student's choices).
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ARGS = ["--no-first-run", "--no-default-browser-check", "--disable-features=Translate",
  "--blink-settings=primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2",
  // Pinned for screenshots and Intl: language, colour profile, scale, scrollbars.
  "--lang=en-US", "--force-color-profile=srgb", "--force-device-scale-factor=1", "--hide-scrollbars",
  "--font-render-hinting=none", "--disable-lcd-text", "--disable-gpu",
  // Whole tiles are rastered again on any change, so pixels never depend on
  // which parts of the page happened to repaint before (anti-aliasing at the
  // edge of a partial repaint differed by 1 in a few pixels between runs).
  "--disable-partial-raster",
  // Background tabs and timers behave like a foreground tab.
  "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"];

// A golden session: one browser profile, one page, the virtual clock and seeds.
class Session {
  constructor(name, opts = {}) {
    this.name = name;
    this.seed = hash(name);
    this.now = DAY0 + (opts.startOffsetMs || 0);
    this.loads = 0;
    this.viewport = opts.viewport || { width: 1280, height: 800 };
    this.grade = opts.autologin || "9";
    this.errors = [];
    this.external = [];
  }
  async open() {
    this.dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-golden-"));
    const pptr = L.requireTool("puppeteer-core");
    this.browser = await pptr.launch({ executablePath: L.CHROME, headless: true, userDataDir: this.dir, args: ARGS,
      defaultViewport: null, env: { ...process.env, TZ, LANG: "en_US.UTF-8" } });
    this.page = await this.browser.newPage();
    const page = this.page;
    await this.setViewport(this.viewport);
    await page.emulateTimezone(TZ);
    // "System" theme and motion follow these, so pin them.
    await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }, { name: "prefers-reduced-motion", value: "no-preference" }]);
    await page.setRequestInterception(true);
    // Only the local server: anything else (Desmos) is refused, so no run
    // depends on the internet.
    const base = new URL(L.BASE);
    page.on("request", (r) => {
      const u = new URL(r.url());
      if (u.protocol === "data:" || u.protocol === "blob:" || u.host === base.host) return r.continue();
      this.external.push(r.url());
      return r.abort();
    });
    page.on("pageerror", (e) => this.errors.push("pageerror: " + String(e && e.message || e)));
    page.on("console", (m) => { if (m.type() === "error") this.errors.push("console: " + m.text()); });
    page.on("dialog", (d) => d.accept());
    return this;
  }
  async setViewport(v) {
    this.viewport = v;
    const mobile = v.width < 800;
    await this.page.setViewport({ width: v.width, height: v.height, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  }
  // Re-arms the environment for the next page load (clock where it is now,
  // a seed for this load) and loads the page.
  async load(url = L.BASE) {
    const page = this.page;
    if (this.envId) await page.removeScriptToEvaluateOnNewDocument(this.envId.identifier);
    this.loads++;
    const cfg = { now: this.now, seed: (this.seed + this.loads * 7919) >>> 0,
      hook: { backend: "mock", autologin: String(this.grade), exam: "sat" } };
    this.envId = await page.evaluateOnNewDocument(pageEnv, cfg);
    await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
  }
  // Moves the virtual clock, then lets the app's clocks catch up at once
  // (study time, the per-set timer, the test countdown), so what they show and
  // save doesn't depend on when their intervals happen to fire.
  async advance(ms) {
    this.now += ms;
    await this.page.evaluate((ms) => {
      window.__golden.advance(ms);
      try { if (typeof commitStudyElapsed === "function") commitStudyElapsed(); } catch (_) {}
      try { if (typeof testTicker !== "undefined" && testTicker && typeof testTick === "function") testTick(); } catch (_) {}
      try { if (typeof updateSetTimerDisplay === "function") updateSetTimerDisplay(); } catch (_) {}
      try { if (typeof updateStudyDisplay === "function") updateStudyDisplay(); } catch (_) {}
    }, ms);
  }
  // The next day (or n days later) at a given local hour: the student comes
  // back and opens the app again.
  async nextDay(n = 1, hourLocal = 16) {
    const day = Math.floor((this.now - DAY0) / DAY_MS) + n;
    this.now = DAY0 + day * DAY_MS + (hourLocal - 16) * 3600000;
    await this.load();
  }
  async close() {
    try { await this.browser.close(); } catch (_) {}
    try { fs.rmSync(this.dir, { recursive: true, force: true }); } catch (_) {}
  }
}

module.exports = { Session, hash, rng, DAY0, DAY_MS, TZ, ARGS };
