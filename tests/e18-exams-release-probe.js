#!/usr/bin/env node
/*
 * Tester's release probe for E1.8 exam paths (branch e18-exams): routes and
 * redirects, deep links and reloads, the picker and the switcher, activeExam
 * persistence, an existing SAT user at /, the service worker (install, offline
 * reload on an exam path, update banner), KaTeX only off-SAT, collapsed
 * workspace heights, details/summary keyboard access, light/dark at
 * 360/390/768/1280/1920, demo mode, and edge cases. Complements
 * tests/exam-routing-test.js.
 *
 *   ROUTES_URL=http://127.0.0.1:5602 DEMO_URL=http://127.0.0.1:5605 SITE_DIR=<public dir> \
 *     node tests/e18-exams-release-probe.js [routes satuser picker sw katex heights keys layout demo edge]
 *
 * ROUTES_URL: tests/route-server.js (strict, no --compat) on the release build.
 * DEMO_URL:   route-server --dir on a copy of that build with DEMO_MODE true
 *             (reached as demo.examstdy.test so isDemo() is true).
 * SITE_DIR:   the build (public/), copied for the service-worker scenario,
 *             which runs its own server on SW_PORT (default 5606) so it can stop it.
 * Screenshots: tests/screenshots/e18-exams/
 *
 * Round 3 (developer, after compliance F1): SAT and GRE have no URL path any
 * more. They open at the root through the stored exam, and /sat/ and /gre/
 * must be 404 (routes asserts it). openExam() reaches every workspace the
 * way a student would: the pack's path, or the stored exam at /. The
 * satuser "full" seed is now the real profile captured on origin/phase-4c
 * (tests/fixtures/sat-profile-real.json). The tester's made-up history
 * entry and "math-q1" mistake were rewritten by phase-4c's own migrations
 * too (legacy sat-prep-history is converted and removed; unknown IDs are
 * dropped), so they couldn't tell a branch change apart.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const R = (process.env.ROUTES_URL || "http://127.0.0.1:5602").replace(/\/$/, "");
const SHOTS = path.join(__dirname, "screenshots", "e18-exams");
fs.mkdirSync(SHOTS, { recursive: true });
const NEW = ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre", "gre"];
const ALL = ["sat"].concat(NEW);
// Exams with their own path (compliance F1: none for SAT or GRE).
const PATHED = ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre"];
const scen = {};

async function browserFor(opts = {}) {
  const { browser } = await L.launch({ exam: null, viewport: opts.viewport || { width: 1280, height: 800 }, hook: opts.hook });
  return browser;
}
async function fresh(browser, opts = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, { backend: "mock", autologin: "9", ...(opts.hook || {}) });
  if (opts.theme) await page.evaluateOnNewDocument((t) => { if (!localStorage.getItem("sat-prep-settings")) localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: t })); }, opts.theme);
  if (opts.viewport) await page.setViewport(opts.viewport);
  const log = L.instrument(page);
  return { ctx, page, log };
}
const shown = (page) => page.evaluate(() => [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id).join());
const waitAny = (page, ids, timeout = 30000) => page.waitForFunction((ids) => ids.some(n => { const e = document.getElementById(n); return e && !e.hidden; }), { timeout }, ids);
const waitPack = (page) => page.waitForFunction(() => document.getElementById("ehSyllabusBody").children.length > 0, { timeout: 20000 });
const enrol = (page) => page.evaluate(() => localStorage.getItem("xp.pf.enrol"));
const errs = (log) => log.errors.concat(log.console.filter(c => c.startsWith("error")), log.failed);
const snap = (page) => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
const shot = (page, name, full = true) => page.screenshot({ path: path.join(SHOTS, name + ".png"), fullPage: full });
const expectFor = (p) => {
  const seg = p.split("/").filter(Boolean)[0] || "";
  const alias = { jee: "jee-main", upsc: "upsc-pre", mpsc: "mpsc-pre" }[seg];
  const exam = alias || (PATHED.includes(seg) ? seg : null);
  return { exam, screen: exam === null ? "examPicker" : "examHome" };
};
// A workspace the way a student reaches it: its path, or (SAT, GRE) the
// stored exam at the root.
async function openExam(page, id) {
  if (PATHED.includes(id)) { await page.goto(R + "/" + id + "/", { waitUntil: "networkidle0" }); }
  else {
    await page.goto(R + "/privacy.html", { waitUntil: "load" }); // a page with an icon link (a script as a document makes Chrome ask for /favicon.ico)
    await page.evaluate((x) => localStorage.setItem("xp.pf.enrol", JSON.stringify({ activeExam: x })), id);
    await page.goto(R + "/", { waitUntil: "networkidle0" });
  }
  if (id === "sat") await waitAny(page, ["onboarding", "landing"]);
  else { await waitAny(page, ["examHome"]); await waitPack(page); }
}

// ── Every route, redirect, deep link and reload ──
scen.routes = async () => {
  const browser = await browserFor();
  // F1: no address holds sat or gre: these are 404 on the server.
  for (const p of ["/sat", "/sat/", "/sat/practice/deep", "/gre", "/gre/", "/gre/a/b/c", "/hi/sat/"]) {
    const res = await fetch(R + p, { redirect: "manual" });
    check(res.status === 404, `F1: ${p} answers 404 (no route, no redirect)`, res.status);
  }
  const paths = ["/", "/index.html", "/jee-main/", "/jee-main", "/jee-adv/", "/jee-adv", "/neet/", "/neet", "/upsc-pre/", "/upsc-pre",
    "/mpsc-pre/", "/mpsc-pre", "/jee", "/jee/", "/upsc", "/upsc/", "/mpsc", "/mpsc/",
    "/neet/?utm=1", "/jee-adv/paper/2", "/upsc-pre/x/", "/mpsc-pre/y", "/jee-main/z.q", "/neet/practice/deep?x=1#h"];
  for (const p of paths) {
    const { ctx, page, log } = await fresh(browser);
    await page.goto(R + p, { waitUntil: "networkidle0" });
    const want = expectFor(new URL(R + p).pathname);
    let ok1 = await waitAny(page, [want.screen], 20000).then(() => true, () => false);
    if (want.screen === "examHome" && ok1) ok1 = await waitPack(page).then(() => true, () => false);
    const s1 = await shown(page);
    const u1 = new URL(page.url());
    const route = await page.evaluate(() => self.EXAM_ROUTE);
    await page.reload({ waitUntil: "networkidle0" });
    let ok2 = await waitAny(page, [want.screen], 20000).then(() => true, () => false);
    if (want.screen === "examHome" && ok2) ok2 = await waitPack(page).then(() => true, () => false);
    const u2 = new URL(page.url());
    const e = errs(log);
    check(ok1 && ok2 && e.length === 0 && (route.exam || null) === want.exam && u1.pathname === u2.pathname,
      `${p}: ${want.screen} (${want.exam || "picker"}) on load and reload at ${u1.pathname}${u1.search}${u1.hash}; no errors/404s`, { s1, route, u1: u1.href, u2: u2.href, e, warn: log.console.filter(c => c.startsWith("warning")) });
    if (want.exam && !/\./.test(p)) {
      const canon = "/" + want.exam + "/";
      if (!u1.pathname.startsWith(canon)) check(false, `${p}: address bar canonical (${canon}...)`, u1.pathname);
    }
    await ctx.close();
  }
  await browser.close();
};

// ── An existing SAT user at / ──
const SAT_SEED = Object.assign(JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "sat-profile-real.json"), "utf8")),
  { "sat-prep-settings": JSON.stringify({ theme: "dark", fontSize: "l" }) });
scen.satuser = async () => {
  const browser = await browserFor();
  const variants = {
    full: SAT_SEED,
    "only scores": { "sat-prep-scores": SAT_SEED["sat-prep-scores"] },
    "only mistakes": { "sat-prep-mistakes": SAT_SEED["sat-prep-mistakes"] },
    "only tests": { "sat-prep-tests": SAT_SEED["sat-prep-tests"] },
    "only onboarded profile": { "sat-prep-profile": JSON.stringify({ onboarded: true, grade: 8 }) },
    "settings only (not a SAT user)": { "sat-prep-settings": JSON.stringify({ theme: "dark" }) },
    "SAT data + corrupt enrol": Object.assign({ "xp.pf.enrol": "{nope" }, SAT_SEED),
    "SAT data + unknown activeExam": Object.assign({ "xp.pf.enrol": JSON.stringify({ activeExam: "cat", target: 1 }) }, SAT_SEED),
    "SAT data + activeExam gre": Object.assign({ "xp.pf.enrol": JSON.stringify({ activeExam: "gre" }) }, SAT_SEED),
  };
  for (const [name, seed] of Object.entries(variants)) {
    const { ctx, page, log } = await fresh(browser);
    await page.goto(R + "/privacy.html", { waitUntil: "load" }); // a page with an icon link (a script as a document makes Chrome ask for /favicon.ico)
    await page.evaluate((s) => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, seed);
    const before = await snap(page);
    await page.goto(R + "/", { waitUntil: "networkidle0" });
    const want = name.startsWith("settings") ? "examPicker" : name.endsWith("gre") ? "examHome" : (seed["sat-prep-profile"] && JSON.parse(seed["sat-prep-profile"]).onboarded) || seed["sat-prep-scores"] || seed["sat-prep-mistakes"] ? "landing" : "onboarding";
    const ok = await waitAny(page, [want], 20000).then(() => true, () => false);
    await sleep(2500); // migration timer and the like
    const after = await snap(page);
    const changed = Object.keys(before).filter(k => before[k] !== after[k]);
    const added = Object.keys(after).filter(k => !(k in before));
    const st = await page.evaluate(() => ({ route: self.EXAM_ROUTE, path: location.pathname, theme: document.documentElement.dataset.theme, font: document.documentElement.dataset.fontSize,
      lines: document.querySelectorAll("#progressChart path.line, #progressChart polyline, #progressChart .chart-line").length }));
    info(`${name}: ${await shown(page)} route ${JSON.stringify(st.route)}; added keys ${JSON.stringify(added)}`);
    check(ok && changed.length === 0 && !added.includes("xp.pf.enrol") && st.path === "/" && errs(log).length === 0,
      `SAT user (${name}) at /: ${want}; existing keys unchanged; no activeExam written; address stays /`, { shown: await shown(page), changed: changed.map(k => [k, before[k], after[k]]), added, st, e: errs(log) });
    if (name === "full") {
      check(st.theme === "dark" && st.font === "l", "SAT user: their theme and text size apply", st);
      await shot(page, "satuser-full-1280");
    }
    await ctx.close();
  }
  await browser.close();
};

// ── Picker, switcher, activeExam persistence ──
scen.picker = async () => {
  const browser = await browserFor();
  // Keyboard picking at the root.
  {
    const { ctx, page, log } = await fresh(browser);
    await page.goto(R + "/", { waitUntil: "networkidle0" });
    await waitAny(page, ["examPicker"]);
    const order = [];
    for (let i = 0; i < 12; i++) { await page.keyboard.press("Tab"); order.push(await page.evaluate(() => { const a = document.activeElement; return a.dataset.exam || a.id || a.className || a.tagName; })); }
    info("picker tab order: " + order.join(" > "));
    const firstOpt = order.indexOf("sat");
    check(firstOpt >= 0 && ALL.every(id => order.includes(id)), "picker: every exam option is reachable with Tab", order);
    const ring = await page.evaluate(() => { const b = document.querySelector('.exam-option[data-exam="gre"]'); b.focus(); const s = getComputedStyle(b); return { o: s.outlineStyle, w: s.outlineWidth, sh: s.boxShadow }; });
    check(ring.o !== "none" || ring.sh !== "none", "picker: a focused option shows a focus ring", ring);
    await page.keyboard.press("Enter");
    await waitAny(page, ["examHome"]); await waitPack(page);
    const f = await page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.tagName));
    info("focus after choosing GRE: " + f);
    check(f === "ehTitle", "picker: after choosing by keyboard, focus moves to the workspace heading", f);
    check(JSON.parse(await enrol(page)).activeExam === "gre", "picker: Enter on GRE stores activeExam gre");
    await page.reload({ waitUntil: "networkidle0" }); await waitAny(page, ["examHome"]);
    check((await page.evaluate(() => self.EXAM_ROUTE.exam)) === "gre", "picker: GRE persists across reload at /");
    // Choose another exam -> picker; keyboard Space on SAT
    await L.clickVisible(page, "[data-eh-pick], #ehPick"); await waitAny(page, ["examPicker"]);
    const pf = await page.evaluate(() => document.activeElement.id);
    check(pf === "pickerTitle", "Choose another exam: focus on the picker heading", pf);
    await page.focus('.exam-option[data-exam="sat"]'); await page.keyboard.press("Space");
    await waitAny(page, ["onboarding", "landing"]);
    check(JSON.parse(await enrol(page)).activeExam === "sat", "picker: Space on SAT stores activeExam sat");
    check(errs(log).length === 0, "picker keyboard: no errors", errs(log));
    await ctx.close();
  }
  // Double-click an option; quick switch of option.
  {
    const { ctx, page, log } = await fresh(browser);
    await page.goto(R + "/", { waitUntil: "networkidle0" }); await waitAny(page, ["examPicker"]);
    await page.click('.exam-option[data-exam="neet"]', { count: 2 });
    await waitAny(page, ["examHome"]); await waitPack(page); await sleep(500);
    const st = await page.evaluate(() => ({ ws: document.body.dataset.workspace, charts: document.querySelectorAll("#progressChart").length, subj: document.querySelectorAll(".eh-subj").length, scripts: document.querySelectorAll('script[src*="packs/neet"]').length }));
    check(st.ws === "neet" && st.charts === 1 && st.scripts === 1 && errs(log).length === 0, "double-click on a picker option: one workspace, one chart, the pack script loaded once", { st, e: errs(log) });
    await ctx.close();
  }
  // Switcher (flag on via hook): path follows, persists over reload; root stays root.
  {
    const { ctx, page, log } = await fresh(browser, { hook: { features: { examSwitcher: true } } });
    await page.goto(R + "/", { waitUntil: "networkidle0" }); await waitAny(page, ["examPicker"]);
    check(/Settings/.test(await page.$eval("#pickerSub", e => e.textContent)), "picker (switcher on) mentions Settings");
    await page.click('.exam-option[data-exam="upsc-pre"]'); await waitAny(page, ["examHome"]); await waitPack(page);
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]"); await page.waitForFunction(() => document.getElementById("settingsDialog").open);
    await page.select("#examSwitch", "mpsc-pre");
    const note = await page.$eval("#examSwitchNote", e => e.textContent);
    await page.click("#examSwitchGo"); await waitAny(page, ["examHome"]);
    await page.waitForFunction(() => document.body.dataset.workspace === "mpsc-pre"); await waitPack(page);
    const st = await page.evaluate(() => ({ path: location.pathname, title: document.getElementById("ehTitle").textContent, open: document.getElementById("settingsDialog").open }));
    check(st.path === "/" && /MPSC/.test(st.title) && !st.open, "switcher at /: UPSC -> MPSC, address stays /, Settings closed", { st, note });
    await page.reload({ waitUntil: "networkidle0" }); await waitAny(page, ["examHome"]); await waitPack(page);
    check((await page.evaluate(() => document.body.dataset.workspace)) === "mpsc-pre", "switcher: MPSC persists across reload");
    // Open SAT through switcher, play nothing, reload -> SAT
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]"); await page.waitForFunction(() => document.getElementById("settingsDialog").open);
    await page.select("#examSwitch", "sat"); await page.click("#examSwitchGo");
    await waitAny(page, ["onboarding"]);
    await page.reload({ waitUntil: "networkidle0" }); await waitAny(page, ["onboarding", "landing"]);
    check((await page.evaluate(() => self.EXAM_ROUTE)).exam === "sat", "switcher: SAT persists across reload");
    // Visiting /neet/ directly doesn't change the stored exam
    await page.goto(R + "/neet/", { waitUntil: "networkidle0" }); await waitAny(page, ["examHome"]);
    await page.goto(R + "/", { waitUntil: "networkidle0" }); await waitAny(page, ["onboarding", "landing"]);
    check(JSON.parse(await enrol(page)).activeExam === "sat", "deep link /neet/ then / : still SAT (visits don't write)");
    // Esc needs the SAT dashboard's Settings button: skip SAT's goal screen first.
    if (await page.evaluate(() => !document.getElementById("onboarding").hidden)) { await page.click("#onboardSkip"); await waitAny(page, ["landing"]); }
    // Esc/Cancel path: select another exam but close Settings without switching
    await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]"); await page.waitForFunction(() => document.getElementById("settingsDialog").open);
    await page.select("#examSwitch", "gre"); await page.keyboard.press("Escape"); await sleep(300);
    await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]"); await page.waitForFunction(() => document.getElementById("settingsDialog").open);
    const v = await page.evaluate(() => ({ val: document.getElementById("examSwitch").value, dis: document.getElementById("examSwitchGo").disabled }));
    check(v.val === "sat" && v.dis, "switcher: reopening Settings after Esc shows the current exam again, Switch disabled", v);
    check(errs(log).length === 0, "switcher: no errors", errs(log));
    await ctx.close();
  }
  // Switcher stays hidden without the flag, also on the picker's Settings.
  {
    const { ctx, page } = await fresh(browser);
    await page.goto(R + "/", { waitUntil: "networkidle0" }); await waitAny(page, ["examPicker"]);
    await L.clickVisible(page, "#examPicker [data-open-settings], #appNav [data-nav=settings]"); await page.waitForFunction(() => document.getElementById("settingsDialog").open);
    const s = await page.evaluate(() => ({ hidden: document.getElementById("settingsExam").hidden, goal: getComputedStyle(document.querySelector("#settingsForm .goal-form")).display }));
    check(s.hidden && s.goal === "none", "flag off: no switcher in Settings from the picker; SAT goal fields hidden there", s);
    await shot(page, "picker-settings-flagoff-1280", false);
    await ctx.close();
  }
  await browser.close();
};

// ── Service worker: install, offline reloads on exam paths, update banner ──
scen.sw = async () => {
  const RS = require("./route-server");
  const port = Number(process.env.SW_PORT || 5606);
  const src = process.env.SITE_DIR;
  if (!src) throw new Error("SITE_DIR needed");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "e18-sw-"));
  L.copyTree(src, dir, []);
  let srv = await RS.start({ port, dir });
  const B = "http://127.0.0.1:" + port;
  const stop = () => new Promise(r => { srv.server.closeAllConnections && srv.server.closeAllConnections(); srv.server.close(() => r()); });
  const browser = await browserFor();
  const { ctx, page, log } = await fresh(browser, { hook: { features: { examSwitcher: true } } });
  await page.goto(B + "/neet/", { waitUntil: "networkidle0" });
  await waitAny(page, ["examHome"]); await waitPack(page);
  await page.waitForFunction(() => navigator.serviceWorker.controller || false, { timeout: 20000 }).catch(() => {});
  let reg = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return r && { scope: r.scope, script: (r.active || r.installing || r.waiting).scriptURL, ctl: !!navigator.serviceWorker.controller }; });
  check(reg && reg.scope === B + "/" && reg.script.startsWith(B + "/sw.js"), "sw: registered at /sw.js with scope / from an exam path", reg);
  if (!reg.ctl) { await page.reload({ waitUntil: "networkidle0" }); await waitAny(page, ["examHome"]); await waitPack(page); }
  // Reload once controlled so the pack is fetched through the SW and cached.
  await page.reload({ waitUntil: "networkidle0" }); await waitAny(page, ["examHome"]); await waitPack(page);
  const cached = await page.evaluate(async () => { const out = []; for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) out.push(new URL(r.url).pathname); return out; });
  check(cached.includes("/packs/neet/pack.js") && cached.includes("/index.html") && cached.some(p => /katex\.min\.js/.test(p)), "sw: the shell, KaTeX and the opened pack (neet) are cached", cached.filter(p => /pack|katex|index/.test(p)));
  info("sw: katex fonts cached: " + cached.filter(p => /fonts/.test(p)).length);
  await stop();
  // Offline: the visited pack, a never-visited pack, SAT, an alias, the root
  const off = {};
  for (const p of ["/neet/", "/neet/deep/link", "/jee", "/jee-adv/", "/"]) {
    const l0 = log.errors.length;
    const ok = await page.goto(B + p, { waitUntil: "networkidle0", timeout: 20000 }).then(() => true, (e) => String(e.message).slice(0, 80));
    await sleep(1500);
    off[p] = await page.evaluate(() => ({ screens: [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id).join(), ws: document.body.dataset.workspace || null,
      path: location.pathname, pattern: document.getElementById("ehPatternBody") ? document.getElementById("ehPatternBody").innerText.slice(0, 90) : "",
      subj: document.querySelectorAll(".eh-subj").length })).catch(e => ({ err: String(e) }));
    off[p].nav = ok; off[p].pageErrors = log.errors.slice(l0);
    await shot(page, "offline-" + (p.replace(/\W+/g, "_") || "root"), false);
  }
  info("offline: " + JSON.stringify(off, null, 1));
  check(off["/neet/"].screens === "examHome" && off["/neet/"].subj > 0 && off["/neet/"].pageErrors.length === 0, "offline reload /neet/ (visited): workspace with pattern and syllabus", off["/neet/"]);
  check(off["/neet/deep/link"].screens === "examHome" && off["/neet/deep/link"].subj > 0, "offline deep link /neet/deep/link: workspace", off["/neet/deep/link"]);
  // Offline, /jee (an alias: a server redirect) can't be followed; the page shows the browser's offline page or the cached app.
  info("offline /jee: " + JSON.stringify(off["/jee"]));
  check(off["/jee-adv/"].screens === "examHome" && /couldn't load/i.test(off["/jee-adv/"].pattern), "offline /jee-adv/ (never opened): workspace says its details couldn't load, with retry", off["/jee-adv/"]);
  check(off["/"].nav === true && off["/"].screens !== "", "offline /: opens", off["/"]);
  // Back online, retry on /jee-adv/ works
  srv = await RS.start({ port, dir });
  await page.goto(B + "/jee-adv/", { waitUntil: "networkidle0" }); await waitAny(page, ["examHome"]);
  const neetOk = await waitPack(page).then(() => true, () => false);
  check(neetOk, "back online: /jee-adv/ loads its details");
  // Update banner on a workspace: change sw.js on the server
  const swf = path.join(dir, "sw.js");
  fs.writeFileSync(swf, fs.readFileSync(swf, "utf8").replace(/const SHELL_VERSION = "([^"]*)";/, (m, v) => `const SHELL_VERSION = "${v}x";`));
  await page.goto(B + "/neet/", { waitUntil: "networkidle0" }); await waitAny(page, ["examHome"]); await waitPack(page);
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
  const banner = await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 20000 }).then(() => true, () => false);
  await shot(page, "sw-update-banner-neet", false);
  check(banner, "update banner shows on an exam workspace (/neet/) after a new sw.js");
  if (banner) {
    const n0 = (await page.evaluate(() => performance.getEntriesByType("navigation")[0].startTime));
    await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 20000 }).catch(() => null), page.click("#updateReload")]);
    await waitAny(page, ["examHome"]);
    const after = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const n = (await caches.keys()); return { path: location.pathname, caches: n, banner: !document.getElementById("updateBanner").hidden }; });
    check(after.path === "/neet/" && !after.banner && after.caches.some(c => /x$/.test(c)), "Reload on the banner: new version active, still /neet/, banner gone", after);
  }
  // Update banner on the picker
  fs.writeFileSync(swf, fs.readFileSync(swf, "utf8").replace(/const SHELL_VERSION = "([^"]*)";/, (m, v) => `const SHELL_VERSION = "${v}y";`));
  const p2 = await fresh(browser);
  await p2.page.goto(B + "/", { waitUntil: "networkidle0" });
  await p2.page.waitForFunction(() => navigator.serviceWorker.controller || false, { timeout: 20000 }).catch(() => {});
  await waitAny(p2.page, ["examPicker"]);
  fs.writeFileSync(swf, fs.readFileSync(swf, "utf8").replace(/const SHELL_VERSION = "([^"]*)";/, (m, v) => `const SHELL_VERSION = "${v}z";`));
  await p2.page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
  const b2 = await p2.page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 20000 }).then(() => true, () => false);
  await shot(p2.page, "sw-update-banner-picker", false);
  check(b2, "update banner shows on the exam picker");
  check(log.failed.filter(f => !/ERR_CONNECTION_REFUSED|ERR_INTERNET|ERR_FAILED/.test(f)).length === 0, "sw: no unexpected failed requests", log.failed);
  await stop();
  await browser.close();
};

// ── KaTeX only on non-SAT workspaces ──
scen.katex = async () => {
  const browser = await browserFor();
  const { ctx, page, log } = await fresh(browser);
  const mathReq = () => log.requests.filter(u => /math-render|katex/i.test(u));
  await page.goto(R + "/", { waitUntil: "networkidle0" }); await waitAny(page, ["examPicker"]);
  check(mathReq().length === 0, "KaTeX: the picker loads none", mathReq());
  await page.click('.exam-option[data-exam="sat"]'); await waitAny(page, ["onboarding"]);
  await page.click("#onboardSkip"); await waitAny(page, ["landing"]);
  await page.click(".section-card[data-section=math]"); await waitAny(page, ["quiz"]);
  for (let i = 0; i < 3; i++) { await L.answer(page, i % 2 === 0); await sleep(200); await L.next(page); await sleep(200); }
  check(mathReq().length === 0 && (await page.evaluate(() => !self.katex && !self.MATH_RENDER)), "KaTeX: SAT dashboard and a Math set load none", mathReq());
  for (const id of NEW) {
    const n0 = log.requests.length;
    await openExam(page, id);
    await page.waitForFunction(() => self.katex && self.MATH_RENDER, { timeout: 15000 }).catch(() => {});
    const got = log.requests.slice(n0).filter(u => /math-render|katex/i.test(u)).map(u => new URL(u).pathname);
    check(got.length >= 4 && (await page.evaluate(() => !!self.katex)), `KaTeX: ${id} loads math-render, katex css/js and mhchem`, got);
  }
  check(errs(log).length === 0, "KaTeX: no errors or CSP violations", errs(log));
  await ctx.close(); await browser.close();
};

// ── Collapsed workspace heights ──
scen.heights = async () => {
  const browser = await browserFor();
  const rows = [];
  for (const theme of ["light", "dark"]) for (const id of NEW) {
    const { ctx, page } = await fresh(browser, { theme });
    for (const [w, h] of [[390, 844], [1280, 800], [360, 640], [1920, 1080]]) {
      await page.setViewport({ width: w, height: h });
      if (w === 390) await openExam(page, id);
      await sleep(250);
      const r = await page.evaluate((h) => {
        const eh = document.querySelector("#examHome .eh").getBoundingClientRect().bottom + scrollY;
        const notice = document.getElementById("ehNotice").getBoundingClientRect().top + scrollY;
        const syl = document.getElementById("ehSyllabus").getBoundingClientRect().bottom + scrollY;
        return { syl: +(syl / h).toFixed(2), content: +(eh / h).toFixed(2), page: +(document.documentElement.scrollHeight / h).toFixed(2) };
      }, h);
      rows.push({ theme, id, w, ...r });
      if (theme === "light" && (w === 390 || w === 1280)) await shot(page, `heights-${id}-${w}`);
    }
    await ctx.close();
  }
  for (const r of rows) info(`${r.theme} ${r.id} @${r.w}: syllabus end ${r.syl}, content ${r.content}, page ${r.page} screens`);
  const over390 = rows.filter(r => r.w === 390 && r.content > 1.5), over1280 = rows.filter(r => r.w === 1280 && r.content > 1.0);
  check(over390.length === 0, "heights: collapsed content <= 1.5 screens at 390x844", over390);
  check(over1280.length === 0, "heights: collapsed content <= 1 screen at 1280x800", over1280);
  await browser.close();
};

// ── details/summary keyboard access ──
scen.keys = async () => {
  const browser = await browserFor();
  for (const id of ["jee-adv", "upsc-pre"]) {
    const { ctx, page, log } = await fresh(browser);
    await openExam(page, id);
    await page.focus("#ehTitle");
    const seen = [];
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab");
      const a = await page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { tag: e.tagName, text: e.textContent.trim().slice(0, 40), outline: s.outlineStyle + " " + s.outlineWidth, shadow: s.boxShadow, inEh: !!e.closest("#examHome") }; });
      seen.push(a);
      if (!a.inEh) break;
    }
    const sums = seen.filter(s => s.tag === "SUMMARY");
    const total = await page.evaluate(() => document.querySelectorAll("#examHome summary").length);
    info(`${id} tab stops: ` + seen.map(s => s.tag + (s.tag === "SUMMARY" ? "(" + s.text.slice(0, 20) + ")" : "")).join(" > "));
    check(sums.length === total && total > 0, `${id}: every summary (${total}) is a Tab stop`, { sums: sums.length, total });
    check(sums.every(s => !/^none/.test(s.outline) || s.shadow !== "none"), `${id}: focused summaries show a focus ring`, sums.map(s => s.outline + " | " + s.shadow));
    // Enter opens, Space closes, for the pattern and the first subject
    for (const sel of [".eh-more > summary", ".eh-subj > summary"]) {
      await page.focus(sel);
      await page.keyboard.press("Enter"); await sleep(150);
      const o1 = await page.$eval(sel, e => e.parentElement.open);
      await page.keyboard.press("Space"); await sleep(150);
      const o2 = await page.$eval(sel, e => e.parentElement.open);
      const role = await page.evaluate((sel) => { const e = document.querySelector(sel); return { y: window.scrollY }; }, sel);
      check(o1 === true && o2 === false, `${id}: ${sel} opens with Enter and closes with Space`, { o1, o2, role });
    }
    // Name exposed to AT
    const ax = await page.accessibility.snapshot({ root: await page.$(".eh-more > summary") }).catch(() => null);
    info(`${id} pattern summary a11y: ` + JSON.stringify(ax && { role: ax.role, name: ax.name, expanded: ax.expanded }));
    await page.focus(".eh-more > summary"); await page.keyboard.press("Enter"); await sleep(150);
    await shot(page, `keys-${id}-pattern-open-focus`, false);
    check(errs(log).length === 0, `${id}: no errors`, errs(log));
    await ctx.close();
  }
  await browser.close();
};

// ── Light/dark at 360/390/768/1280/1920: overflow and clipped text ──
scen.layout = async () => {
  const browser = await browserFor();
  const widths = [[360, 640], [390, 844], [768, 1024], [1280, 800], [1920, 1080]];
  const bad = [];
  const measure = (page, what, w, theme) => page.evaluate(() => {
    const doc = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const scope = document.querySelector("main .screen:not([hidden])") || document.body;
    const clipped = [];
    for (const e of scope.querySelectorAll("h1,h2,h3,h4,p,span,dt,dd,summary,button,a,li,th,td,caption,label")) {
      if (!e.getClientRects().length) continue;
      if (e.closest(".eh-table-wrap")) continue;
      const s = getComputedStyle(e);
      if (s.overflow === "visible" && s.overflowX === "visible" && s.textOverflow !== "ellipsis") {
        const r = e.getBoundingClientRect();
        if (r.right > document.documentElement.clientWidth + 1) clipped.push("offscreen:" + e.tagName + "." + e.className + ":" + e.textContent.trim().slice(0, 30));
        continue;
      }
      if (e.scrollWidth > e.clientWidth + 1 || (s.overflowY !== "visible" && e.scrollHeight > e.clientHeight + 2 && s.overflowY !== "auto" && s.overflowY !== "scroll"))
        clipped.push(e.tagName + "." + e.className + ":" + e.textContent.trim().slice(0, 30) + ` ${e.scrollWidth}/${e.clientWidth}`);
    }
    // Overlap among picker options and tiles
    const boxes = [...scope.querySelectorAll(".exam-option, .eh-tile, .eh-subj > summary")].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect());
    let overlaps = 0;
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) overlaps++;
    }
    const tw = [...document.querySelectorAll(".eh-table-wrap")].filter(e => e.getClientRects().length).map(e => ({ sw: e.scrollWidth, cw: e.clientWidth }));
    return { doc, clipped: clipped.slice(0, 6), overlaps, tw };
  }).then(r => { if (r.doc > 0 || r.clipped.length || r.overlaps) bad.push({ what, w, theme, ...r }); return r; });
  for (const theme of ["light", "dark"]) for (const [w, h] of widths) {
    const { ctx, page, log } = await fresh(browser, { theme, viewport: { width: w, height: h }, hook: { features: { examSwitcher: true } } });
    await page.goto(R + "/", { waitUntil: "networkidle0" }); await waitAny(page, ["examPicker"]); await sleep(200);
    await measure(page, "picker", w, theme);
    await shot(page, `layout-picker-${w}-${theme}`);
    await L.clickVisible(page, "#examPicker [data-open-settings], #appNav [data-nav=settings]"); await page.waitForFunction(() => document.getElementById("settingsDialog").open); await sleep(200);
    const sd = await page.evaluate(() => { const d = document.getElementById("settingsDialog"); const s = document.getElementById("settingsExam"); const r = s.getBoundingClientRect(); return { sw: d.scrollWidth, cw: d.clientWidth, right: r.right, vw: innerWidth }; });
    if (sd.sw > sd.cw + 1 || sd.right > sd.vw) bad.push({ what: "settings (switcher)", w, theme, ...sd });
    await page.evaluate(() => document.getElementById("settingsExam").scrollIntoView());
    await shot(page, `layout-settings-switcher-${w}-${theme}`, false);
    await page.keyboard.press("Escape"); await sleep(200);
    for (const id of ["jee-adv", "upsc-pre", "neet"]) {
      await openExam(page, id); await sleep(200);
      await measure(page, id + " collapsed", w, theme);
      if (id === "jee-adv") await shot(page, `layout-${id}-${w}-${theme}-collapsed`);
      await page.evaluate(() => { for (const d of document.querySelectorAll("#examHome details")) d.open = true; }); await sleep(200);
      const r = await measure(page, id + " expanded", w, theme);
      if (id !== "neet") await shot(page, `layout-${id}-${w}-${theme}-expanded`);
      if (r.tw.some(t => t.sw > t.cw)) info(`${theme} ${w} ${id}: table scrolls inside its wrapper ${JSON.stringify(r.tw)}`);
    }
    // Contrast spot check of the coming-soon badge and the source line
    const c = await page.evaluate(() => {
      const lum = (rgb) => { const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const bgOf = (e) => { while (e) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; e = e.parentElement; } return "rgb(255,255,255)"; };
      const out = {};
      for (const sel of [".eh-soon", ".eh-source", ".eh-subj-top", ".eh-subj-count", ".eh-tile dt", ".eh-notice", ".eh-note"]) {
        const e = document.querySelector(sel); if (!e || !e.getClientRects().length) continue;
        const a = lum(getComputedStyle(e).color), b = lum(bgOf(e));
        out[sel] = +((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2);
      }
      return out;
    });
    const low = Object.entries(c).filter(([k, v]) => v < 4.5);
    if (low.length) bad.push({ what: "contrast", w, theme, low });
    if (w === 1280) info(`${theme} contrast: ${JSON.stringify(c)}`);
    if (errs(log).length) bad.push({ what: "errors", w, theme, e: errs(log) });
    await ctx.close();
  }
  check(bad.length === 0, "layout: no overflow, clipped text, overlaps, low contrast or errors at 360/390/768/1280/1920, light and dark", bad);
  await browser.close();
};

// ── Demo mode: picker first, then the tour ──
scen.demo = async () => {
  const demo = new URL(process.env.DEMO_URL || "http://127.0.0.1:5605/");
  const host = "demo.examstdy.test";
  const url = `http://${host}:${demo.port}`;
  const pptr = L.requireTool("puppeteer-core");
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const browser = await pptr.launch({ executablePath: L.CHROME, headless: true, userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), "e18x-demo-")),
      args: ["--no-first-run", `--host-resolver-rules=MAP ${host} 127.0.0.1`, `--unsafely-treat-insecure-origin-as-secure=${url}`],
      defaultViewport: { width: w, height: h } });
    await L.guardDownloads(browser); // downloads into a temp folder, never ~/Downloads
    const page = await browser.newPage();
    await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { tour: true }; });
    const log = L.instrument(page);
    await page.goto(url + "/", { waitUntil: "networkidle0" });
    await waitAny(page, ["examPicker", "landing", "onboarding"]); await sleep(800);
    const s0 = await page.evaluate(() => ({ demo: SATPREP_BACKEND.isDemo(), screens: [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id).join(), tour: !!(document.querySelector("dialog.tour") || {}).open,
      sub: document.getElementById("pickerSub").textContent, banner: (document.getElementById("demoBanner") || {}).textContent }));
    info(`demo ${w}: ` + JSON.stringify(s0));
    check(s0.demo && s0.screens === "examPicker" && !s0.tour, `demo ${w}: the picker shows first, no tour over it`, s0);
    check(/Settings/.test(s0.sub), `demo ${w}: picker says you can switch later in Settings (switcher on in demo)`, s0.sub);
    await shot(page, `demo-${w}-picker`, false);
    // Choose GRE first: workspace, sample chart?
    await page.click('.exam-option[data-exam="gre"]'); await waitAny(page, ["examHome"]); await waitPack(page); await sleep(500);
    const g = await page.evaluate(() => ({ tour: !!(document.querySelector("dialog.tour") || {}).open, lines: document.querySelectorAll("#progressChart path, #progressChart polyline").length, sample: /sample/i.test(document.getElementById("ehChartSlot").innerText), empty: !document.getElementById("chartEmpty").hidden }));
    info(`demo ${w} gre: ` + JSON.stringify(g));
    check(!g.tour, `demo ${w}: no SAT tour on the GRE workspace`, g);
    check(!g.sample && g.empty, `demo ${w}: no sample chart on GRE, which has no practice yet (F6)`, g);
    await shot(page, `demo-${w}-gre`, false);
    // Switch to SAT via Settings: dashboard + tour step 1
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]"); await page.waitForFunction(() => document.getElementById("settingsDialog").open);
    const sw = await page.evaluate(() => !document.getElementById("settingsExam").hidden);
    check(sw, `demo ${w}: switcher shown in Settings`);
    await page.select("#examSwitch", "sat"); await page.click("#examSwitchGo");
    await waitAny(page, ["landing"]); await sleep(1200);
    const t = await page.evaluate(() => { const d = document.querySelector("dialog.tour"); return { open: !!(d && d.open), count: d && d.querySelector(".tour-count").textContent, chartParent: document.getElementById("progressChart").parentElement.className, lines: document.querySelectorAll("#progressChart path, #progressChart polyline").length, sw: document.documentElement.scrollWidth - innerWidth }; });
    check(t.open && t.count === "Step 1 of 5" && t.chartParent === "dash-main" && t.sw <= 0, `demo ${w}: switching to SAT shows the dashboard and the tour at step 1`, t);
    await shot(page, `demo-${w}-sat-tour1`, false);
    if (t.open) {
      await page.click("dialog.tour .tour-next"); await sleep(600);
      const s2 = await page.evaluate(() => { const sp = document.querySelector("dialog.tour .tour-spot"); const c = document.getElementById("progressChart").getBoundingClientRect(); const r = sp && !sp.hidden && sp.getBoundingClientRect(); return { count: document.querySelector("dialog.tour .tour-count").textContent, spot: r && { t: r.top, b: r.bottom }, chart: { t: c.top, b: c.bottom } }; });
      check(s2.spot && Math.abs(s2.spot.t - s2.chart.t) < 30, `demo ${w}: tour step 2 highlights the moved-back chart`, s2);
      await shot(page, `demo-${w}-sat-tour2`, false);
      await page.keyboard.press("Escape"); await sleep(300);
    }
    await page.reload({ waitUntil: "networkidle0" }); await waitAny(page, ["landing", "examPicker"]); await sleep(1000);
    const r2 = await page.evaluate(() => ({ screens: [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id).join(), tour: !!(document.querySelector("dialog.tour") || {}).open }));
    check(r2.screens === "landing" && !r2.tour, `demo ${w}: reload at / opens SAT (stored), no tour again`, r2);
    // A second fresh demo visitor at a coming-soon path: its workspace, no SAT tour.
    const p2 = await (await browser.createBrowserContext()).newPage();
    await p2.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { tour: true }; });
    const log2 = L.instrument(p2);
    await p2.goto(url + "/neet/", { waitUntil: "networkidle0" }); await waitAny(p2, ["examHome"]); await sleep(1200);
    const d2 = await p2.evaluate(() => ({ screens: [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id).join(), tour: !!(document.querySelector("dialog.tour") || {}).open,
      sample: /Sample data/.test(document.getElementById("progressSvg").innerHTML) }));
    check(d2.screens === "examHome" && !d2.tour && !d2.sample, `demo ${w}: a fresh visitor at /neet/ gets its workspace, no SAT tour, no sample chart (F6)`, d2);
    // Fresh demo visitor picks SAT on the picker
    const p3 = await (await browser.createBrowserContext()).newPage();
    await p3.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { tour: true }; });
    const log3 = L.instrument(p3);
    await p3.goto(url + "/", { waitUntil: "networkidle0" }); await waitAny(p3, ["examPicker"]);
    await p3.click('.exam-option[data-exam="sat"]'); await waitAny(p3, ["landing", "onboarding"]); await sleep(1200);
    const d3 = await p3.evaluate(() => ({ screens: [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id).join(), tour: !!(document.querySelector("dialog.tour") || {}).open, focus: document.activeElement && document.activeElement.className }));
    check(d3.screens === "landing" && d3.tour, `demo ${w}: picking SAT on the picker opens the dashboard and the tour`, d3);
    const all = errs(log).concat(errs(log2), errs(log3));
    check(all.length === 0, `demo ${w}: no errors or failed requests`, all);
    await browser.close();
  }
};

// ── Edge cases ──
scen.edge = async () => {
  const browser = await browserFor();
  // Corrupted values
  for (const [name, seed] of Object.entries({
    "corrupt enrol": { "xp.pf.enrol": "{{{" },
    "enrol array": { "xp.pf.enrol": "[\"gre\"]" },
    "enrol activeExam number": { "xp.pf.enrol": JSON.stringify({ activeExam: 7 }) },
    "enrol activeExam xp-ish": { "xp.pf.enrol": JSON.stringify({ activeExam: "pf" }) },
    "corrupt profile + scores": { "sat-prep-profile": "not json", "sat-prep-scores": "also not" },
  })) {
    const { ctx, page, log } = await fresh(browser);
    await page.goto(R + "/privacy.html", { waitUntil: "load" }); // a page with an icon link (a script as a document makes Chrome ask for /favicon.ico)
    await page.evaluate((s) => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, seed);
    await page.goto(R + "/", { waitUntil: "networkidle0" });
    const ok = await waitAny(page, ["examPicker", "landing", "onboarding"], 15000).then(() => true, () => false);
    const s = await shown(page);
    check(ok && log.errors.length === 0, `${name}: page loads (${s}), no page errors`, { s, e: log.errors });
    if (name.startsWith("corrupt enrol")) {
      await page.click('.exam-option[data-exam="gre"]').catch(() => {});
      await waitAny(page, ["examHome"]).catch(() => {});
      check(JSON.parse(await enrol(page)).activeExam === "gre", "corrupt enrol: choosing an exam replaces it with a valid object");
    }
    await ctx.close();
  }
  // Mid-set Back/Forward between exam paths
  {
    const { ctx, page, log } = await fresh(browser, { hook: { features: { examSwitcher: true } } });
    page._dialogAction = "accept";
    await page.goto(R + "/neet/", { waitUntil: "networkidle0" }); await waitAny(page, ["examHome"]); await waitPack(page);
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]"); await page.waitForFunction(() => document.getElementById("settingsDialog").open);
    await page.select("#examSwitch", "sat"); await page.click("#examSwitchGo");
    await waitAny(page, ["onboarding"]); await page.click("#onboardSkip"); await waitAny(page, ["landing"]);
    await page.click(".section-card[data-section=math]"); await waitAny(page, ["quiz"]);
    await L.answer(page, true); await sleep(300);
    log.lastDialog = null;
    await page.goBack(); await sleep(1200);
    const b = await page.evaluate(() => ({ path: location.pathname, screens: [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id).join(), timerRunning: typeof questionTimer !== "undefined" ? !!questionTimer : null, cls: document.body.className }));
    info("mid-set Back: " + JSON.stringify(b) + " dialog=" + log.lastDialog);
    await shot(page, "edge-midset-back", false);
    await page.goForward(); await sleep(1200);
    const f = await page.evaluate(() => ({ path: location.pathname, screens: [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id).join(), q: typeof currentIndex !== "undefined" ? currentIndex : null }));
    info("mid-set Forward: " + JSON.stringify(f));
    await shot(page, "edge-midset-forward", false);
    check(b.screens === "examHome" ? !!log.lastDialog || b.cls.indexOf("in-quiz") < 0 : true, "mid-set Back to /neet/: either asks to confirm or leaves the quiz cleanly", { b, dialog: log.lastDialog });
    check(f.path === "/" && /landing|quiz/.test(f.screens), "mid-set Forward to / (SAT): SAT again", f);
    // Is the (abandoned) set still resumable / not counted?
    const hist = await page.evaluate(() => localStorage.getItem("sat-prep-history"));
    info("history after abandon via Back: " + String(hist).slice(0, 120));
    check(log.errors.length === 0, "mid-set Back/Forward: no page errors", log.errors);
    await ctx.close();
  }
  // Settings switcher during a SAT set: is it reachable?
  {
    const { ctx, page, log } = await fresh(browser, { hook: { features: { examSwitcher: true } } });
    await openExam(page, "sat");
    if (await page.evaluate(() => !document.getElementById("onboarding").hidden)) await page.click("#onboardSkip");
    await waitAny(page, ["landing"]);
    await page.click(".section-card[data-section=rw]"); await waitAny(page, ["quiz"]);
    const vis = await page.evaluate(() => { const b = document.getElementById("settingsBtn"); return !!b && !b.closest("[hidden]") && b.getClientRects().length > 0; });
    info("settings button visible during a set: " + vis);
    await ctx.close();
  }
  // Long history: back/forward across picker -> exam at root doesn't change screen (no pushState at root)
  {
    const { ctx, page, log } = await fresh(browser);
    await page.goto(R + "/neet/", { waitUntil: "networkidle0" }); await waitAny(page, ["examHome"]); await waitPack(page);
    await L.clickVisible(page, "[data-eh-pick], #ehPick"); await waitAny(page, ["examPicker"]);
    const p1 = await page.evaluate(() => location.pathname);
    await page.click('.exam-option[data-exam="jee-adv"]'); await waitAny(page, ["examHome"]); await waitPack(page);
    const p2 = await page.evaluate(() => ({ path: location.pathname, ws: document.body.dataset.workspace }));
    await page.goBack(); await sleep(1000);
    const p3 = await page.evaluate(() => ({ path: location.pathname, ws: document.body.dataset.workspace, screens: [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id).join() }));
    info(`picker from /neet/: path at picker ${p1}; after choosing ${JSON.stringify(p2)}; Back ${JSON.stringify(p3)}`);
    check(p2.path === "/jee-adv/" && p3.path === "/neet/" && p3.ws === "neet", "on an exam path, picker -> JEE Adv -> Back: NEET again", { p1, p2, p3 });
    check(log.errors.length === 0, "picker history: no page errors", log.errors);
    await ctx.close();
  }
  // Rapid route hopping in one tab
  {
    const { ctx, page, log } = await fresh(browser);
    for (const id of PATHED.concat(PATHED)) { page.goto(R + "/" + id + "/").catch(() => {}); await sleep(120); }
    await page.goto(R + "/neet/", { waitUntil: "networkidle0" }); await waitAny(page, ["examHome"]); await waitPack(page);
    const t = await page.evaluate(() => document.getElementById("ehTitle").textContent);
    check(/NEET/.test(t) && log.errors.length === 0, "rapid navigation between exam paths ends on the right workspace, no page errors", { t, e: log.errors });
    await ctx.close();
  }
  await browser.close();
};

(async () => {
  const want = process.argv.slice(2);
  const names = want.length ? want : Object.keys(scen);
  for (const n of names) {
    console.log("== " + n);
    try { await scen[n](); } catch (e) { check(false, n + " crashed", String(e && e.stack || e).slice(0, 600)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
