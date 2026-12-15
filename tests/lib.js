// Shared helpers for SATPrep browser tests (puppeteer-core + system Chrome).
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, execFileSync } = require("child_process");
const { pathToFileURL } = require("url");

// ── Platform (the suites were written on macOS and also run on Windows) ──
// Everything that differs between the two is resolved here, so a suite never
// names a shell utility, a /tmp path or an install location itself.
const IS_WIN = process.platform === "win32";
const ROOT = path.resolve(__dirname, "..");

// ── Temp folders (disk hygiene, 2026-11-29: suites had left about 121 GB of
// satprep-* folders in the temp directory) ──
// Every satprep-* or examstdy-* folder this process makes in os.tmpdir() with
// fs.mkdtempSync (lib.js, route-server.js and the suites alike: they share the
// fs module) is removed when the process ends: a normal exit, an uncaught
// error, or SIGINT / SIGTERM / SIGHUP (run-suites' timeout kill is a SIGTERM).
// Browsers this process launched are killed first, so their profiles can go.
// SIGKILL can't be caught: the start-up sweep below catches what it leaves.
// run-suites' log folders (satprep-runs-*) are kept: reports cite them.
const TMP_DIR = path.resolve(os.tmpdir());
const TMP_RE = /^(satprep|examstdy)-/;
const TMP_KEEP = /^satprep-runs-/;
const TMP_SWEEP_MS = 6 * 3600 * 1000;
const madeTmp = new Set();
const launched = new Set();
const ourTmp = (p) => { const abs = path.resolve(String(p)); return path.dirname(abs) === TMP_DIR && TMP_RE.test(path.basename(abs)) && !TMP_KEEP.test(path.basename(abs)); };
if (!fs.mkdtempSync.__satprep) {
  const realMkdtemp = fs.mkdtempSync;
  fs.mkdtempSync = function (prefix, ...rest) {
    const d = realMkdtemp.call(fs, prefix, ...rest);
    if (ourTmp(d)) madeTmp.add(path.resolve(d));
    return d;
  };
  fs.mkdtempSync.__satprep = true;
}
function removeTmp(d) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }); } catch (_) {} }
// Kills this process's browsers and removes its temp folders (idempotent).
function cleanupTmp() {
  for (const b of launched) { try { const pr = b.process && b.process(); if (pr && !pr.killed) pr.kill("SIGKILL"); } catch (_) {} }
  launched.clear();
  for (const d of madeTmp) removeTmp(d);
  madeTmp.clear();
}
// Deletes satprep-* / examstdy-* temp folders older than maxAge (6 hours):
// anything a killed run left behind. Returns the paths removed.
function sweepTmp({ now = Date.now(), maxAge = TMP_SWEEP_MS } = {}) {
  const out = [];
  let names = [];
  try { names = fs.readdirSync(TMP_DIR); } catch (_) { return out; }
  for (const n of names) {
    if (!TMP_RE.test(n) || TMP_KEEP.test(n)) continue;
    const p = path.join(TMP_DIR, n);
    let st;
    try { st = fs.lstatSync(p); } catch (_) { continue; }
    if (!st.isDirectory() || now - st.mtimeMs <= maxAge) continue;
    removeTmp(p);
    out.push(p);
  }
  return out;
}
if (!process.__satprepTmpHooks) {
  process.__satprepTmpHooks = true;
  process.on("exit", cleanupTmp);
  for (const [sig, code] of [["SIGINT", 130], ["SIGTERM", 143], ["SIGHUP", 129]]) {
    process.on(sig, () => { cleanupTmp(); process.exit(code); });
  }
  if (process.env.SATPREP_NO_SWEEP !== "1") sweepTmp();
}
// Test tooling (puppeteer-core, Playwright and its browsers) that isn't in
// tests/node_modules: SATPREP_TOOLS, default ~/satprep-ops/tools (the ops PC).
const TOOLS = process.env.SATPREP_TOOLS || path.join(os.homedir(), "satprep-ops", "tools");
function requireTool(name) {
  try { return require(name); } catch (e) { if (e.code !== "MODULE_NOT_FOUND") throw e; }
  return require(require.resolve(name, { paths: [TOOLS] }));
}
let puppeteer = null;
const pptr = () => puppeteer || (puppeteer = requireTool("puppeteer-core"));
// Playwright: PLAYWRIGHT (path to the package) first, then tests/ or TOOLS.
// Its browsers come from TOOLS/pw-browsers when PLAYWRIGHT_BROWSERS_PATH isn't set.
function playwright() {
  const browsers = path.join(TOOLS, "pw-browsers");
  if (!process.env.PLAYWRIGHT_BROWSERS_PATH && fs.existsSync(browsers)) process.env.PLAYWRIGHT_BROWSERS_PATH = browsers;
  return process.env.PLAYWRIGHT ? require(process.env.PLAYWRIGHT) : requireTool("playwright");
}
// PGlite for the SQL suites: PGLITE_DIR, then tests/node_modules, then TOOLS.
function pgliteDir() {
  if (process.env.PGLITE_DIR) return process.env.PGLITE_DIR;
  const c = [path.join(__dirname, "node_modules", "@electric-sql", "pglite"), path.join(TOOLS, "node_modules", "@electric-sql", "pglite")];
  return c.find(p => fs.existsSync(p)) || c[0];
}
// import() takes a URL, not a Windows path ("C:\..." reads as scheme "c:").
const fileUrl = (p) => pathToFileURL(p).href;

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const c = [];
  if (IS_WIN) {
    for (const base of [process.env.PROGRAMFILES || "C:\\Program Files", process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA])
      if (base) c.push(path.join(base, "Google", "Chrome", "Application", "chrome.exe"));
  }
  c.push("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
  return c.find(p => fs.existsSync(p)) || c[c.length - 1];
}
const CHROME = findChrome();

