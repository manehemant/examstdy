#!/usr/bin/env node
/*
 * tools/build-packs.js never turns pack.json text into code (second security
 * review, 2026-11-18): a new pack's pack.js comes from a template with no
 * data in its comment; every value goes in as JSON; validate() registers a
 * generated pack from parsed JSON (pack.js is never executed) in a context
 * with no host object. Run on a copy of the repo with a hostile pack.json:
 *   - a payload that closes a block comment (star-slash) and runs code, in
 *     the names, can't close the comment or run: it stays inside PACK's JSON;
 *   - "</script>" and U+2028 in values are escaped in the generated code;
 *   - a bad pack id is refused; the existing packs' pack.js and registry.js
 *     stay byte-identical (build-packs --check passes on the real tree).
 *   node tests/build-packs-safety-test.js
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { execFileSync, spawnSync } = require("child_process");
const { check, summary } = require("./lib");
const ROOT = path.resolve(__dirname, "..");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bp-safety-"));
for (const d of ["tools", "core", "packs", "content"]) fs.cpSync(path.join(ROOT, d), path.join(tmp, d), { recursive: true });
const PAYLOAD = "x */ globalThis.PWNED = require('child_process').execSync('id').toString(); /*";
const pj = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", "upsc-pre", "pack.json"), "utf8"));
pj.id = "evil-pack";
pj.names = Object.fromEntries(Object.keys(pj.names).map(k => [k, PAYLOAD]));
pj.description = { en: "</script><script>alert(1)</script>   line" };
fs.mkdirSync(path.join(tmp, "packs", "evil-pack"));
fs.writeFileSync(path.join(tmp, "packs", "evil-pack", "pack.json"), JSON.stringify(pj, null, 2));

const r = spawnSync(process.execPath, [path.join(tmp, "tools", "build-packs.js")], { cwd: tmp, encoding: "utf8" });
const js = fs.readFileSync(path.join(tmp, "packs", "evil-pack", "pack.js"), "utf8");
const header = /^\/\*[\s\S]*?\*\//.exec(js)[0];
check(r.status === 0 && fs.existsSync(path.join(tmp, "packs", "evil-pack", "pack.js")), "build-packs builds the new pack (validated from parsed JSON, never executed)", r.stdout.slice(-300) + r.stderr.slice(-300));
check(!header.includes("x */") && !/PWNED|evil/.test(header), "the generated header comment holds no pack data (not the name, not the id)", header.slice(0, 200));
// Strip the PACK block's JSON (a string literal holds the payload): no payload text may remain in the code.
const packLine = /const PACK = ([\s\S]*?);\n\s*\/\/ END pack\.json/.exec(js);
const outside = js.replace(packLine[1], "").replace(/const NAMES = [\s\S]*?;\n\s*\/\/ END names/, "");
check(!!packLine && JSON.parse(packLine[1]).names.en === PAYLOAD && !outside.includes("PWNED"), "the payload exists only as a JSON string inside PACK", outside.includes("PWNED"));
check(!js.includes("</script>") && !js.includes(" ") && /\\u003c\/script/.test(js), "</script> and U+2028 in values are escaped in the generated code");
// Even run as the page would, the payload doesn't execute.
const ctx = vm.createContext();
vm.runInContext("var self = this; var console = { log() {}, warn() {}, error() {} };", ctx);
vm.runInContext(fs.readFileSync(path.join(tmp, "core", "exam-packs.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(tmp, "core", "loader.js"), "utf8"), ctx);
let ran = null;
try { vm.runInContext(js, ctx); ran = vm.runInContext("typeof PWNED", ctx); } catch (e) { ran = "error: " + e.message; }
check(ran === "undefined" && !!vm.runInContext("self.EXAM_PACKS.get('evil-pack')", ctx), "running the generated pack.js registers the pack and runs nothing from its name", ran);
const BP = require(path.join(tmp, "tools", "build-packs.js"));
let refused = false;
try { BP.TEMPLATE("x */ evil /*"); } catch (_) { refused = true; }
check(refused && BP.ID_RE.test("evil-pack") && !BP.ID_RE.test("../x") && !BP.ID_RE.test("A"), "a pack id outside ^[a-z0-9][a-z0-9-]{1,19}$ is refused");
const src = fs.readFileSync(path.join(ROOT, "tools", "build-packs.js"), "utf8");
check(!/const ctx = \{ console \}/.test(src) && /vm\.createContext\(\)/.test(src), "validate() passes no host object (no console) into the vm context");
// The real tree: unchanged output.
let fresh = true;
try { execFileSync(process.execPath, [path.join(ROOT, "tools", "build-packs.js"), "--check"], { stdio: "pipe", cwd: ROOT }); } catch (_) { fresh = false; }
check(fresh, "the existing packs' pack.js and registry.js are byte-identical (build-packs --check)");
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(summary() ? 1 : 0);
