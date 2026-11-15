#!/usr/bin/env node
/*
 * Content loader and manifest (platform plan E1.3): core/loader.js with the SAT
 * manifest behaves exactly like script.js's own data loading did.
 *
 *   node tests/loader-test.js            Node checks, then the page (BASE_URL)
 *   node tests/loader-test.js node       Node checks only
 *
 * The reference is script.js at LOADER_BASE_REF (default 04e7ca4, the last
 * commit with the loading code written out): SECTIONS, DATA_FORMAT,
 * DATA_RELEASE, DATA_DIR, ID_SECTION, sectionOfId, loadSection (with its
 * errors) and expandSection, evaluated from that source and run side by side
 * with the loader on the real data and on a fake fetch.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, BASE } = L;

const ROOT = L.ROOT;
const REF = process.env.LOADER_BASE_REF || "04e7ca4";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const NAMES = ["SECTIONS", "DATA_FORMAT", "DATA_RELEASE", "DATA_DIR", "ID_SECTION"];

// A fake fetch: url -> { status, body } (or a function throwing for a network error).
function fakeFetch(routes, calls) {
  return (url) => {
    calls.push(url);
    const r = routes[url];
    if (typeof r === "function") return Promise.reject(r());
    if (!r) return Promise.resolve({ ok: false, status: 404, json: () => Promise.reject(new Error("no body")) });
    return Promise.resolve({ ok: r.status === 200, status: r.status, json: () => Promise.resolve(JSON.parse(JSON.stringify(r.body))) });
  };
}

// The old loading code from script.js@REF, in its own realm with the given fetch.
function reference(fetchImpl) {
  const src = execFileSync("git", ["-C", ROOT, "show", REF + ":script.js"], { maxBuffer: 1 << 28 }).toString("utf8");
  const a = src.indexOf("const SECTIONS = ["), b = src.indexOf("// Shows the loading screen until every section is in memory.");
  if (a < 0 || b < a) throw new Error("script.js@" + REF + ": no loading block");
  const ctx = { fetch: fetchImpl, Map, Promise, Error };
  vm.createContext(ctx);
  vm.runInContext(src.slice(a, b) + "\nthis.R = { SECTIONS, DATA_FORMAT, DATA_RELEASE, DATA_DIR, ID_SECTION, sectionOfId, loadSection, loadSections, expandSection, sectionData, DataVersionError };", ctx);
  return ctx.R;
}

// A fresh loader with the SAT pack registered, as the page loads them.
function loader(fetchImpl, packSrc) {
  const ctx = { console, fetch: fetchImpl };
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const f of ["core/exam-packs.js", "core/loader.js"]) vm.runInContext(read(f), ctx);
  vm.runInContext(packSrc || read("packs/sat/pack.js"), ctx);
  return ctx;
}

// Expanded chunk data as comparable text: questions in order, byId keys in
// order and pointing at those questions, byTopic in order.
function shape(d) {
  const ids = [...d.byId.keys()];
  const first = new Map();
  for (const q of d.questions) if (!first.has(q._id)) first.set(q._id, q);
  const last = new Map(d.questions.map(q => [q._id, q]));
  const linked = ids.every(id => d.byId.get(id) === last.get(id)) && first.size === ids.length;
  return { questions: JSON.stringify(d.questions), ids: ids.join(), linked,
    byTopic: JSON.stringify(Object.entries(d.byTopic).map(([t, qs]) => [t, qs.map(q => q._id)])) };
}

const settle = (p) => p.then(v => ({ ok: true, v }), e => ({ ok: false, name: e && e.constructor && e.constructor.name, msg: e && e.message, status: e && e.status }));

(async () => {
  const manifest = JSON.parse(read("packs/sat/manifest.json"));
  const pack = JSON.parse(read("packs/sat/pack.json"));
  const sw = read("sw.js");

  // ── The manifest describes the published data ──
  let fresh = true;
  try { execFileSync(process.execPath, [path.join(ROOT, "tools", "build-packs.js"), "--check"], { stdio: "pipe" }); } catch (_) { fresh = false; }
  check(fresh, "packs/sat/pack.js embeds the current packs/sat/manifest.json (node tools/build-packs.js --check)");
  check(manifest.format === 1 && manifest.pack === "sat" && manifest.dataFormat === 3 && manifest.release === 4 && manifest.dir === "data/v4/",
    "manifest: format 1, pack sat, data format 3, release 4, dir data/v4/", { format: manifest.format, dataFormat: manifest.dataFormat, release: manifest.release, dir: manifest.dir });
  check(manifest.chunks.map(c => [c.id, c.file, c.idPrefix].join(":")).join(" ") === "reading:reading.json:r writing:writing.json:w math:math.json:m",
    "manifest: exactly 3 chunks, reading/writing/math = data/v4/<section>.json, by ID letter r/w/m", manifest.chunks.map(c => c.id));
  for (const c of manifest.chunks) {
    const buf = fs.readFileSync(path.join(ROOT, manifest.dir, c.file));
    const raw = JSON.parse(buf);
    check(crypto.createHash("sha256").update(buf).digest("hex") === c.sha256 && raw.questions.length === c.count && raw.format === manifest.dataFormat && raw.release === manifest.release && raw.section === c.id,
      `manifest: ${c.id} matches ${manifest.dir}${c.file} (sha256, count ${c.count}, format, release, section)`);
    const subject = pack.syllabus.subjects.find(s => s.id === c.id);
    check(subject && JSON.stringify(subject.topics) === JSON.stringify(c.topics), `manifest: ${c.id} topics are pack.json's ${c.id} subject, in order`);
    const used = new Set(raw.questions.map(r => r.t));
    check([...used].every(t => c.topics.includes(t)), `manifest: every topic in ${c.file} is in its chunk`);
  }
  const swDir = /const DATA_DIR = "([^"]*)";/.exec(sw), swVer = /const DATA_VERSION = "([^"]*)";/.exec(sw);
  check(swDir && swDir[1] === manifest.dir && swVer && swVer[1] === manifest.version, "sw.js: DATA_DIR and DATA_VERSION are the manifest's dir and version", { sw: [swDir && swDir[1], swVer && swVer[1]], manifest: [manifest.dir, manifest.version] });

  // ── Wiring: shell files, deploy, load order, no literal copies ──
  const script = read("script.js");
  const literal = NAMES.filter(k => new RegExp("const " + k + " = (\\{|\\[|\\d|\")").test(script));
  check(literal.length === 0, "script.js reads SECTIONS, DATA_FORMAT, DATA_RELEASE, DATA_DIR, ID_SECTION from the loader (no literal copies left)", literal);
  check(!/fetch\(/.test(script.slice(script.indexOf("// ── Question data"), script.indexOf("// Shows the loading screen"))), "script.js: the data block has no fetch of its own");
  check(!/script\.js/.test(read("build-bank.js").split("\n").filter(l => /readFileSync/.test(l)).join("\n")), "build-bank.js no longer reads script.js to check DATA_DIR");
  const shellFiles = /const SHELL_FILES = \[([\s\S]*?)\];/.exec(sw)[1].match(/"([^"]+)"/g).map(x => x.slice(1, -1));
  const at = (f) => shellFiles.indexOf(f);
  check(at("core/loader.js") > at("core/exam-packs.js") && at("core/loader.js") < at("packs/sat/pack.js"), "sw.js precaches core/loader.js (between exam-packs.js and pack.js)", shellFiles);
  const yaml = read("render.yaml");
  check(/cp [^\n]*core\/loader\.js public\/core\//.test(yaml) && /public\/core\/loader\.js public\/packs\/sat\/pack\.js/.test(yaml), "render.yaml publishes core/loader.js and includes it in the shell checksum");
  const html = read("index.html");
  const srcs = [...html.matchAll(/data-app-src="([^"?]+)/g)].map(m => m[1]);
  check(srcs.join(" ").includes("core/exam-packs.js core/loader.js packs/sat/pack.js script.js"), "index.html loads core/loader.js after core/exam-packs.js and before packs/sat/pack.js", srcs);

  // ── Constants and ID lookup equal script.js@REF ──
  const R = reference(() => Promise.reject(new Error("no fetch")));
  const ctx = loader(() => Promise.reject(new Error("no fetch")));
  const C = ctx.LOADER.forPack("sat");
  const ours = { SECTIONS: C.chunkIds(), DATA_FORMAT: C.dataFormat, DATA_RELEASE: C.release, DATA_DIR: C.dir, ID_SECTION: C.idChunks() };
  for (const k of NAMES) check(JSON.stringify(ours[k]) === JSON.stringify(R[k]) && typeof ours[k] === typeof R[k], `${k} equals script.js@${REF}`, { want: JSON.stringify(R[k]), got: JSON.stringify(ours[k]) });
  check(ctx.LOADER.forPack("sat") === C && C.chunkIds() !== C.chunkIds() && C.idChunks() !== C.idChunks(), "forPack gives the same store; chunkIds()/idChunks() give new objects");
  const sampleIds = [null, undefined, 7, {}, "", "r", "w", "m", "x123", "R0123456789", "reading-12", "writing-0", "math-15305", "constructor", "toString", "__proto__", "m:abc", "phy:a7k2m9q4xz"];
  for (const c of manifest.chunks) sampleIds.push(...JSON.parse(fs.readFileSync(path.join(ROOT, manifest.dir, c.file))).questions.map(q => q.id));
  for (const s of ["reading", "writing", "math"]) sampleIds.push(...JSON.parse(read("data/legacy/" + s + ".json")).ids);
  const diffIds = sampleIds.filter(id => C.chunkOfId(id) !== R.sectionOfId(id));
  check(diffIds.length === 0, `chunkOfId equals sectionOfId@${REF} on ${sampleIds.length} IDs (every live and legacy ID, plus odd values)`, diffIds.slice(0, 5));
  check(manifest.chunks.every(c => c.topics.every(t => C.chunkOfTopic(t) === c.id)) && C.chunkOfTopic("nope") === null, "chunkOfTopic: every topic maps to its chunk; unknown is null");

  // ── Decoding equals expandSection@REF on all the data ──
  for (const c of manifest.chunks) {
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, manifest.dir, c.file), "utf8"));
    const a = shape(R.expandSection(c.id, raw)), b = shape(C.expand(c.id, raw));
    check(a.questions === b.questions && a.ids === b.ids && a.byTopic === b.byTopic && b.linked, `expand(${c.id}) equals expandSection@${REF} (${c.count} questions, byId, byTopic)`);
  }

  // ── Loading equals loadSection@REF, errors included ──
  const good = JSON.parse(read("data/v4/writing.json"));
  const scenarios = {
    "ok": { "data/v4/writing.json": { status: 200, body: good } },
    "404": {},
    "500": { "data/v4/writing.json": { status: 500, body: {} } },
    "offline": { "data/v4/writing.json": () => new TypeError("Failed to fetch") },
    "wrong format": { "data/v4/writing.json": { status: 200, body: { format: 2, questions: [], strings: [] } } },
    "no questions": { "data/v4/writing.json": { status: 200, body: { format: 3, section: "writing", items: [] } } },
    "null body": { "data/v4/writing.json": { status: 200, body: null } },
  };
  for (const [name, routes] of Object.entries(scenarios)) {
    const ca = [], cb = [];
    const ref = reference(fakeFetch(routes, ca)), cx = loader(fakeFetch(routes, cb));
    const st = cx.LOADER.forPack("sat");
    const ra = await settle(ref.loadSection("writing")), rb = await settle(st.loadChunk("writing"));
    const same = ra.ok === rb.ok && ra.msg === rb.msg && ra.status === rb.status && (ra.ok || ra.name === rb.name) &&
      (!ra.ok || shape(ra.v).questions === shape(rb.v).questions) && ca.join() === cb.join();
    check(same, `loadChunk equals loadSection@${REF}: ${name}`, same ? undefined : { ref: { ...ra, v: undefined }, ours: { ...rb, v: undefined }, calls: [ca, cb] });
    if (!rb.ok && /404|format/.test(name)) check(rb.name === "DataVersionError", `${name}: a DataVersionError (the page asks to reload)`);
  }
  {
    // One fetch for concurrent loads; nothing after it is in memory; a failure can be retried.
    const calls = [], routes = { "data/v4/writing.json": () => new TypeError("Failed to fetch") };
    const st = loader(fakeFetch(routes, calls)).LOADER.forPack("sat");
    const [x, y] = await Promise.all([settle(st.loadChunk("writing")), settle(st.loadChunk("writing"))]);
    check(!x.ok && !y.ok && calls.length === 1, "concurrent loads of a chunk share one fetch (also when it fails)", calls);
    routes["data/v4/writing.json"] = { status: 200, body: good };
    const p = st.loadChunk("writing"), q = st.loadChunk("writing");
    check(p === q, "concurrent loads get the same promise");
    const d = await p;
    check(calls.length === 2 && st.data.writing === d && d.questions.length === good.count, "after a failure, the next load fetches again and fills .data", calls);
    check(await st.loadChunk("writing") === d && calls.length === 2, "a loaded chunk resolves without a fetch");
    check(JSON.stringify(st.missing(["reading", "writing", "math"])) === '["reading","math"]', "missing() lists what isn't in memory");
    st.data.reading = { questions: [], byId: new Map(), byTopic: {} };
    const got = await st.ensureChunks(["writing", "reading"]);
    check(calls.length === 2 && got[0] === d && got[1] === st.data.reading, "ensureChunks: data set from outside counts (as tests set sectionData), results in order");
  }

  // ── Registration checks ──
  const bad = (edit) => { const m = JSON.parse(JSON.stringify(manifest)); edit(m); try { ctx.LOADER.register(m); return false; } catch (_) { return true; } };
  check(bad(m => m.chunks[1].topics.push("tone")), "register: refuses a topic in two chunks");
  check(bad(m => { m.chunks[1].idPrefix = "r"; }), "register: refuses two chunks with one ID prefix");
  check(bad(m => { m.chunks[1].idPrefix = "rw"; }), "register: refuses a prefix that starts another");
  check(bad(m => { m.dataFormat = 99; }), "register: refuses a data format it has no decoder for");
  check(bad(m => { m.dir = "data/v4"; }), "register: refuses a dir without a trailing /");
  check(bad(m => { m.chunks.push({ ...m.chunks[0] }); }), "register: refuses a chunk listed twice");
  check(ctx.LOADER.forPack("sat") === C, "register: a refused manifest leaves the registered one alone");
  {
    // Future banks: "<bank>:" prefixes, matched as prefixes.
    const m = { format: 1, pack: "demo", dataFormat: 3, release: 1, dir: "content/", chunks: [
      { id: "phy", file: "phy.json", idPrefix: "phy:", topics: ["phy.kinematics"] },
      { id: "chem", file: "chem.json", idPrefix: "chem:", topics: [] }] };
    const st = ctx.LOADER.register(m);
    check(st.chunkOfId("phy:a7k2m9q4xz") === "phy" && st.chunkOfId("chem:0") === "chem" && st.chunkOfId("p") === null && st.chunkOfId("m3fa9c01b2d") === null && st.chunkOfTopic("phy.kinematics") === "phy",
      "multi-letter prefixes: IDs and topics find their chunk");
    check(ctx.LOADER.forPack("sat") === C, "a second pack's manifest leaves the SAT store alone");
  }

  // ── The page: the globals script.js defines ──
  if (process.argv[2] !== "node") {
    const { browser } = await L.launch();
    try {
      const page = await browser.newPage();
      const log = L.instrument(page);
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => typeof ID_SECTION === "object" && typeof sectionData === "object", { timeout: 20000 });
      const g = await page.evaluate(new Function("names", `const o = {}; for (const k of names) o[k] = JSON.stringify(eval(k)); return o;`), NAMES);
      for (const k of NAMES) check(g[k] === JSON.stringify(R[k]), `page: ${k} equals script.js@${REF}`, { want: JSON.stringify(R[k]), got: g[k] });
      const ids = await page.evaluate(() => [sectionOfId("rabc"), sectionOfId("wabc"), sectionOfId("mabc"), sectionOfId("reading-3"), sectionOfId("x"), sectionOfId(null)]);
      check(JSON.stringify(ids) === JSON.stringify(["reading", "writing", "math", "reading", null, null]), "page: sectionOfId", ids);
      const order = log.requests.map(u => u.replace(L.SITE, "").replace(/\?.*$/, "")).filter(u => /^(core\/exam-packs|core\/loader|packs\/sat\/pack|script)\.js$/.test(u));
      check(order.join(" ") === "core/exam-packs.js core/loader.js packs/sat/pack.js script.js", "page: loads core/loader.js between core/exam-packs.js and packs/sat/pack.js", order);
      const before = log.requests.filter(u => /\/data\/v4\//.test(u)).length;
      const r = await page.evaluate(() => loadSections(["math"]).then(() => ({ n: sectionData.math.questions.length, same: sectionData === CONTENT.data, sec: sectionData.math.questions[0]._section })));
      const fetched = log.requests.filter(u => /\/data\/v4\//.test(u)).map(u => u.replace(L.SITE, "").replace(/\?.*$/, ""));
      check(r.n === 15306 && r.same && r.sec === "math" && before === 0 && fetched.join() === "data/v4/math.json", "page: no data until asked; loadSections(['math']) fetches data/v4/math.json into sectionData", { r, fetched });
      check(log.errors.length === 0, "page: no errors", log.errors);
    } finally {
      await browser.close();
    }
  }
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