const PYTHON = process.env.PYTHON || (IS_WIN ? "python" : "python3");
// Static servers a suite starts itself (python -m http.server on its own port).
// Only these PIDs are ever stopped, and any still running when the suite exits
// (also on a crash) are stopped then.
const servers = new Set();
// No python on PATH (the ops PC; Windows' "python" is often only the Store stub, which exits
// non-zero): a node child process serves the folder the same way, so the suites that start
// their own server no longer need python.
let pythonOk = null;
const havePython = () => pythonOk === null ? (pythonOk = (() => { try { return require("child_process").spawnSync(PYTHON, ["--version"], { stdio: "ignore", windowsHide: true }).status === 0; } catch (_) { return false; } })()) : pythonOk;
const NODE_STATIC = `
const http = require("http"), fs = require("fs"), path = require("path");
const T = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".ico": "image/x-icon", ".txt": "text/plain", ".woff2": "font/woff2" };
const root = process.cwd();
http.createServer((req, res) => {
  let p; try { p = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch (_) { res.writeHead(400); return res.end(); }
  let f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  try { if (fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); } catch (_) {}
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("not found"); }
    // Like python's http.server: a Last-Modified, no cache directives.
    res.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream", "Last-Modified": fs.statSync(f).mtime.toUTCString() });
    res.end(d);
  });
}).listen(Number(process.argv[1]), "127.0.0.1");
`;
function serveStatic(dir, port) {
  const p = havePython()
    ? spawn(PYTHON, ["-m", "http.server", String(port), "--bind", "127.0.0.1"], { cwd: dir, stdio: "ignore", windowsHide: true })
    : spawn(process.execPath, ["-e", NODE_STATIC, String(port)], { cwd: dir, stdio: "ignore", windowsHide: true });
  servers.add(p);
  p.on("exit", () => servers.delete(p));
  return p;
}
// Port 5500 (scholar-r14; a false finding in r10): the ops PC's shells set BASE_URL to
// http://127.0.0.1:5500/ for every suite, and BASE below falls back to it when unset, but what
// listens there is an old checkout, so a suite read that tree's pages as this one's. Pages from
// launch() (page.goto) and waitServer() refuse a loopback :5500 address unless ALLOW_5500=1
// says 5500 really serves this tree. Checked where an address is used, not when lib.js loads:
// the self-serving suites load lib.js with BASE_URL still at :5500 and never use it.
function guard5500(url) {
  if (process.env.ALLOW_5500 === "1") return;
  let u;
  try { u = new URL(String(url)); } catch (_) { return; }
  if (u.port !== "5500" || !/^(127\.0\.0\.1|localhost|\[::1\])$/.test(u.hostname)) return;
  const msg = "tests/lib.js: refusing " + u.href + ": port 5500 serves an old checkout on the ops PC (BASE_URL " +
    (process.env.BASE_URL ? "is " + process.env.BASE_URL : "is unset, and lib.js defaults to 5500") + "). Serve this tree " +
    "(tests/route-server.js, or a suite that serves itself) and point BASE_URL at it, or set ALLOW_5500=1 if 5500 really serves this tree.";
  // Printed too: some suites swallow a failed goto, and would go on with a blank page.
  console.error(msg);
  throw new Error(msg);
}
// Resolves once url answers (any status), or after ms.
async function waitServer(url, ms = 10000) {
  guard5500(url);
  for (const t0 = Date.now(); Date.now() - t0 < ms; await new Promise(r => setTimeout(r, 100))) {
    try { await fetch(url); return true; } catch (_) {}
  }
  return false;
}
function stopServer(p) {
  if (!p || p.exitCode !== null || p.signalCode !== null) return Promise.resolve();
  return new Promise((resolve) => { p.once("exit", () => resolve()); p.kill(); });
}
process.on("exit", () => { for (const p of servers) try { p.kill(); } catch (_) {} });
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => process.exit(130));

// git: a branch the Mac has locally (e.g. master) may only be a remote-tracking
// ref on another clone, so a ref that doesn't resolve falls back to origin/<ref>.
function gitRef(ref) {
  const ok = (r) => { try { execFileSync("git", ["-C", ROOT, "rev-parse", "--verify", "-q", r + "^{commit}"], { stdio: "ignore" }); return true; } catch (_) { return false; } };
  if (ok(ref) || ref.includes("/") || !ok("origin/" + ref)) return ref;
  return "origin/" + ref;
}
const gitShow = (ref, file) => execFileSync("git", ["-C", ROOT, "show", gitRef(ref) + ":" + file], { maxBuffer: 1 << 30 }).toString("utf8");
// `git archive <ref> | tar -x -C dest`, through a file (no shell pipe). On
// Windows, the system bsdtar (understands C:\ paths, unlike Git's GNU tar).
function gitArchive(ref, dest) {
  const tarFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "satprep-archive-")), "a.tar");
  execFileSync("git", ["-C", ROOT, "archive", "--format=tar", "-o", tarFile, gitRef(ref)]);
  const sysTar = path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe");
  fs.mkdirSync(dest, { recursive: true });
  execFileSync(IS_WIN && fs.existsSync(sysTar) ? sysTar : "tar", ["-xf", tarFile, "-C", dest]);
  fs.rmSync(path.dirname(tarFile), { recursive: true, force: true });
}

// File copies without rsync/cp/find. copyTree is `rsync -a --exclude N ...`
// (N matches a file or folder name at any depth); mirror is
// `rsync -a --delete src/ dst/` followed by `touch` of every file (fresh
// mtimes, so python's http.server never answers 304 to an update check).
function copyTree(src, dst, exclude = []) {
  const skip = new Set(exclude);
  fs.cpSync(src, dst, { recursive: true, filter: (s) => !skip.has(path.basename(s)) || path.resolve(s) === path.resolve(src) });
}
function touchTree(dir) {
  const now = new Date();
  for (const f of listFiles(dir)) fs.utimesSync(path.join(dir, f), now, now);
}
function mirror(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  // Empty dst but keep the folder itself: it is the running server's cwd, which
  // Windows won't delete.
  for (const e of fs.readdirSync(dst)) fs.rmSync(path.join(dst, e), { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  fs.cpSync(src, dst, { recursive: true });
  touchTree(dst);
}
// Files under dir (or dir/sub), as sorted "/"-separated paths relative to dir.
function listFiles(dir, sub = "") {
  const out = [];
  const walk = (rel) => {
    for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const r = rel ? rel + "/" + e.name : e.name;
      if (e.isDirectory()) walk(r); else out.push(r);
    }
  };
  walk(sub);
  return out.sort();
}

// Runs a POSIX shell script (render.yaml's buildCommand is one; Render runs it
// with bash on Linux). Windows: Git for Windows' bash, which brings sed, cksum...
function findBash() {
  if (process.env.SATPREP_BASH) return process.env.SATPREP_BASH;
  if (!IS_WIN) return "/bin/bash";
  const c = [process.env.PROGRAMFILES || "C:\\Program Files", process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Programs")]
    .filter(Boolean).map(b => path.join(b, "Git", "bin", "bash.exe"));
  return c.find(p => fs.existsSync(p)) || "bash";
}
const bash = (script, cwd) => execFileSync(findBash(), [], { cwd, input: script, stdio: ["pipe", "pipe", "inherit"] }).toString();
// Builds dir the way Render does (dir/render.yaml's buildCommand); returns dir/public.
function renderBuild(dir) {
  const y = fs.readFileSync(path.join(dir, "render.yaml"), "utf8").replace(/\r\n/g, "\n");
  bash(/buildCommand: >-\n([\s\S]*?)\n    staticPublishPath/.exec(y)[1].split("\n").map(s => s.trim()).join(" "), dir);
  return path.join(dir, "public");
}

// The adults-first switch (ops/launch-adults-first.md L1): config.js
// FEATURES.minorAccounts and, on the server, app_settings.minor_accounts
// (supabase/migrations/20261118000001_adults_first.sql), both off by default.
// SATPREP_MINOR_ACCOUNTS=on|off sets it for a run: tests/route-server.js
// writes it into the built config.js (unset: config.js as committed), and the
// SQL and Edge suites written for parent and child accounts and parental
// consent turn the server setting on after the migrations (minorAccountsOn)
// unless it is "off". tests/adults-first-test.js covers the switch itself.
const minorAccountsMode = () => (process.env.SATPREP_MINOR_ACCOUNTS === "on" ? true : process.env.SATPREP_MINOR_ACCOUNTS === "off" ? false : null);
// db: a PGlite with the migrations run. Resolves to whether it turned them on.
async function minorAccountsOn(db) {
  if (minorAccountsMode() === false) return false;
  await db.exec("update public.app_settings set minor_accounts = true, updated_at = now();");
  return true;
}
// The family picker (20261125000001_family_picker.sql) ended the student-consent
// path: under-18s no longer get an account of their own in any switch position,
// children are added with add_family_child() and child-code sign-in is gone.
// Suites written for that earlier path (an under-18's own account waiting for a
// parent's email or card check, child codes) test what accounts made before
// still go through (consent pages, contacts, withdrawal, reports): legacyMinorRules
// puts back the earlier definitions of the functions that migration replaced,
// read from the earlier migrations, in this test database only. The shipped
// rules are tested in tests/family-sql-test.js and tests/family-picker-test.js.
const LEGACY_FUNCTIONS = [
  ["20261118000001_adults_first.sql", ["consent_status_for", "can_sync", "profiles_adults_only", "add_child_profile", "child_signin_check"]],
  ["20261118000002_reports_skip_held.sql", ["account_held"]],
  ["20261124000001_minors_phase0.sql", ["handle_new_user"]],
  ["20261116000001_family.sql", ["child_pin_ok"]],
];
function migrationFunction(file, name) {
  const text = fs.readFileSync(path.join(ROOT, "supabase", "migrations", file), "utf8");
  const start = text.indexOf("create or replace function public." + name + "(");
  if (start < 0) throw new Error(name + " not in " + file);
  const end = text.indexOf("$$;", text.indexOf(" as $$", start) + 6);
  return text.slice(start, end + 3);
}
// Sign-ups in India only (20261207000001_india_signups.sql): suites written
// before it make accounts in other countries to test other rules; this lifts
// the country check for them (tests/india-signup-test.js tests the rule).
async function anySignupCountry(db) {
  await db.exec("drop trigger if exists profiles_signup_country on public.profiles;");
}
async function legacyMinorRules(db) {
  await anySignupCountry(db);
  for (const [file, names] of LEGACY_FUNCTIONS) for (const n of names) await db.exec(migrationFunction(file, n));
  await db.exec(`drop trigger if exists profiles_adults_only on public.profiles;
    create trigger profiles_adults_only before insert or update of birth_year on public.profiles for each row execute function public.profiles_adults_only();`);
}
// The family lock (20261126000001_family_lock.sql): parent actions need a session
// unlocked with the parent PIN. Tests that drive the parent's functions directly
// (the session key is "uid:<id>" without a session_id claim) unlock it as the
// parent PIN would. family-picker-sql-test.js tests the unlock itself.
async function unlockParent(db, parentId) {
  await db.query(`insert into public.family_sessions (parent_id, session_key, unlocked_until, active_child) values ($1::uuid, 'uid:' || $1::uuid::text, now() + interval '1 hour', null)
    on conflict (parent_id, session_key) do update set unlocked_until = excluded.unlocked_until, active_child = null`, [parentId]);
}
// A family set up before "Add a child" was hidden (parent.js ADD_CHILD_OPEN, 2026-12-09): on a
// signed-in parent's page (mock backend), the parent PIN and the children through the backend,
// as the form did, then the parent page redrawn. Puppeteer and Playwright pages both work.
// -> the children added.
async function seedFamily(page, { ppin, kids = [] }) {
  return page.evaluate(async ({ ppin, kids }) => {
    const be = SATPREP_ACCOUNT.backend;
    if (ppin && !(await be.parentPinSet())) await be.setParentPin({ pin: ppin });
    const out = [];
    for (const k of kids) out.push(await be.addChild({ name: k.name, exams: k.exams || [], pin: k.pin, report: k.report || "weekly", noticeVersion: CONSENT.CONSENT_NOTICE_VERSION, ageBand: "13-17" }));
    if (window.PARENT_HOME && PARENT_HOME.refresh) await PARENT_HOME.refresh();
    return out;
  }, { ppin, kids });
}
// config.js text with FEATURES.minorAccounts set to on (true/false) in both profiles.
function configWithMinorAccounts(text, on) {
  return text.replace(/(\n\s*minorAccounts:\s*)(true|false|null)(\s*,)/g, "$1" + (on ? "true" : "false") + "$3");
}
// config.js text for a demo deployment (a built copy served under a non-local
// host name, as the old public demo was): whatever the repo's production
// profile says, the page ends up with no Supabase address (the in-browser mock,
// never the live project), DEMO_MODE on and FEATURES.firstVisit and
// examSwitcher unset (their demo defaults, on). Other FEATURES stay as set.
function configAsDemo(text) {
  return text + `
self.SATPREP_CONFIG = Object.assign({}, self.SATPREP_CONFIG, { SUPABASE_URL: "", SUPABASE_ANON_KEY: "", DEMO_MODE: true,
  FEATURES: Object.assign({}, self.SATPREP_CONFIG.FEATURES, { firstVisit: null, examSwitcher: null }) });
`;
}

// Node 24 has the browser's Web Locks API (navigator.locks); earlier Node has
// none. sync.js runs a sync under navigator.locks when it exists. The Node
// suites simulate several devices (one user) in one process, where all of them
// would share the one lock: a device syncing inside another's sync then waits
// forever and the suite stops without a summary. Real devices never share a
// lock, so these suites hide it, as on the Node they were written with.
function noWebLocks() {
  if (typeof navigator !== "undefined" && navigator.locks) Object.defineProperty(navigator, "locks", { value: undefined, configurable: true });
}

// Opening :5500 needs ALLOW_5500=1 (guard5500 above); reading BASE never throws.
const BASE = process.env.BASE_URL || "http://127.0.0.1:5500/";
// The site root. Usually BASE itself; with BASE at an exam path (/sat/, platform
// E1.8) the page still loads its assets and data from the root (<base href="/">).
const SITE = new URL("/", BASE).href;
const SHOTS = path.join(__dirname, "screenshots");
fs.mkdirSync(SHOTS, { recursive: true });

let passCount = 0, failCount = 0;
const failures = [];
function check(cond, name, detail) {
  if (cond) { passCount++; console.log("  PASS " + name); }
  else { failCount++; failures.push(name + (detail !== undefined ? " :: " + JSON.stringify(detail) : "")); console.log("  FAIL " + name + (detail !== undefined ? "  " + JSON.stringify(detail) : "")); }
  return cond;
}
function info(msg) { console.log("  info " + msg); }
function summary() {
  console.log(`\n${passCount} passed, ${failCount} failed`);
  failures.forEach(f => console.log("  - " + f));
  return failCount;
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Phase 4c: the app needs a signed-in account. Every page a test opens gets the
// mock backend's test hook before any script runs (see backend.js): an adult
// test account, kept in memory only, so localStorage and the existing flows are
// exactly as before. SATPREP_AUTOLOGIN=<grade> picks the hook's grade (default 9);
// SATPREP_AUTOLOGIN=off, or launch({ autologin: false }), shows the real sign-in.
const AUTOLOGIN = process.env.SATPREP_AUTOLOGIN === undefined ? "9" : process.env.SATPREP_AUTOLOGIN;

// Downloads (owner, 2026-11-27: tester runs left "examstdy-my-data*.json"
// exports in ~/Downloads): every browser a suite opens saves its downloads in
// a temp folder of its own (examstdy-dl-*), the default context and every
// context made later alike, and the folder is removed when the browser
// closes. browser.downloadDir names it. Suites that launch Chrome themselves
// call guardDownloads(browser) right after launching. (Playwright keeps its
// downloads in its own temp folder and deletes them at close.)
async function guardDownloads(browser) {
  if (browser.downloadDir) return browser.downloadDir;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "examstdy-dl-"));
  browser.downloadDir = dir;
  const cdp = await browser.target().createCDPSession();
  const apply = (browserContextId) => cdp.send("Browser.setDownloadBehavior",
    Object.assign({ behavior: "allow", downloadPath: dir }, browserContextId ? { browserContextId } : {}));
  await apply();
  for (const m of ["createBrowserContext", "createIncognitoBrowserContext"]) {
    if (typeof browser[m] !== "function") continue;
    const make = browser[m].bind(browser);
    browser[m] = async (...a) => { const ctx = await make(...a); if (ctx.id) await apply(ctx.id).catch(() => {}); return ctx; };
  }
  const close = browser.close.bind(browser);
  browser.close = async (...a) => { try { return await close(...a); } finally { fs.rmSync(dir, { recursive: true, force: true }); } };
  return dir;
}

async function launch(opts = {}) {
  const userDataDir = opts.userDataDir || fs.mkdtempSync(path.join(os.tmpdir(), "satprep-prof-"));
  const browser = await pptr().launch({
    executablePath: CHROME,
    headless: opts.headful ? false : true,
    userDataDir,
    // A PC with no mouse or trackpad makes headless Chrome report (pointer: none),
    // which hides the desktop-only UI: ask for a fine, hovering pointer. Touch
    // emulation (hasTouch / page.emulate) still overrides it (coarse, no hover).
    args: ["--no-first-run", "--no-default-browser-check", "--disable-features=Translate",
      "--blink-settings=primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2",
      // opts.args: more switches (e.g. --host-resolver-rules for a non-test host name).
      ...(opts.args || [])],
    defaultViewport: opts.viewport || { width: 1280, height: 800 },
    // A long in-page computation (phase2c-test's score table runs minutes of simulation in one evaluate)
    // outlasts puppeteer's 180 s default on a slower PC; 10 minutes.
    protocolTimeout: 600000,
  });
  await guardDownloads(browser);
  launched.add(browser);
  browser.on("disconnected", () => launched.delete(browser));
  // page.goto refuses :5500 (guard5500) on every page this browser opens, other contexts' too.
  const guardGoto = (page) => { const goto = page.goto.bind(page); page.goto = async (url, ...a) => { guard5500(url); return goto(url, ...a); }; return page; };
  for (const m of ["createBrowserContext", "createIncognitoBrowserContext"]) {
    if (typeof browser[m] !== "function") continue;
    const make = browser[m].bind(browser);
    browser[m] = async (...a) => { const ctx = await make(...a); const np = ctx.newPage.bind(ctx); ctx.newPage = async (...b) => guardGoto(await np(...b)); return ctx; };
  }
  const hook = opts.autologin === false || AUTOLOGIN === "off" ? null
    : { backend: "mock", autologin: String(opts.autologin === undefined || opts.autologin === true ? AUTOLOGIN : opts.autologin),
        // SATPREP_PERSIST=1: the test account lives in localStorage/IndexedDB like a
        // real one (owner tag, write guard, sync state all real) instead of memory.
        ...(process.env.SATPREP_PERSIST === "1" ? { persist: true } : {}),
        ...(opts.hook || {}) };
  const newPage = browser.newPage.bind(browser);
  browser.newPage = async (...args) => {
    const page = guardGoto(await newPage(...args));
    clickCountCompat(page.mouse);
    if (hook) await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, hook);
    // SATPREP_LEGACY_MINOR_RULES=1 (a suite sets it before requiring this file): the mock's rules from
    // before the family picker (backend.js legacyMinors), for the suites of the student-consent path.
    // Added to the hook whether or not there is one (a suite with autologin: false has none).
    if (process.env.SATPREP_LEGACY_MINOR_RULES === "1") await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { legacyMinorRules: true, features: Object.assign({}, (window.SATPREP_TEST_HOOK || {}).features, { minorAccounts: true }) }); });
    // Platform E1.8: a root visit with no exam chosen shows the exam picker; the
    // suites written for SAT open SAT there (opts.exam: null keeps the picker).
    if (opts.exam !== null) await page.evaluateOnNewDocument((x) => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { exam: x }); }, opts.exam || "sat");
    // The paused exams (UPSC and MPSC, owner 2026-12-06; core/exam-router.js) as
    // offered, so the suites of their archived pages keep testing that code;
    // tests/civil-pause-test.js tests the pause itself (opts.paused: true keeps it).
    if (opts.paused !== true) await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false }); });
    return page;
  };
  return { browser, userDataDir };
}

// The suites use click(..., { clickCount: n }) as puppeteer-core 23 (tests/
// package-lock.json) does it: one press and release with click count n, so
// { clickCount: 2 } is the second click of a double-click and { clickCount: 3 }
// selects a field's text. Newer puppeteer-core (25 in the ops PC's tools)
// ignores clickCount and sends a plain click. This restores the 23 behaviour
// for every page (all pages share Mouse's prototype); `count` is untouched.
function clickCountCompat(mouse) {
  const proto = Object.getPrototypeOf(mouse);
  if (proto.__satprepClickCount) return;
  const orig = proto.click;
  proto.click = async function (x, y, options = {}) {
    if (options.clickCount === undefined || options.count !== undefined) return orig.call(this, x, y, options);
    const { delay, clickCount, ...rest } = options;
    await this.move(x, y);
    await this.down({ ...rest, clickCount });
    if (typeof delay === "number") await sleep(delay);
    await this.up({ ...rest, clickCount });
  };
  proto.__satprepClickCount = true;
}

// Attaches listeners that collect console errors, page errors and failed requests.
function instrument(page) {
  const log = { console: [], errors: [], failed: [], requests: [], responses: [] };
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") log.console.push(m.type() + ": " + m.text()); });
  page.on("pageerror", e => log.errors.push(String(e && e.message || e)));
  page.on("requestfailed", r => log.failed.push(r.url() + " " + (r.failure() && r.failure().errorText)));
  page.on("request", r => log.requests.push(r.url()));
  page.on("response", r => { if (r.status() >= 400) log.failed.push(r.status() + " " + r.url()); log.responses.push({ url: r.url(), status: r.status(), fromSW: r.fromServiceWorker(), fromCache: r.fromCache() }); });
  page.on("dialog", async d => { log.lastDialog = d.message(); const act = page._dialogAction || "accept"; if (act === "accept") await d.accept(); else await d.dismiss(); });
  // The sign-up screen's consent box (release funnel-2, 2026-12-13): Sign up, Continue with Google and Continue
  // with Facebook do nothing until it is ticked. Most suites are about something else and sign up as a
  // parent who has agreed, so a press on that panel ticks the box first (capture phase, before the panel's own
  // handler). tests/signup-onescreen-test.js tests the box itself and sets window.__noAutoConsent to switch this off.
  page.evaluateOnNewDocument(() => {
    const agree = (e) => {
      if (window.__noAutoConsent || !e.target || !e.target.closest) return;
      const hit = e.type === "submit" ? e.target.matches('[data-panel="signup"]') : e.target.closest('[data-panel="signup"] [data-act="google"], [data-panel="signup"] [data-act="facebook"]');
      const box = hit && document.querySelector('[data-panel="signup"] [name="agree"]');
      if (box && !box.checked) box.checked = true;
    };
    document.addEventListener("submit", agree, true);
    document.addEventListener("click", agree, true);
  }).catch(() => {});
  return log;
}

async function visible(page, sel) {
  return page.$eval(sel, el => !el.closest("[hidden]") && el.getClientRects().length > 0).catch(() => false);
}
async function screen(page) {
  return page.evaluate(() => ["onboarding", "landing", "loading", "quiz", "results"].filter(id => !document.getElementById(id).hidden));
}
async function waitScreen(page, name, timeout = 30000) {
  // Null-safe: the page may be between documents (a reload) while this polls.
  await page.waitForFunction((n) => { const e = document.getElementById(n); return !!e && !e.hidden; }, { timeout }, name);
}
async function shot(page, name, full = true) {
  const file = path.join(SHOTS, name + ".png");
  await page.screenshot({ path: file, fullPage: full });
  return file;
}

// Playwright contexts: the same default as launch() (SAT at the root, no picker).
function satHook(ctx) {
  return ctx.addInitScript(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { exam: "sat" }); });
}

// Skips SAT's goal screen. Platform E1.8: a new account at the site root (where
// sign-up and email links land) gets the exam picker first, so SAT is picked
// there. Works with puppeteer and Playwright pages.
async function skipOnboarding(page) {
  await page.waitForFunction(() => ["examPicker", "onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 });
  if (await page.evaluate(() => { const p = document.getElementById("examPicker"); return !!p && !p.hidden; })) {
    await page.click('.exam-option[data-exam="sat"]');
    await page.waitForFunction(() => ["onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 });
  }
  return page.click("#onboardSkip");
}

// Answers the current question; right=true picks the keyed answer. Typed-answer
// (SPR) questions get the first accepted answer, or that value + 1 when wrong.
async function answer(page, right, how = "click") {
  const spr = await page.evaluate(() => {
    const q = currentQuestions[currentIndex];
    return q._spr ? { answers: q.answers } : null;
  });
  if (spr) {
    const v = spr.answers[0];
    let text = v;
    // A fraction too long for the answer box (5 characters, 6 with a minus sign; e.g. 128/49) is
    // typed as the box allows it: its decimal, cut to the box (2.612), as the College Board rules accept.
    const fits = (t) => t.length <= (t.startsWith("-") ? 6 : 5);
    if (right && !fits(text) && text.includes("/")) {
      const [n, d] = text.split("/").map(Number);
      const x = n / d;
      text = String(x).replace(/^(-?)0\./, "$1.").slice(0, x < 0 ? 6 : 5);
    }
    if (!right) {
      const [n, d] = v.split("/").map(Number);
      text = d ? String(n + d) + "/" + d : String(Math.round((Number(v) + 1) * 1000) / 1000);
    }
    await page.click("#sprInput", { clickCount: 3 });
    await page.type("#sprInput", text);
    if (how === "click") await page.click("#submitBtn");
    else await page.keyboard.press("Enter");
    return text;
  }
  const { correct, n } = await page.evaluate(() => ({ correct: currentQuestions[currentIndex].correct, n: currentQuestions[currentIndex].options.length }));
  const pick = right ? correct : (correct + 1) % n;
  if (how === "click") {
    const opts = await page.$$("#options .option");
    await opts[pick].click();
    await page.click("#submitBtn");
  } else {
    await page.keyboard.press("ABCD"[pick].toLowerCase());
    await page.keyboard.press("Enter");
  }
  return pick;
}
async function next(page) { await page.click("#nextBtn"); }

// Phase 2B: math sets include typed-answer (SPR) questions. Tests of choice
// behaviour (letter keys, cross-out) call this to make sure the question on
// screen has choices: an unanswered choice question is swapped into place.
async function choiceFirst(page) {
  await page.evaluate(() => {
    if (!currentQuestions[currentIndex]._spr) return;
    const j = currentQuestions.findIndex((q, i) => !q._spr && !qStates[i].answer);
    if (j < 0) return;
    [currentQuestions[currentIndex], currentQuestions[j]] = [currentQuestions[j], currentQuestions[currentIndex]];
    [qStates[currentIndex], qStates[j]] = [qStates[j], qStates[currentIndex]];
    renderQuestion();
  });
}

async function overflowReport(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out = { vw, scrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth, offenders: [], clipped: [], smallTargets: [] };
    const all = document.querySelectorAll("body *");
    for (const el of all) {
      if (el.closest("[hidden]") || el.closest("dialog:not([open])")) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      if (r.right > vw + 1 || r.left < -1) {
        // ignore children of horizontally scrollable containers
        let p = el.parentElement, scroller = false;
        while (p) { const pcs = getComputedStyle(p); if ((pcs.overflowX === "auto" || pcs.overflowX === "scroll" || pcs.overflowX === "hidden") && p !== document.body && p !== document.documentElement) { scroller = true; break; } p = p.parentElement; }
        if (!scroller) out.offenders.push(el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + "." + [...el.classList].join(".") + " L" + Math.round(r.left) + " R" + Math.round(r.right));
      }
      if ((cs.overflow === "hidden" || cs.overflowX === "hidden" || cs.textOverflow === "ellipsis") && el.scrollWidth > el.clientWidth + 1 && el.children.length === 0 && el.textContent.trim()) {
        out.clipped.push(el.tagName.toLowerCase() + "." + [...el.classList].join(".") + " '" + el.textContent.trim().slice(0, 40) + "' " + el.scrollWidth + ">" + el.clientWidth);
      }
      const interactive = el.matches("button, a[href], summary, input:not([type=radio]), label:has(input[type=radio])");
      if (interactive && r.width > 0) {
        if (r.height < 44 || r.width < 44) out.smallTargets.push(el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + "." + [...el.classList].join(".") + " " + Math.round(r.width) + "x" + Math.round(r.height) + " '" + el.textContent.trim().slice(0, 20) + "'");
      }
    }
    return out;
  });
}

// Replaces every typed-answer question of the current (unanswered) set with an
// unused choice question from the same data, for scenarios that drive the whole
// set with the letter keys.
async function noTyped(page) {
  await page.evaluate(() => {
    if (!currentQuestions.some(q => q._spr)) return;
    const used = new Set(currentQuestions.map(q => q._id));
    const spare = sectionData.math.questions.filter(q => !q._spr && !used.has(q._id));
    let k = 0;
    currentQuestions = currentQuestions.map(q => (q._spr ? { ...spare[k++] } : q));
    qStates = currentQuestions.map(newQState);
    renderQuestion();
  });
}

// Clicks the first match of sel that is on screen (web layout: an exam's
// "Choose another exam" and Settings are in the page on phones and in the
// sidebar from 1024px, so the same control has a visible copy at each width).
async function clickVisible(page, sel) {
  const h = await page.evaluateHandle((s) => [...document.querySelectorAll(s)].find(e => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden") || null, sel);
  const el = h.asElement();
  if (!el) throw new Error("No visible element matches " + sel);
  await el.click();
}

module.exports = { anySignupCountry, clickVisible, launch, instrument, visible, screen, waitScreen, shot, answer, next, choiceFirst, noTyped, overflowReport, check, info, summary, sleep, skipOnboarding, satHook, BASE, SITE, SHOTS,
  IS_WIN, ROOT, TOOLS, CHROME, PYTHON, requireTool, cleanupTmp, sweepTmp, TMP_SWEEP_MS, guardDownloads, guard5500, playwright, pgliteDir, fileUrl, serveStatic, waitServer, stopServer,
  gitRef, gitShow, gitArchive, copyTree, mirror, touchTree, listFiles, bash, renderBuild, noWebLocks,
  minorAccountsMode, minorAccountsOn, legacyMinorRules, unlockParent, seedFamily, configWithMinorAccounts, configAsDemo };
