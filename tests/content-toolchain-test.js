#!/usr/bin/env node
/*
 * Content toolchain (platform plan E2.1): the validator catches each class of
 * error, the build is deterministic and ships only what it should, and a pack
 * manifest round-trips through core/loader.js, options ship shuffled with
 * every key shape remapped (fixedOrder and numbers exempt), the answer-cue
 * warnings fire, and a (in Node, and in a real page
 * that also renders the maths with the vendored KaTeX + mhchem).
 *
 *   node tests/content-toolchain-test.js          Node checks, then the page
 *   node tests/content-toolchain-test.js node     Node checks only
 *
 * Fixtures are written to temporary checkouts (os.tmpdir()); the repo's own
 * files are only read. The page part serves a temporary root on port
 * CONTENT_TEST_PORT, or a free port the OS picks.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const S = require(path.join(ROOT, "tools", "content-schema.js"));
const V = require(path.join(ROOT, "tools", "validate-content.js"));
const B = require(path.join(ROOT, "tools", "build-content.js"));
const CS = require(path.join(ROOT, "tools", "content-status.js"));
const MR = require(path.join(ROOT, "core", "math-render.js"));
// A free port (other suites may be serving on the usual ones).
function freePort() {
  if (process.env.CONTENT_TEST_PORT) return Promise.resolve(Number(process.env.CONTENT_TEST_PORT));
  return new Promise((resolve, reject) => {
    const srv = require("net").createServer();
    srv.once("error", reject);
    srv.listen(0, "127.0.0.1", () => { const p = srv.address().port; srv.close(() => resolve(p)); });
  });
}

const clone = (x) => JSON.parse(JSON.stringify(x));
const tmpRoot = (tag) => fs.mkdtempSync(path.join(os.tmpdir(), "content-" + tag + "-"));

// ── Fixture bank "tst": every qtype, a set, a translation, a rename, a retired and a draft item ──
const SYLLABUS = { bank: "tst", chapters: [
  { id: "tst.alpha", topics: [{ id: "tst.alpha.one" }, { id: "tst.alpha.two", in: ["pk-one"] }] },
  { id: "tst.beta", topics: ["tst.beta.one"] }] };
const APPROVED = [["draft", "auto-checked"], ["auto-checked", "solved-agree"], ["solved-agree", "reviewed"], ["reviewed", "approved"]]
  .map(([from, to], i) => ({ from, to, by: "tester", at: "2026-11-0" + (i + 1) }));
const APPROVED_NOSOLVE = [["draft", "auto-checked"], ["auto-checked", "reviewed"], ["reviewed", "approved"]].map(([from, to], i) => ({ from, to, by: "tester", at: "2026-11-0" + (i + 1) }));

function item(id, qtype, en, key, extra = {}) {
  const it = { id: "tst:" + id, bank: "tst", rev: 1, origin: "authored", qtype, set: null,
    syllabus: { topic: "tst.alpha.one", alsoIn: [] }, packs: { "pk-one": { level: "easy" } },
    content: { en }, key, math: "katex", fig: null,
    difficulty: { label: "easy", toughness: 2, irt: { a: null, b: null, c: null, source: "prior", n: 0 } },
    provenance: { sources: [{ kind: "original", ref: "test fixture" }], pyq: null, asOf: null, validUntil: null },
    review: { status: "approved", log: clone(APPROVED) }, renamedFrom: [], retired: null };
  return Object.assign(it, extra);
}
const opts4 = (p) => [p + " one", p + " two", p + " three", p + " four"];
function fixture() {
  const alpha = [
    item("a000000001", "mcq-single", { stem: "What is $2 + 3$?", options: ["$4$", "$5$", "$6$", "$7$"], explanation: "$2 + 3 = 5$.", hint: "Count on.", why: ["Off by one.", "", "Too big.", "Much too big."] }, { correct: [1] },
      { packs: { "pk-one": { level: "easy" }, "pk-two": { level: "hard" } } }),
    item("a000000002", "mcq-multi", { stem: "Which are even?", options: ["$2$", "$3$", "$4$", "$5$"], explanation: "2 and 4 are even." }, { correct: [0, 2] }),
    item("a000000003", "select-two", { stem: "Pick the two synonyms of big.", options: ["large", "tiny", "huge", "quick", "pale"], explanation: "Large and huge." }, { correct: [0, 2] }),
    item("a000000004", "assertion-reason", { stem: "Choose the correct option.", assertion: "Ice floats on water.", reason: "Ice is less dense than liquid water.", options: opts4("AR"), explanation: "Both true; R explains A." }, { correct: [0] }),
    item("a000000005", "statement-count", { stem: "How many of the statements are correct?", statements: ["$1 < 2$", "$3 < 2$", "$0 = 0$"], options: ["Only one", "Only two", "All three", "None"], explanation: "Statements 1 and 3." }, { correct: [1], statementsTrue: [0, 2] }),
    item("a000000006", "match-list", { stem: "Match the lists.", listI: ["Force", "Energy"], listII: ["joule", "newton"], options: ["A-II, B-I", "A-I, B-II"], explanation: "Force: newton; energy: joule." }, { correct: [0], match: [1, 0] }),
    item("a000000007", "quant-comparison", { quantityA: "$2^{10}$", quantityB: "$10^{3}$", explanation: "$1024 > 1000$." }, { correct: [0] }),
    item("a000000008", "multi-blank", { stem: "The plan was {{1}}, yet the result was {{2}}.", blanks: [["bold", "timid", "vague"], ["modest", "grand", "absent"]], explanation: "Contrast: bold, modest." }, { correct: [0, 0] }),
    item("a000000009", "matrix-match", { stem: "Match each row with every column that applies.", rows: ["$2$", "$9$"], cols: ["prime", "square", "even"], explanation: "2 is prime and even; 9 is a square." }, { matrix: [[0, 2], [1]] }),
    item("a00000000a", "numeric", { stem: "Moles of $\\ce{H2O}$ formed from $2$ mol of $\\ce{H2}$ in $\\ce{2H2 + O2 -> 2H2O}$?", explanation: "Ratio $1:1$, so $2$." }, { answers: ["2"], tolerance: 0, integer: true, unit: "mol" }),
    item("a00000000b", "set", { stimulus: "A train travels at $60\\ \\text{km h}^{-1}$." }, null, { packs: { "pk-one": { level: "easy" } }, review: { status: "approved", log: clone(APPROVED_NOSOLVE) } }),
    item("a00000000c", "mcq-single", { stem: "How far does it go in $2$ hours?", options: ["$60$ km", "$120$ km", "$180$ km", "$30$ km"], explanation: "$60 \\times 2 = 120$." }, { correct: [1] }, { set: "tst:a00000000b" }),
    item("a00000000d", "written", { stem: "Explain why the sky is blue in 100 words." }, { rubric: [{ criterion: "Names Rayleigh scattering", marks: 2 }, { criterion: "Links to wavelength", marks: 2 }], wordLimit: 100 }, { review: { status: "approved", log: clone(APPROVED_NOSOLVE) } }),
    item("a00000000e", "mcq-single", { stem: "An old question?", options: ["yes", "no", "maybe", "never"], explanation: "Retired." }, { correct: [0] },
      { review: { status: "retired", log: [{ from: "draft", to: "retired", by: "tester", at: "2026-11-01" }] }, retired: { at: "2026-11-01", reason: "superseded" } }),
    item("a00000000f", "mcq-single", { stem: "A draft question?", options: ["one", "two", "three", "four"], explanation: "Draft." }, { correct: [2] }, { review: { status: "draft", log: [] } }),
  ];
  alpha[0].content.hi = { stem: "$2 + 3$ कितना है?", options: ["$4$", "$5$", "$6$", "$7$"], explanation: "$2 + 3 = 5$.", hint: "गिनिए।", why: ["एक कम।", "", "बड़ा।", "बहुत बड़ा।"], tr: { status: "reviewed", rev: 1 } };
  alpha[1].content.hi = { stem: "कौन से सम हैं?", options: ["$2$", "$3$", "$4$", "$5$"], explanation: "2 और 4.", tr: { status: "machine", rev: 1 } };
  alpha[1].syllabus.topic = "tst.alpha.two";
  const beta = [item("b000000001", "mcq-single", { stem: "What is $3 \\times 3$?", options: ["$6$", "$9$", "$12$", "$33$"], explanation: "$9$." }, { correct: [1] },
    { syllabus: { topic: "tst.beta.one", alsoIn: ["tst.alpha.one"] }, renamedFrom: ["tst:z000000001"], packs: { "pk-two": { level: "medium" } } })];
  return { "alpha.jsonl": alpha, "beta.jsonl": beta };
}
function lockOf(files) { return Object.values(files).flat().map(i => i.id).concat(["tst:z000000001"]); }

function writeBank(root, files, opts = {}) {
  const dir = path.join(root, "content", opts.bank || "tst");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "syllabus.json"), JSON.stringify(opts.syllabus || SYLLABUS));
  for (const [f, items] of Object.entries(files)) fs.writeFileSync(path.join(dir, f), items.map(i => typeof i === "string" ? i : JSON.stringify(i)).join("\n") + "\n");
  if (opts.lock !== false) fs.writeFileSync(path.join(dir, "ids.lock"), V.lockText(opts.lock || lockOf(files)));
  fs.mkdirSync(path.join(root, "packs", "pk-one"), { recursive: true });
  fs.writeFileSync(path.join(root, "packs", "pk-one", "pack.json"), JSON.stringify({ id: "pk-one", levels: { ladder: ["easy", "medium", "hard"] } }));
  fs.mkdirSync(path.join(root, "packs", "pk-two"), { recursive: true });
  fs.writeFileSync(path.join(root, "packs", "pk-two", "pack.json"), JSON.stringify({ id: "pk-two" }));
  return dir;
}

// Validates the fixture after `edit(files, extra)`; returns the report.
function validateEdited(edit, opts = {}) {
  const root = tmpRoot("v");
  const files = fixture();
  const o = { ...opts };
  edit(files, o);
  writeBank(root, files, o);
  const r = V.validateBank(o.bank || "tst", { root });
  fs.rmSync(root, { recursive: true, force: true });
  return r;
}
function expectError(name, code, edit, opts) {
  const r = validateEdited(edit, opts);
  const hits = r.issues.filter(i => i.level === "error" && i.code === code);
  check(hits.length > 0, `validator catches ${name} [${code}]`, hits.length ? undefined : r.issues.filter(i => i.level === "error").slice(0, 4));
  return r;
}
const find = (files, id) => Object.values(files).flat().find(i => i.id === "tst:" + id);

// A fake fetch reading files under root.
function fsFetch(root, calls) {
  return (url) => {
    if (calls) calls.push(url);
    const f = path.join(root, url);
    if (!fs.existsSync(f)) return Promise.resolve({ ok: false, status: 404, json: () => Promise.reject(new Error("404")) });
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(JSON.parse(fs.readFileSync(f, "utf8"))) });
  };
}
function freshLoader(fetchImpl) {
  const vm = require("vm");
  const ctx = { console, fetch: fetchImpl, Map, Set, Promise, Error, Object, Array, JSON };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "loader.js"), "utf8"), ctx);
  return ctx.LOADER;
}
const treeHash = (dir) => {
  const h = crypto.createHash("sha256");
  const walk = (d, rel) => { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d).sort()) { const p = path.join(d, e); if (fs.statSync(p).isDirectory()) walk(p, rel + e + "/"); else h.update(rel + e + "\0").update(fs.readFileSync(p)); } };
  walk(dir, "");
  return h.digest("hex");
};

(async () => {
  // ── The repo's sample bank and tools ──
  {
    const r = V.validateBank("phy");
    // The bank grows as authors add items: check what holds for any size.
    check(r.errors === 0 && r.items >= 5, "content/phy: the bank's items pass the validator", r.issues.filter(i => i.level === "error"));
    const { rows } = V.readBank(path.join(ROOT, "content", "phy"), "phy");
    const qt = rows.map(x => x.item.qtype).sort();
    check(new Set(qt).size >= 5, "content/phy: at least 5 different qtypes", [...new Set(qt)]);
    const md = CS.status("phy");
    check(fs.readFileSync(path.join(ROOT, "content", "phy", "STATUS.md"), "utf8") === md, "content/phy/STATUS.md is up to date (tools/content-status.js)");
    check(/\| phy\.kinematics \| \d+ \| \d+ \|/.test(md), "STATUS.md counts chapter x status");
    let bc = true;
    try { execFileSync(process.execPath, [path.join(ROOT, "tools", "build-content.js"), "--check"], { stdio: "pipe" }); } catch (_) { bc = false; }
    check(bc, "node tools/build-content.js --check: the committed output is current (nothing approved yet, so no chunks)");
  }

  // ── Math helper and KaTeX in Node ──
  {
    const seg = MR.segments("Costs \\$5; $x^2$ and $$\\frac{a}{b}$$ end");
    check(!seg.error && seg.parts.map(p => p.math ? (p.display ? "D:" : "M:") + p.tex : "T:" + p.text).join("|") === "T:Costs $5; |M:x^2|T: and |D:\\frac{a}{b}|T: end", "math-render: segments split $, $$ and \\$", seg);
    check(!!MR.segments("a $b").error && !!MR.segments("$$a$ b").error && !!MR.segments("$ $").error, "math-render: unclosed, mismatched and empty maths are errors");
    MR.use(S.katex());
    const html = MR.toHtml("<b> $\\ce{H2O}$ $\\frac{1}{$");
    check(/^&lt;b&gt; <span class="katex">/.test(html) && /class="math-src"/.test(html), "math-render: text escaped, maths rendered, unparseable maths shown as source", html.slice(0, 80));
    check(S.katex().version === MR.VENDOR.version, "vendored KaTeX version matches math-render VENDOR", S.katex().version);
    for (const k of ["js", "css", "mhchem"]) {
      const f = path.join(ROOT, MR.VENDOR.base, MR.VENDOR[k].file);
      const sri = "sha384-" + crypto.createHash("sha384").update(fs.readFileSync(f)).digest("base64");
      check(sri === MR.VENDOR[k].integrity, `vendor ${MR.VENDOR[k].file}: integrity hash matches the file`);
    }
    check(fs.existsSync(path.join(ROOT, MR.VENDOR.base, "LICENSE")) && fs.existsSync(path.join(ROOT, MR.VENDOR.base, "contrib", "mhchem.LICENSE")), "vendor: KaTeX and mhchem licence files present");
    const css = fs.readFileSync(path.join(ROOT, MR.VENDOR.base, MR.VENDOR.css.file), "utf8");
    const woff2 = [...css.matchAll(/url\((fonts\/[^)]+\.woff2)\)/g)].map(m => m[1]);
    check(woff2.length >= 20 && woff2.every(f => fs.existsSync(path.join(ROOT, MR.VENDOR.base, f))), `vendor: every woff2 font katex.min.css names is present (${woff2.length})`);
    check(S.parseNumber("7/2") === 3.5 && S.parseNumber("-.5") === -0.5 && Number.isNaN(S.parseNumber("1e3")) && Number.isNaN(S.parseNumber("3/0")) && Number.isNaN(S.parseNumber("12 m")), "parseNumber: fractions and decimals; no exponents, zero denominators or units");
  }

  // ── Validator: the clean fixture, then one error class at a time ──
  {
    const r = validateEdited(() => {});
    check(r.errors === 0 && r.items === 16, "fixture bank (every qtype, set, translation, rename, retired, draft) has no errors", r.issues.filter(i => i.level === "error"));
    check(r.issues.some(i => i.code === "translation" && /stale/.test(i.msg)) === false, "fixture: no stale translation warnings");
  }
  expectError("a line that isn't JSON", "json", (f) => { f["alpha.jsonl"].push("{not json"); });
  expectError("an unknown field (typo)", "schema", (f) => { find(f, "a000000001").qtyp = "x"; });
  expectError("a malformed id", "id-format", (f, o) => { find(f, "a000000001").id = "tst:ABC"; });
  expectError("an id with the wrong bank prefix", "id-format", (f) => { find(f, "a000000002").id = "phy:a000000002"; });
  expectError("a duplicate id across files", "id-duplicate", (f) => { const x = clone(find(f, "a000000001")); x.content.en.stem = "Different stem $1$?"; f["beta.jsonl"].push(x); });
  expectError("an id missing from ids.lock", "id-lock", (f, o) => { o.lock = lockOf(f).filter(id => id !== "tst:a000000003"); });
  expectError("an id deleted from the bank (would allow reuse)", "id-vanished", (f, o) => { o.lock = lockOf(f).concat(["tst:q000000009"]); });
  expectError("a renamed-from id that is still live", "id-reused", (f) => { f["beta.jsonl"][0].renamedFrom = ["tst:a000000002"]; });
  expectError("a renamed-from id never minted", "rename", (f, o) => { o.lock = lockOf(f).filter(id => id !== "tst:z000000001"); });
  expectError("a topic not in the syllabus", "topic", (f) => { find(f, "a000000001").syllabus.topic = "tst.alpha.nope"; });
  expectError("a topic from another chapter's file", "topic", (f) => { find(f, "a000000001").syllabus.topic = "tst.beta.one"; });
  expectError("a pack whose syllabus doesn't cover the topic (topic \"in\")", "packs", (f) => { find(f, "a000000002").packs["pk-two"] = { level: "easy" }; });
  expectError("a file with no syllabus chapter", "topic", (f) => { f["gamma.jsonl"] = []; });
  expectError("an unknown qtype", "qtype", (f) => { find(f, "a000000001").qtype = "mcq-singel"; });
  expectError("mcq-single key out of range", "key", (f) => { find(f, "a000000001").key.correct = [4]; });
  expectError("mcq-single with two keys", "key", (f) => { find(f, "a000000001").key.correct = [0, 1]; });
  expectError("mcq-multi key not ascending", "key", (f) => { find(f, "a000000002").key.correct = [2, 0]; });
  expectError("select-two with three keys", "key", (f) => { find(f, "a000000003").key.correct = [0, 1, 2]; });
  expectError("multi-blank key per blank", "key", (f) => { find(f, "a000000008").key.correct = [0]; });
  expectError("multi-blank stem markers", "content", (f) => { find(f, "a000000008").content.en.stem = "The plan was {{1}}."; });
  expectError("matrix-match rows", "key", (f) => { find(f, "a000000009").key.matrix = [[0]]; });
  expectError("quant-comparison key beyond the 4 fixed answers", "key", (f) => { find(f, "a000000007").key.correct = [4]; });
  expectError("match-list key.match disagreeing with the keyed option", "key", (f) => { find(f, "a000000006").key.correct = [1]; });
  expectError("statement-count statementsTrue out of range", "key", (f) => { find(f, "a000000005").key.statementsTrue = [0, 5]; });
  expectError("written without a rubric", "key", (f) => { find(f, "a00000000d").key = { wordLimit: 100 }; });
  expectError("a set with a key", "key", (f) => { find(f, "a00000000b").key = { correct: [0] }; });
  expectError("a key field from another qtype", "key", (f) => { find(f, "a000000001").key.answers = ["1"]; });
  expectError("a numeric answer that doesn't parse", "numeric", (f) => { find(f, "a00000000a").key.answers = ["2 mol"]; });
  expectError("a non-integer answer to an integer-type item", "numeric", (f) => { find(f, "a00000000a").key.answers = ["2.5"]; });
  expectError("a numeric answer outside its range", "numeric", (f) => { find(f, "a00000000a").key.range = [5, 9]; });
  expectError("a numeric key with neither answers nor range", "numeric", (f) => { find(f, "a00000000a").key = { tolerance: 0.1 }; });
  expectError("a KaTeX parse error", "katex", (f) => { find(f, "a000000001").content.en.explanation = "$\\frac{1}{$ oops"; });
  expectError("an mhchem error", "katex", (f) => { find(f, "a00000000a").content.en.stem = "Balance $\\ce{H2O$."; });
  expectError("an unknown TeX command", "katex", (f) => { find(f, "a000000001").content.en.options[0] = "$\\foo{4}$"; });
  expectError("\\ce outside $...$", "katex", (f) => { find(f, "a00000000a").content.en.explanation = "Water is \\ce{H2O}."; });
  expectError("an unclosed $", "katex", (f) => { find(f, "a000000001").content.en.hint = "Costs $5 each"; });
  expectError("a KaTeX error in a translation", "katex", (f) => { find(f, "a000000001").content.hi.stem = "$2 + {3$ कितना है?"; });
  expectError("duplicate options", "duplicate-option", (f) => { find(f, "a000000001").content.en.options[3] = " $5$ "; });
  expectError("duplicate statements", "duplicate-option", (f) => { find(f, "a000000005").content.en.statements[2] = "$1 < 2$"; });
  expectError("duplicate blank choices", "duplicate-option", (f) => { find(f, "a000000008").content.en.blanks[0][2] = "Bold"; });
  expectError("a duplicate stem (same question twice)", "duplicate-stem", (f, o) => {
    const x = clone(find(f, "a000000001")); x.id = "tst:a00000000x"; x.content.en.options = ["$7$", "$6$", "$5$", "$4$"]; delete x.content.hi; x.key.correct = [2]; f["alpha.jsonl"].push(x); });
  expectError("a missing explanation", "content", (f) => { delete find(f, "a000000002").content.en.explanation; });
  expectError("why with the wrong length", "content", (f) => { find(f, "a000000001").content.en.why = ["a", "b"]; });
  expectError("options on a numeric item", "options", (f) => { find(f, "a00000000a").content.en.options = ["1", "2"]; });
  expectError("an illegal review transition (draft -> approved)", "review-transition", (f) => { find(f, "a000000002").review.log = [{ from: "draft", to: "approved", by: "x", at: "2026-11-01" }]; });
  expectError("a status the log doesn't end at", "review-transition", (f) => { find(f, "a000000002").review.status = "reviewed"; });
  expectError("a log entry whose from is wrong", "review-transition", (f) => { find(f, "a000000002").review.log[1].from = "draft"; });
  expectError("solver skipped for a keyed item", "review-transition", (f) => { find(f, "a000000002").review.log = clone(APPROVED_NOSOLVE); });
  expectError("an unknown review status", "review", (f) => { find(f, "a000000002").review.status = "done"; });
  expectError("retired status without retired info", "retired", (f) => { find(f, "a00000000e").retired = null; });
  expectError("a translation with a different shape", "translation", (f) => { find(f, "a000000001").content.hi.options.pop(); });
  expectError("a translation without tr", "translation", (f) => { delete find(f, "a000000001").content.hi.tr; });
  expectError("a translation from a future rev", "translation", (f) => { find(f, "a000000001").content.hi.tr.rev = 2; });
  expectError("a level not on the pack's ladder", "packs", (f) => { find(f, "a000000001").packs["pk-one"].level = "medium-hard"; });
  expectError("an item with no packs", "packs", (f) => { find(f, "a000000002").packs = {}; });
  expectError("difficulty toughness out of 1-5", "difficulty", (f) => { find(f, "a000000002").difficulty.toughness = 6; });
  expectError("irt c outside [0, 1)", "difficulty", (f) => { find(f, "a000000002").difficulty.irt.c = 1.2; });
  expectError("a generated item without generator", "schema", (f) => { find(f, "a000000002").origin = "generated"; });
  expectError("revisions not ending at rev", "revisions", (f) => { find(f, "a000000002").revisions = [{ rev: 1, at: "2026-11-01", note: "first" }, { rev: 2, at: "2026-11-02", note: "fix" }]; });
  expectError("a child pointing at a non-set", "set", (f) => { find(f, "a00000000c").set = "tst:a000000001"; });
  expectError("a child pointing at a missing set", "set", (f) => { find(f, "a00000000c").set = "tst:a0000000zz"; });
  expectError("a figure without alt text", "fig", (f) => { find(f, "a000000002").fig = { kind: "img", src: "img/a.png" }; });
  expectError("a figure file that doesn't exist", "fig", (f) => { find(f, "a000000002").fig = { kind: "img", src: "img/missing.png", alt: "x" }; });
  expectError("a non-https source url", "provenance", (f) => { find(f, "a000000002").provenance.sources[0].url = "http://example.org"; });
  {
    // Factual banks need sources (bank rules): a "bio" copy of the fixture.
    const toBio = (f, o) => {
      o.bank = "bio";
      o.syllabus = JSON.parse(JSON.stringify(SYLLABUS).replace(/tst\./g, "bio."));
      for (const list of Object.values(f)) for (const it of list) {
        const s = JSON.stringify(it).replace(/"tst:/g, '"bio:').replace(/"tst\./g, '"bio.').replace(/"bank":"tst"/, '"bank":"bio"');
        Object.keys(it).forEach(k => delete it[k]);
        Object.assign(it, JSON.parse(s));
      }
      o.lock = lockOf(f).map(id => id.replace(/^tst:/, "bio:"));
    };
    const ok = validateEdited(toBio);
    check(ok.errors === 0, "a bio bank with sources passes", ok.issues.filter(i => i.level === "error").slice(0, 3));
    expectError("a bio item without sources", "provenance", (f, o) => { toBio(f, o); f["alpha.jsonl"][1].provenance.sources = []; });
  }
  {
    // Warnings, not errors
    const r = validateEdited((f) => { find(f, "a000000001").content.en.hint = "Use \\frac outside maths"; find(f, "a000000001").rev = 2; find(f, "a000000001").revisions = [{ rev: 1, at: "2026-11-01", note: "a" }, { rev: 2, at: "2026-11-02", note: "b" }]; });
    check(r.errors === 0 && r.issues.some(i => i.code === "katex" && i.level === "warning") && r.issues.some(i => i.code === "translation" && /stale/.test(i.msg)),
      "warnings: TeX outside $...$, stale translation (older rev)", r.issues.filter(i => i.level === "error").slice(0, 3));
  }
  {
    // --update-lock records new ids; --mint gives fresh ones
    const root = tmpRoot("lock");
    const files = fixture();
    writeBank(root, files, { lock: ["tst:z000000001"] });
    const r1 = V.validateBank("tst", { root, updateLock: true });
    const r2 = V.validateBank("tst", { root });
    check(r1.newIds.length === 16 && r2.errors === 0, "--update-lock records new ids, then the bank validates", { added: r1.newIds.length, errs: r2.issues.filter(i => i.level === "error").slice(0, 2) });
    const lockText = fs.readFileSync(path.join(root, "content", "tst", "ids.lock"), "utf8");
    check(lockText.split("\n").filter(l => /^tst:/.test(l)).join() === lockOf(files).sort().join(), "ids.lock is sorted, one id per line");
    const taken = new Set(lockOf(files));
    const minted = Array.from({ length: 50 }, () => S.mintId("tst", taken));
    check(minted.every(id => S.ID_RE("tst").test(id) && !taken.has(id)) && new Set(minted).size === 50, "mintId: fresh ids in the right format");
    // A Windows checkout (core.autocrlf) gives the lock CRLF line endings: the comments must still be stripped.
    const lockFile = path.join(root, "content", "tst", "ids.lock");
    fs.writeFileSync(lockFile, fs.readFileSync(lockFile, "utf8").replace(/\n/g, "\r\n"));
    const crlf = V.readLock(lockFile), r3 = V.validateBank("tst", { root });
    check(crlf.length === lockOf(files).length && crlf.every(id => /^tst:[a-z0-9]+$/.test(id)) && r3.errors === 0, "ids.lock with CRLF line endings: ids only, the bank validates", { first: crlf.slice(0, 3), errs: r3.issues.filter(i => i.level === "error").slice(0, 2) });
    fs.rmSync(root, { recursive: true, force: true });
  }
  {
    // --base: edits checked against a commit
    const root = tmpRoot("git");
    writeBank(root, fixture());
    const git = (...a) => execFileSync("git", ["-C", root, "-c", "user.name=t", "-c", "user.email=t@example.invalid", ...a], { stdio: "pipe" });
    git("init", "-q"); git("add", "-A"); git("commit", "-q", "-m", "base");
    const edit = (fn) => { const f = fixture(); fn(f); writeBank(root, f); return V.validateBank("tst", { root, base: "HEAD" }); };
    const has = (r, code, re) => r.issues.some(i => i.level === "error" && i.code === code && (!re || re.test(i.msg)));
    check(edit(() => {}).errors === 0, "--base: an unchanged bank passes");
    check(has(edit(f => { find(f, "a000000002").content.en.stem = "Which are odd?"; find(f, "a000000002").key.correct = [1, 3]; }), "rev", /without a new rev/), "--base: a changed question without a new rev");
    check(has(edit(f => { const it = find(f, "a000000002"); it.key.correct = [1, 3]; it.rev = 2; it.revisions = [{ rev: 2, at: "2026-11-05", note: "fix" }]; }), "rev", /resetProgress/), "--base: a changed key without resetProgress");
    check(has(edit(f => { const it = find(f, "a000000002"); it.key.correct = [1, 3]; it.rev = 2; it.revisions = [{ rev: 2, at: "2026-11-05", note: "fix", resetProgress: true }]; }), "review-transition", /approved item was edited/), "--base: an approved item edited without going back through review");
    {
      const r = edit(f => { const it = find(f, "a000000002"); it.key.correct = [1, 3]; it.rev = 2; it.revisions = [{ rev: 2, at: "2026-11-05", note: "fix", resetProgress: true }];
        it.review = { status: "draft", log: clone(APPROVED).concat([{ from: "approved", to: "draft", by: "author", at: "2026-11-05" }]) }; });
      check(r.errors === 0, "--base: a proper fix (rev, resetProgress, back to draft) passes", r.issues.filter(i => i.level === "error").slice(0, 3));
    }
    check(has(edit(f => { find(f, "a000000002").review.log[0].by = "someone else"; }), "review-transition", /rewritten/), "--base: a rewritten review log");
    check(has(edit(f => { find(f, "a000000002").rev = 0; }), "rev", /went down/) || has(edit(f => { find(f, "a000000002").rev = 0; }), "schema"), "--base: rev going down");
    check(has(edit(f => { f["alpha.jsonl"] = f["alpha.jsonl"].filter(i => i.id !== "tst:a000000003"); }), "id-vanished"), "--base: a deleted item");
    fs.rmSync(root, { recursive: true, force: true });
  }

  // ── Option order: build-time shuffle, key remapping, fixedOrder, cue warnings ──
  {
    const texts = ["the river flooded the valley", "the harvest failed twice", "the council raised taxes", "merchants left the town", "a new road opened"];
    const textItem = (id, extra = {}) => item(id, "mcq-single", { stem: "What happened first, according to the passage?", options: texts.slice(0, 4), explanation: "The passage opens with the flood.", why: ["", "Later.", "Not stated.", "Happened last."] }, { correct: [0] }, extra);
    // Determinism and stability
    const p1 = S.permutation(5, "tst:abc"), p2 = S.permutation(5, "tst:abc");
    check(JSON.stringify(p1) === JSON.stringify(p2) && p1.slice().sort().join() === "0,1,2,3,4", "order: the permutation is deterministic and a permutation", p1);
    const base = textItem("o000000001");
    const s1 = S.shuffleItem(base), s2 = S.shuffleItem(clone(base));
    check(JSON.stringify(s1) === JSON.stringify(s2) && JSON.stringify(base) === JSON.stringify(textItem("o000000001")), "order: shuffleItem is deterministic and doesn't change its input");
    const rev2 = textItem("o000000001", { rev: 2, revisions: [{ rev: 2, at: "2026-11-10", note: "explanation reworded" }] });
    rev2.content.en.explanation = "The flood comes first in the passage."; rev2.content.en.stem = "Which event came first?";
    check(JSON.stringify(S.shuffleItem(rev2).content.en.options) === JSON.stringify(s1.content.en.options), "order: a revision that doesn't touch the options keeps the shipped order");
    const typo = textItem("o000000001"); typo.content.en.options[2] = "the council raised its taxes";
    check(JSON.stringify(S.optionOrder(typo).options) === JSON.stringify(S.optionOrder(base).options), "order: rewording an option (same count) keeps the permutation");
    // Spread over many ids: the written key position (always A) no longer shows.
    const pos = [0, 0, 0, 0];
    let identity = 0;
    for (let i = 0; i < 400; i++) { const it = textItem("p" + String(i).padStart(9, "0")); const sh = S.shuffleItem(it); pos[sh.key.correct[0]]++; if (S.optionOrder(it).options.join() === "0,1,2,3") identity++; }
    check(pos.every(c => c >= 70 && c <= 130) && identity < 40, "order: over 400 ids a key always written as A ships at A/B/C/D about equally", { pos, identity });
    // Key remapping for every qtype in the fixture, plus a translated text item
    const tItem = textItem("o000000002");
    tItem.content.hi = { stem: "पहले क्या हुआ?", options: ["नदी में बाढ़ आई", "फसल दो बार खराब हुई", "परिषद ने कर बढ़ाए", "व्यापारी चले गए"], explanation: "बाढ़ पहले।", why: ["", "बाद में।", "नहीं कहा गया।", "अंत में।"], tr: { status: "reviewed", rev: 1 } };
    const sel5 = item("o000000003", "select-two", { stem: "Pick the two words closest to brave.", options: ["valiant", "timid", "intrepid", "weary", "placid", "frugal"], explanation: "Valiant and intrepid both mean brave.", why: ["", "The opposite.", "", "Tired.", "Calm.", "Thrifty."] }, { correct: [0, 2] });
    const mm = item("o000000004", "mcq-multi", { stem: "Which are mammals?", options: ["whale", "shark", "bat", "trout", "eel"], explanation: "Whales and bats are mammals." }, { correct: [0, 2] });
    const ml = item("o000000005", "match-list", { stem: "Match the lists.", listI: ["Force", "Energy", "Power"], listII: ["watt", "joule", "newton"], options: ["A-III, B-II, C-I", "A-I, B-II, C-III", "A-II, B-III, C-I", "A-III, B-I, C-II"], explanation: "Force is in newtons, energy in joules and power in watts." }, { correct: [0], match: [2, 1, 0] });
    const mb = item("o000000006", "multi-blank", { stem: "The critic was {{1}} at first but {{2}} by the end.", blanks: [["skeptical", "elated", "indifferent"], ["won over", "bored", "unmoved"]], explanation: "A doubtful critic who changes his mind: skeptical, then won over." }, { correct: [0, 0] });
    const all = Object.values(fixture()).flat().concat([tItem, sel5, mm, ml, mb]);
    const bad = [];
    const syl = S.readSyllabus(SYLLABUS);
    for (const it of all) {
      const sh = S.shuffleItem(it), ord = S.optionOrder(it);
      const en = it.content.en, she = sh.content.en;
      if (Array.isArray(en.options) && it.key && Array.isArray(it.key.correct)) {
        const want = it.key.correct.map(i => en.options[i]).sort().join("|"), got = sh.key.correct.map(i => she.options[i]).sort().join("|");
        if (want !== got) bad.push([it.id, "key text", want, got]);
        if (en.options.slice().sort().join("|") !== she.options.slice().sort().join("|")) bad.push([it.id, "options lost"]);
        if (en.why && en.options.some((o, i) => she.why[she.options.indexOf(o)] !== en.why[i])) bad.push([it.id, "why not aligned"]);
        for (const lang of Object.keys(it.content).filter(l => l !== "en")) if (it.content[lang].options.some((o, i) => sh.content[lang].options[ord.options.indexOf(i)] !== o)) bad.push([it.id, lang + " options not in the same order"]);
        for (let i = 1; i < sh.key.correct.length; i++) if (sh.key.correct[i] <= sh.key.correct[i - 1]) bad.push([it.id, "key not ascending"]);
      }
      if (Array.isArray(en.blanks)) en.blanks.forEach((b, j) => { if (she.blanks[j][sh.key.correct[j]] !== b[it.key.correct[j]]) bad.push([it.id, "blank " + j]); });
      if (it.key && it.key.match && JSON.stringify(sh.key.match) !== JSON.stringify(it.key.match)) bad.push([it.id, "match changed"]);
      if (it.key && it.key.matrix && JSON.stringify(sh.key.matrix) !== JSON.stringify(it.key.matrix)) bad.push([it.id, "matrix changed"]);
      const errs = S.validateItem(sh, { bank: "tst", topics: syl.topicChapter, topicPacks: syl.topicPacks, ladders: { "pk-one": ["easy", "medium", "hard"] }, checkMath: false }).filter(i => i.level === "error");
      if (errs.length) bad.push([it.id, "shipped copy invalid", errs.slice(0, 2)]);
    }
    check(bad.length === 0, "order: every qtype's key (single, multi, select-two, match-list with key.match, blanks), why and translations follow the shuffle; the shipped copy still validates", bad.slice(0, 5));
    const moved = [tItem, sel5, mm, ml].filter(it => S.optionOrder(it).options.join() !== S.optionOrder(it).options.slice().sort().join());
    check(moved.length >= 3 && S.optionOrder(mb).blanks.length === 2 && S.optionOrder(mb).mode === "shuffle", "order: text options and each blank are shuffled", moved.map(i => i.id));
    check(JSON.stringify(S.permutation(3, mb.id + "#0")) === JSON.stringify(S.optionOrder(mb).blanks[0]) && JSON.stringify(S.permutation(3, mb.id + "#1")) === JSON.stringify(S.optionOrder(mb).blanks[1]), "order: each blank is seeded by the id and its index");
    // Exemptions
    const fx = (it) => S.optionOrder(it);
    const ar = find(fixture(), "a000000004"), sc = find(fixture(), "a000000005"), qc = find(fixture(), "a000000007"), mx = find(fixture(), "a000000009");
    check(fx(ar).mode === "fixed" && fx(ar).options.join() === "0,1,2,3" && fx(sc).mode === "fixed" && fx(sc).options.join() === "0,1,2,3", "order: assertion-reason and statement-count keep their standard order by default");
    check(fx({ ...ar, fixedOrder: false }).mode === "shuffle", "order: fixedOrder: false shuffles an assertion-reason item");
    check(fx(qc).mode === "fixed" && !fx(qc).options && S.shuffleItem(qc) === qc && S.shuffleItem(mx) === mx, "order: quant comparison (fixed answers) and matrix-match (labelled rows/cols) are never moved");
    check(fx(textItem("o000000001", { fixedOrder: true })).options.join() === "0,1,2,3" && S.shuffleItem(textItem("o000000001", { fixedOrder: true })).key.correct[0] === 0, "order: fixedOrder: true keeps the written order");
    const num = item("o000000007", "mcq-single", { stem: "What is $5 \\times 2$?", options: ["$12$", "$-\\frac{1}{2}$", "$10$", "$2\\sqrt{3}$"], explanation: "$5 \\times 2 = 10$." }, { correct: [2] });
    const nsh = S.shuffleItem(num);
    check(fx(num).mode === "ascending" && nsh.content.en.options.join() === "$-\\frac{1}{2}$,$2\\sqrt{3}$,$10$,$12$" && nsh.content.en.options[nsh.key.correct[0]] === "$10$", "order: numeric options (fractions, roots) ship ascending whatever the written order, key remapped", nsh.content.en.options);
    check(fx({ ...num, fixedOrder: false }).mode === "shuffle" && fx(item("x", "mcq-single", { options: ["$4$ km", "$2$ km", "$3$ m"] }, {})).mode === "shuffle", "order: fixedOrder: false, or mixed units, shuffle numbers");
    check(JSON.stringify(S.choiceValue("\\$1,200")) === JSON.stringify({ pre: "¤", v: 1200, suf: "" }) && S.choiceValue("35\\%").suf === "\\%" && S.choiceValue("$x + 1$") === null && Math.abs(S.choiceValue("$1.5 \\times 10^{-3}$").v - 0.0015) < 1e-12, "order: choiceValue reads currency, percent, scientific notation; not algebra");
    expectError('fixedOrder "ascending" on text options', "order", (f) => { find(f, "a000000003").fixedOrder = "ascending"; });
    expectError("fixedOrder on a numeric item", "order", (f) => { find(f, "a00000000a").fixedOrder = true; });
    expectError("fixedOrder with a bad value", "order", (f) => { find(f, "a000000003").fixedOrder = "yes"; });
    expectError("fixedOrder: false on quant comparison", "order", (f) => { find(f, "a000000007").fixedOrder = false; });
    expectError('"all of the above" in a shuffled item', "order-dependent", (f) => { find(f, "a000000003").content.en.options[4] = "all of the above"; });
    expectError('"both A and B" in a shuffled item', "order-dependent", (f) => { find(f, "a000000003").content.en.options[4] = "Both A and B"; });
    {
      const r = validateEdited((f) => { const it = find(f, "a000000003"); it.content.en.options[4] = "all of the above"; it.fixedOrder = true; find(f, "a000000007").fixedOrder = true; });
      check(r.errors === 0, "order: fixedOrder: true allows order-dependent options; fixedOrder: true on quant comparison is accepted", r.issues.filter(i => i.level === "error").slice(0, 3));
    }
    // Per-item cue warnings
    const warns = (r, code) => r.issues.filter(i => i.code === code);
    {
      const r = validateEdited((f) => { find(f, "a000000003").content.en.explanation = "Choice (A) and option C are the synonyms."; find(f, "a000000003").content.en.why = ["", "Opposite of (A).", "", "", ""]; });
      const w = warns(r, "cue-letter");
      check(w.length === 2 && w.every(i => i.level === "warning") && r.errors === 0, "cue-letter: letter references in an explanation and a why are warnings", w);
      const r2 = validateEdited((f) => { const it = find(f, "a000000003"); it.content.en.explanation = "Choice (A) and option C are the synonyms."; it.fixedOrder = true; find(f, "a000000004").content.en.explanation = "So option (A) is correct."; });
      check(warns(r2, "cue-letter").length === 0, "cue-letter: not for fixedOrder items or standard-order assertion-reason", warns(r2, "cue-letter"));
      const r3 = validateEdited((f) => { const it = find(f, "a000000006"); it.content.en.explanation = "(A) force goes with (II) newton, so A-II, B-I."; });
      const r4 = validateEdited((f) => { const it = find(f, "a000000006"); it.content.en.explanation = "Option A gives A-II, B-I."; });
      check(warns(r3, "cue-letter").length === 0 && warns(r4, "cue-letter").length === 1, "cue-letter: match-list List I labels are fine; \"Option A\" is not");
      check(/^(the )?answer is B$/.test(S.letterRefs("Then $f(A) = 2$ and the answer is B.").join()) && S.letterRefs("Statement (B) in the stem").join() === "(B)" && S.letterRefs("Option 2 is wrong").length === 1, "letterRefs: maths ignored; (B), answer is B, option 2 found");
    }
    {
      const r = validateEdited((f) => { const it = find(f, "a000000001"); it.content.en.options = ["a short one here", "the clearly much longer and far more qualified key option", "another short one", "a short distractor"]; delete it.content.hi; delete it.content.en.why; });
      check(warns(r, "cue-longest").some(i => i.id === "tst:a000000001" && i.level === "warning"), "cue-longest: a key over 30% longer than every distractor", warns(r, "cue-longest"));
    }
    // Bank-level cue warnings: a small bank per pattern
    const bankOf = (items) => { const root = tmpRoot("cue"); writeBank(root, { "alpha.jsonl": items }, { lock: items.map(i => i.id) }); return root; };
    const run = (items, strict) => { const root = bankOf(items); const r = V.validateBank("tst", { root, strict }); fs.rmSync(root, { recursive: true, force: true }); return r; };
    const ids = (pfx, n) => Array.from({ length: n }, (_, i) => pfx + String(i).padStart(10 - pfx.length, "0"));
    {
      const arItems = ids("ar", 20).map((id, i) => item(id, "assertion-reason", { stem: "Choose.", assertion: "Assertion number " + i + " holds.", reason: "Reason " + i + ".", options: opts4("AR"), explanation: "Both true." }, { correct: [0] }));
      const r = run(arItems);
      check(warns(r, "cue-position").length >= 1 && r.errors === 0 && r.cues.bank.groups["fixed:assertion-reason/4"].shipped.join() === "20,0,0,0", "cue-position: 20 assertion-reason keys all A (fixed order) is reported and warned", warns(r, "cue-position").map(i => i.msg));
      const rs = run(arItems, true);
      check(rs.issues.some(i => i.code === "cue-position" && i.level === "error" && /--strict/.test(i.msg)) && rs.errors > 0, "--strict: cue warnings become errors");
      const txt = ids("tx", 20).map((id, i) => item(id, "mcq-single", { stem: "Question " + i + "?", options: ["first choice " + i, "second choice " + i, "third choice " + i, "fourth choice " + i], explanation: "Because." }, { correct: [1] }));
      const rt = run(txt);
      const g = rt.cues.bank.groups["single/4"];
      check(g.written.join() === "0,20,0,0" && g.shipped[1] < 20 && warns(rt, "cue-position").length === 0, "cue stats: keys always written as B are reported as written and spread when shipped; no warning", g);
    }
    {
      const qcs = ids("qc", 21).map((id, i) => item(id, "quant-comparison", { quantityA: "$" + i + "$", quantityB: "$" + (i + 1) + "$", explanation: "Compare." }, { correct: [i < 9 ? 0 : i < 14 ? 1 : i < 19 ? 2 : 3] }));
      const r = run(qcs);
      check(warns(r, "cue-balance").some(i => /quant-comparison/.test(i.msg) && /under-used D/.test(i.msg)), "cue-balance: quant comparison A 9 / B 5 / C 5 / D 2 warns that D is under-used", warns(r, "cue-balance").map(i => i.msg));
    }
    {
      const mms = ids("mm", 6).map((id, i) => item(id, "mcq-multi", { stem: "Which of these hold for case " + i + "?", options: ["alpha " + i, "beta " + i, "gamma " + i, "delta " + i, "epsilon " + i], explanation: "Three hold." }, { correct: [0, 2, 4] }));
      const r = run(mms);
      check(warns(r, "cue-count").filter(i => !i.file).length === 1 && r.cues.bank.keyCounts["5"]["3"] === 6, "cue-count: 6 of 6 select-all items with exactly 3 keys", warns(r, "cue-count").map(i => i.msg));
      mms[0].key.correct = [1]; mms[1].key.correct = [0, 1]; mms[2].key.correct = [0, 1, 2, 3];
      check(warns(run(mms), "cue-count").length === 0, "cue-count: varied key counts pass");
    }
    {
      const gen = (id, i, distractors) => item(id, "mcq-single", { stem: "Compute value " + i + ".", options: ["$" + (10 + i) + "$"].concat(distractors(10 + i).map(v => "$" + v + "$")), explanation: "It is " + (10 + i) + "." }, { correct: [0] },
        { origin: "generated", generator: { name: "tst-gen", seed: i, template: "t1" } });
      const r = run(ids("gn", 4).map((id, i) => gen(id, i, (k) => [k + 1, k + 2, k + 3])));
      check(warns(r, "cue-rank").some(i => /tst-gen\/t1/.test(i.msg) && /smallest/.test(i.msg)), "cue-rank: a generator whose distractors are all larger puts the key first once sorted", warns(r, "cue-rank").map(i => i.msg));
      check(warns(run(ids("gn", 4).map((id, i) => gen(id, i, (k) => i % 2 ? [k - 1, k + 1, k + 2] : [k - 2, k - 1, k + 1]))), "cue-rank").length === 0, "cue-rank: distractors straddling the key pass");
    }
    {
      const mls = ids("ml", 6).map((id, i) => item(id, "match-list", { stem: "Match set " + i + ".", listI: ["p" + i, "q" + i, "r" + i, "s" + i], listII: ["w" + i, "x" + i, "y" + i, "z" + i],
        options: ["A-III, B-IV, C-I, D-II", "A-I, B-II, C-III, D-IV", "A-II, B-I, C-IV, D-III", "A-IV, B-III, C-II, D-I"], explanation: "By definition." }, { correct: [0], match: [2, 3, 0, 1] }));
      const r = run(mls);
      check(warns(r, "cue-match").length === 1 && /A-3 B-4 C-1 D-2/.test(warns(r, "cue-match")[0].msg), "cue-match: the same keyed matching in 6 of 6 match-list items", warns(r, "cue-match").map(i => i.msg));
    }
    {
      const long = ids("lg", 6).map((id, i) => item(id, "mcq-single", { stem: "Which is supported, case " + i + "?", options: ["a brief option", "the key, which is noticeably the longest here " + i, "another brief one", "short again"], explanation: "Because." }, { correct: [1] }));
      const r = run(long);
      check(warns(r, "cue-longest").some(i => !i.id && /6 of 6/.test(i.msg)), "cue-longest: the key is the longest option in over 40% of a bank's single-answer items", warns(r, "cue-longest").filter(i => !i.id).map(i => i.msg));
      const out = V.format(r);
      check(/answer cues/.test(out) && /single-answer \(4 options\), 6 key\(s\): shipped/.test(out) && /key is the longest option: 6 of 6/.test(out), "validator report prints the key-position distribution and the longest-key rate");
    }
    // Structural cues the auditor found (reports/content/2026-11-13-*-audit.md):
    // match-list consensus, statement-subset majority, more letter forms, {,} numbers.
    {
      const ml = (id, options, k) => item(id, "match-list", { stem: "Match the organelles " + id + ".", listI: ["p", "q", "r", "s"], listII: ["w", "x", "y", "z"], options, explanation: "By definition." },
        { correct: [k], match: S.parseMatchOption(options[k], 4) });
      const oneSwap = ml("cc00000001", ["A-I, B-II, C-III, D-IV", "A-II, B-I, C-III, D-IV", "A-I, B-III, C-II, D-IV", "A-I, B-II, C-IV, D-III"], 0);
      const modalOnly = ml("cc00000002", ["A-I, B-II, C-III, D-IV", "A-II, B-III, C-IV, D-I", "A-I, B-IV, C-III, D-II", "A-III, B-II, C-I, D-IV"], 0);
      const swapOnly = ml("cc00000003", ["A-I, B-II, C-III, D-IV", "A-II, B-I, C-III, D-IV", "A-III, B-II, C-I, D-IV", "A-IV, B-II, C-III, D-I"], 0);
      const balanced = ml("cc00000004", ["A-I, B-II, C-III, D-IV", "A-II, B-I, C-IV, D-III", "A-I, B-II, C-IV, D-III", "A-II, B-I, C-III, D-IV"], 0);
      const r = run([oneSwap, modalOnly, swapOnly, balanced]);
      const w = warns(r, "cue-consensus");
      const at = (id) => w.find(i => i.id === "tst:" + id);
      check(w.length === 3 && w.every(i => i.level === "warning") && /consensus/.test(at("cc00000001").msg) && /one pair/.test(at("cc00000001").msg),
        "cue-consensus: a match-list key whose distractors are each one swap from it is the modal option (both reasons named)", w.map(i => i.id + " " + i.msg));
      check(/consensus/.test(at("cc00000002").msg) && !/one pair/.test(at("cc00000002").msg) && /one pair/.test(at("cc00000003").msg) && !/consensus/.test(at("cc00000003").msg) && !at("cc00000004"),
        "cue-consensus: modal key alone, one-swap distractors alone, and no warning when distractors share wrong pairings (tied votes)");
      const rs = run([oneSwap], true);
      check(rs.issues.some(i => i.code === "cue-consensus" && i.level === "error" && /--strict/.test(i.msg)), "--strict: cue-consensus is an error");
    }
    {
      const sc = (id, statements, options, k, extra) => item(id, "statement-count", { stem: "Which of the statements are correct?", statements, options, explanation: "Check each." }, { correct: [k] }, extra);
      const five = ["first fact", "second fact", "third fact", "fourth fact", "fifth fact"];
      const majority = sc("cs00000001", five, ["1, 3 and 4 only", "1, 2 and 3 only", "2, 4 and 5 only", "1, 3, 4 and 5 only"], 0);
      const even = sc("cs00000002", five, ["1, 3 and 4 only", "2 and 5 only", "1, 2 and 4 only", "3, 4 and 5 only"], 0);
      const twoWay = item("cs00000003", "mcq-single", { stem: "Consider the following statements:\n1. One fact.\n2. Another fact.\nWhich of the statements given above is/are correct?", options: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], explanation: "Both hold." }, { correct: [2] }, { fixedOrder: true });
      const upsc = item("cs00000004", "mcq-single", { stem: "Consider the following statements:\n1. One fact.\n2. Another fact.\n3. A third fact.\nWhich of the statements given above are correct?", options: ["1 only", "1 and 2 only", "2 and 3 only", "1, 2 and 3"], explanation: "The first two hold." }, { correct: [1] });
      const lettered = sc("cs00000005", five, ["A, C and D only", "A, B and E only", "B, D and E only", "C and E only"], 0);
      const r = run([majority, even, twoWay, upsc, lettered]);
      const w = warns(r, "cue-subset");
      check(w.length === 2 && w.some(i => i.id === "tst:cs00000001" && /1, 3, 4/.test(i.msg)) && w.some(i => i.id === "tst:cs00000004") && w.every(i => i.level === "warning"),
        "cue-subset: the statements in more than half the options are the key's (statement-count, and UPSC-style mcq-single with stem statements)", w.map(i => i.id + " " + i.msg));
      check(!w.some(i => /cs0000000[235]/.test(i.id)), "cue-subset: no warning for balanced options or the 1 only / 2 only / Both / Neither list");
      check(warns(r, "statement-label").length === 1 && warns(r, "statement-label")[0].id === "tst:cs00000005" && warns(r, "statement-label")[0].level === "warning" && r.errors === 0,
        "statement-label: lettered statements in combination options are a warning (convert to 1, 2, 3)", warns(r, "statement-label"));
      const bad = run([sc("cs00000006", five, ["1, 3 and 6 only", "1, 2 and 3 only", "2, 4 and 5 only", "3 and 4 only"], 0),
        item("cs00000007", "mcq-single", { stem: "Consider the following statements:\n1. One fact.\n2. Another fact.\n3. A third fact.\nWhich are correct?", options: ["1 only", "1 and 4 only", "2 and 3 only", "1, 2 and 3"], explanation: "Only the first." }, { correct: [0] })]);
      const be = bad.issues.filter(i => i.code === "statement-label" && i.level === "error");
      check(be.length === 2 && be.some(i => /"6"/.test(i.msg)) && be.some(i => /"4"/.test(i.msg)), "statement-label: an option naming a statement that doesn't exist is an error", bad.issues.filter(i => i.code === "statement-label"));
      check(JSON.stringify(S.parseCombination("A, B, C and D only")) === '["A","B","C","D"]' && JSON.stringify(S.parseCombination("Neither 1 nor 2")) === "[]" && S.parseCombination("Only two") === null &&
        JSON.stringify(S.parseCombination("(i) and (iii) only")) === '["i","iii"]' && JSON.stringify(S.parseCombination("All of them", ["1", "2"])) === '["1","2"]',
        "parseCombination: lists with and/only, Both/Neither, roman labels; count options are not combinations");
    }
    {
      // gre-v:f42gxnnvud as written in batch 1: "A: ...", "B: ...", "C is wrong" in a shuffled select-all item.
      const f42 = "A: the passage says that because songs are learned from older males, 'a failure to observe lengthening in the first season or two would prove little'. B: the noise hypothesis predicts lengthening after the closure. C is wrong: the passage already states that density rose.";
      check(JSON.stringify(S.letterRefs(f42, "mcq-multi")) === '["A:","B:","C is wrong"]', "letterRefs: the \"A:\" list form and \"C is wrong\" (gre-v:f42gxnnvud)", S.letterRefs(f42, "mcq-multi"));
      check(S.letterRefs("So (ii) is correct and (B) fails.", "mcq-single").join("|") === "(B)|So (ii) is correct" && S.letterRefs("Hence (2) is right.", "mcq-single").length === 1,
        "letterRefs: \"(ii) is correct\", \"(2) is right\" in a clause");
      const none = [["Statement A is wrong; vitamin A is correct; Quantity B: 5.", "mcq-single"], ["A is true but R is false; so A: holds.", "assertion-reason"], ["A: force goes with newton. C is wrong.", "match-list"],
        ["Blank (i): bold. (ii) is correct.", "multi-blank"], ["Then $A: x \\to y$ and $C$ is wrong.", "mcq-single"], ["1 is false, so 3 is correct.", "mcq-single"]];
      check(none.every(([t, q]) => S.letterRefs(t, q).length === 0), "letterRefs: no hit on named statements, Assertion/Reason, List I labels, multi-blank (i)/(ii), maths or bare numbers", none.map(([t, q]) => S.letterRefs(t, q)));
      check(S.letterRefs("B is false and C: true.", "statement-count", ["1", "2", "3", "A", "B", "C"]).length === 0 && S.letterRefs("A: true. D is false.", "mcq-single", ["A", "B"]).join() === "D is false",
        "letterRefs: the item's statement labels are excluded, other letters still count");
      const r = validateEdited((f) => { const it = find(f, "a000000003"); it.content.en.explanation = f42; delete it.content.hi; });
      check(warns(r, "cue-letter").some(i => i.id === "tst:a000000003" && /"A:"/.test(i.msg)), "cue-letter: the validator warns on the f42gxnnvud form", warns(r, "cue-letter"));
      const r2 = validateEdited((f) => { const it = find(f, "a000000003"); it.content.en.stem = "Which are true?\n1. Large means big.\n2. Huge means big.\n3. Tiny means big."; it.content.en.explanation = "Statement 1 holds, so (2) is also correct; (3) is wrong."; delete it.content.hi; });
      check(warns(r2, "cue-letter").length === 0, "cue-letter: numbered stem statements referred to by number are fine", warns(r2, "cue-letter"));
    }
    {
      const v = S.choiceValue("$3{,}050\\ \\text{mL}$");
      check(v && v.v === 3050 && v.suf === "mL" && S.choiceValue("$1{,}00{,}000$").v === 100000, "choiceValue: TeX {,} thousands separators (and Indian grouping) read as numbers; \\text{unit} is the unit", v);
      const ml = item("cv00000001", "mcq-single", { stem: "Total volume?", options: ["$3{,}050\\ \\text{mL}$", "$950\\ \\text{mL}$", "$2{,}100\\ \\text{mL}$", "$1{,}200\\ \\text{mL}$"], explanation: "Add." }, { correct: [0] });
      const o = S.optionOrder(ml);
      check(o.mode === "ascending" && o.options.join() === "1,3,2,0", "order: options written with {,} sort ascending instead of shuffling", o);
      const dg = ["$90^\\circ$", "$180^{\\circ}$", "$120^\\circ$", "$60°$"].map(S.choiceValue);
      check(dg.every(x => x && x.suf === "°") && dg.map(x => x.v).join() === "90,180,120,60" && S.choiceValue("$x^\\circ$") === null,
        "choiceValue: degrees ($120^\\circ$, ^{\\circ}, °) read as numbers with the unit °", dg);
      const deg = item("cv00000002", "mcq-single", { stem: "Angle?", options: ["$90^\\circ$", "$180^\\circ$", "$120^\\circ$", "$60^\\circ$"], explanation: "Cosine rule." }, { correct: [2] });
      const od = S.optionOrder(deg);
      check(od.mode === "ascending" && od.options.join() === "3,0,2,1", "order: degree options sort ascending instead of shuffling", od);
    }
    // cue-rank seed sweep (--sweep): the generator's own sample() over many seeds
    {
      const F = V.sweepFaults;
      check(F([0, 0, 312, 188]).some(f => /never.*the smallest, value number 2/.test(f)) && F([0, 0, 312, 188]).some(f => /100% of keys are value number 3 or the largest/.test(f)) &&
        F([0, 500, 0, 0]).some(f => /value number 2 in 100%/.test(f)) && F([118, 85, 228, 69]).length === 0 && F([0, 0, 2, 1]).length === 0,
        "sweepFaults: never-taken ranks, two adjacent ranks over 90%, one rank 75%+; balanced counts and tiny samples pass", [F([0, 0, 312, 188]), F([118, 85, 228, 69])]);
      const root = tmpRoot("sw");
      const gen = (id, tpl, seed, vals, k) => item(id, "mcq-single", { stem: "Compute case " + id + ".", options: vals.map(v => "$" + v + "$"), explanation: "It is " + vals[k] + "." }, { correct: [k] },
        { origin: "generated", generator: { name: "tst-sw", seed, template: tpl } });
      // Items: the key's rank differs between the two items of each template, so the item-based rule is silent.
      const items = [gen("sw00000001", "low", 1, [5, 6, 7, 8], 0), gen("sw00000002", "low", 2, [5, 6, 7, 8], 1), gen("sw00000003", "even", 1, [5, 6, 7, 8], 2), gen("sw00000004", "even", 2, [5, 6, 7, 8], 3)];
      writeBank(root, { "alpha.jsonl": items }, { lock: items.map(i => i.id) });
      fs.mkdirSync(path.join(root, "content", "tst", "generators"));
      // "low" puts the key in the bottom two ranks; "even" rotates it through all four.
      fs.writeFileSync(path.join(root, "content", "tst", "generators", "g.js"), `"use strict";
function sample(name, template, seed) {
  if (name !== "tst-sw") return null;
  if (seed % 7 === 0) return null;   // a rejected seed
  const k = 10 + seed, r = template === "low" ? seed % 2 : seed % 4;
  const vals = [k - r, k - r + 1, k - r + 2, k - r + 3];
  return { options: vals.map(v => "$" + v + "$").reverse(), correct: 3 - r };
}
module.exports = { sample };
`);
      const plain = V.validateBank("tst", { root });
      check(warns(plain, "cue-rank").length === 0, "cue-rank: without --sweep, two items per template at different ranks pass", warns(plain, "cue-rank"));
      const sw = V.validateBank("tst", { root, sweep: 200 });
      const w = warns(sw, "cue-rank");
      check(w.length === 1 && /tst-sw\/low/.test(w[0].msg) && /never/.test(w[0].msg) && /seeds 1-200/.test(w[0].msg) && sw.cues.sweep["tst-sw/low"].skipped === 28 && sw.cues.sweep["tst-sw/even"].n === 172,
        "cue-rank --sweep: a template whose key is never in the top two ranks warns (the generator's sample() interface, rejected seeds skipped)", w.map(i => i.msg));
      check(V.validateBank("tst", { root, sweep: 200, strict: true }).issues.some(i => i.code === "cue-rank" && i.level === "error"), "--strict --sweep: the sweep's cue-rank is an error");
      fs.rmSync(root, { recursive: true, force: true });
      // Per question: two questions in one template, each confined to two ranks, pool to an even spread.
      {
        const root2 = tmpRoot("swq");
        const qi = [gen("sq00000001", "mix", 1, [5, 6, 7, 8], 0), gen("sq00000002", "mix", 2, [5, 6, 7, 8], 3), gen("sq00000003", "stemq", 1, [5, 6, 7, 8], 1), gen("sq00000004", "stemq", 2, [5, 6, 7, 8], 2), gen("sq00000005", "many", 1, [5, 6, 7, 8], 2)];
        writeBank(root2, { "alpha.jsonl": qi }, { lock: qi.map(i => i.id) });
        fs.mkdirSync(path.join(root2, "content", "tst", "generators"));
        // "mix" names its question in variant; "stemq" only in the stem (numbers differ per seed);
        // "many" asks a different question every seed (not question types: pooled only).
        fs.writeFileSync(path.join(root2, "content", "tst", "generators", "g.js"), `"use strict";
function sample(name, template, seed) {
  if (name !== "tst-sw") return null;
  const low = seed % 2 === 0, r = low ? (seed >> 1) % 2 : 2 + (seed >> 1) % 2;
  const k = 10 + seed, vals = [k - r, k - r + 1, k - r + 2, k - r + 3];
  const out = { options: vals.map(v => "$" + v + "$"), correct: r };
  if (template === "mix") out.variant = low ? "range" : "height";
  else if (template === "stemq") out.stem = "A ball is thrown at $" + seed + "\\\\ \\\\text{m s}^{-1}$ from " + (seed % 5) + " m up. " + (low ? "How far does it go?" : "How high does it go?");
  else out.stem = "Case " + seed + ". Which is part " + String.fromCharCode(65 + seed % 20) + " of the set?";
  return out;
}
module.exports = { sample };
`);
        const G0 = require(path.join(ROOT, "tools", "generator-sweep.js"));
        const sq = V.validateBank("tst", { root: root2, sweep: 200 });
        const wq = warns(sq, "cue-rank"), x = sq.cues.sweep;
        check(Object.keys(x["tst-sw/mix"].variants).join() === "height,range" && x["tst-sw/mix"].variants.range.n === 100 && x["tst-sw/stemq"].variants && Object.keys(x["tst-sw/stemq"].variants).length === 2 && x["tst-sw/many"].variants === null,
          "generator-sweep: draws counted per question (sample's variant, else the stem's question sentence with numbers blanked); a question per seed is not split", Object.fromEntries(Object.entries(x).map(([f, y]) => [f, y.variants && Object.keys(y.variants)])));
        const per = (fam, q) => wq.filter(i => i.msg.includes(`generator ${fam}, question "${q}"`) && /never/.test(i.msg));
        check(wq.every(i => / question "/.test(i.msg)) && per("tst-sw/mix", "range").length === 1 && per("tst-sw/mix", "height").length === 1 && per("tst-sw/stemq", "How far does it go?").length === 1 && per("tst-sw/stemq", "How high does it go?").length === 1 && wq.length === 4,
          "cue-rank --sweep: each question confined to two ranks warns although the template pooled is even", wq.map(i => i.msg));
        check(G0.questionOf("A stone at $12\\ \\text{m}$ falls 3.5 m. Take $g = 10$. What is its speed, in $\\text{m s}^{-1}$, after 2 s?") === "What is its speed, in #, after # s?", "questionOf: the last question sentence, maths and numbers blanked");
        fs.rmSync(root2, { recursive: true, force: true });
      }
      const G = require(path.join(ROOT, "tools", "generator-sweep.js"));
      const real = ["chem", "csat", "bio", "phy", "math-in", "gre-q"].filter(b => fs.existsSync(path.join(ROOT, "content", b, "generators")));
      check(real.every(b => typeof G.samplerFor(path.join(ROOT, "content", b), b) === "function"), "generator-sweep: every repo generator bank has a sampler", real);
    }
    // cue-structure (--sweep): equation options where a shared coefficient singles out the key
    // (math-in quad-shift-roots v1, reports/content/2026-11-13-math-in-batch1-audit.md)
    {
      const C = require(path.join(ROOT, "tools", "structure-cue.js"));
      const t = C.optionTerms("$x^2 - 5x + 6 = 0$");
      check(t && t.get("x^2") === 1 && t.get("x") === -5 && t.get("1") === 6 && t.get("=1") === 0 && C.optionTerms("$y^2 + \\dfrac{3}{2}y - 1 = 0$").get("y") === 1.5 &&
        C.optionTerms("$x < 3$ or $x > 5$") === null && C.optionTerms("plain words") === null,
        "structure-cue optionTerms: signed coefficients per monomial, fractions, both sides of =; prose and compound options are not read", t && [...t]);
      // v1 shape: the key and one distractor share the x-coefficient; the key has the larger constant.
      const pair = ["$x^2 - 3x + 4 = 0$", "$x^2 + 5x + 4 = 0$", "$x^2 - 3x + 1 = 0$", "$x^2 + 7x - 2 = 0$"];
      const rs = C.structureRules(pair);
      check(rs.some(r => r.pick === 0 && /largest constant term among the options that share the coefficient of x/.test(r.rule)),
        "structure-cue structureRules: the largest constant among the two options sharing the x-coefficient", rs);
      // The 2 x 2 grid (two x-coefficients x two constants): every option shares one part with exactly one other.
      check(C.structureRules(["$x^2 - 3x + 4 = 0$", "$x^2 + 5x + 4 = 0$", "$x^2 - 3x - 2 = 0$", "$x^2 + 5x - 2 = 0$"]).length === 0, "structure-cue structureRules: no rule picks an option out of a 2 x 2 grid");
      const F = C.structureFaults;
      check(F({ n: 300, rules: { a: { applies: 300, hits: 300 }, b: { applies: 300, hits: 80 } } }).map(f => f.rule).join() === "a" &&
        F({ n: 300, rules: { c: { applies: 100, hits: 95 } } }).length === 1 && F({ n: 300, rules: { d: { applies: 40, hits: 40 } } }).length === 0 && F({ n: 30, rules: { e: { applies: 30, hits: 30 } } }).length === 0,
        "structure-cue structureFaults: a rule right in 60%+ of draws, or 90%+ of the quarter-plus it applies to; rare rules and small samples pass");
      const root = tmpRoot("sc");
      const gen = (id, tpl, seed, opts, k, review = { status: "draft", log: [] }) => item(id, "mcq-single", { stem: "Which equation, case " + id + "?", options: opts, explanation: "Shift the roots." }, { correct: [k] },
        { origin: "generated", generator: { name: "tst-sc", seed, template: tpl }, review });
      const items = [gen("sc00000001", "pair", 1, pair, 0), gen("sc00000002", "grid", 1, ["$x^2 - 3x + 4 = 0$", "$x^2 + 5x + 4 = 0$", "$x^2 - 3x - 2 = 0$", "$x^2 + 5x - 2 = 0$"], 2)];
      writeBank(root, { "alpha.jsonl": items }, { lock: items.map(i => i.id) });
      fs.mkdirSync(path.join(root, "content", "tst", "generators"));
      // "pair" draws the v1 shape with the options in a seeded order; "grid" the 2 x 2 grid, the key in a seeded corner.
      fs.writeFileSync(path.join(root, "content", "tst", "generators", "g.js"), `"use strict";
const eq = (b, c) => "$x^2 " + (b < 0 ? "- " + -b : "+ " + b) + "x " + (c < 0 ? "- " + -c : "+ " + c) + " = 0$";
function sample(name, template, seed) {
  if (name !== "tst-sc") return null;
  const b = 1 + (seed % 5), c = 2 + (seed % 3), h = 1 + (seed % 2), s = seed % 4;
  const opts = template === "pair" ? [[b, c + h * h], [b + 4, c], [b, c], [-b - 4, c + 1]] : [[b, c], [b + 2 * h, c], [b, c + 3], [b + 2 * h, c + 3]];
  const order = [0, 1, 2, 3].map(i => (i + s) % 4);
  const key = template === "pair" ? 0 : s;
  return { options: order.map(i => eq(...opts[i])), correct: order.indexOf(key) };
}
module.exports = { sample };
`);
      const plain = V.validateBank("tst", { root });
      check(warns(plain, "cue-structure").length === 0, "cue-structure: only with --sweep", warns(plain, "cue-structure"));
      const sw = V.validateBank("tst", { root, sweep: 200 });
      const w = warns(sw, "cue-structure");
      check(w.length === 1 && /tst-sc\/pair/.test(w[0].msg) && /largest constant term among the options that share the coefficient of x in 200 of 200/.test(w[0].msg) && sw.cues.structure["tst-sc/grid"].n === 200,
        "cue-structure --sweep: the v1 shape warns (shared x-coefficient, larger constant), the 2 x 2 grid passes", w.map(i => i.msg));
      check(V.validateBank("tst", { root, sweep: 200, strict: true }).issues.some(i => i.code === "cue-structure" && i.level === "error"), "--strict --sweep: cue-structure is an error");
      // A template whose items have all passed review is frozen: the fault is still reported, as a warning even under --strict.
      const frozenItems = [gen("sc00000001", "pair", 1, pair, 0, { status: "approved", log: clone(APPROVED) }), gen("sc00000002", "grid", 1, ["$x^2 - 3x + 4 = 0$", "$x^2 + 5x + 4 = 0$", "$x^2 - 3x - 2 = 0$", "$x^2 + 5x - 2 = 0$"], 2)];
      fs.writeFileSync(path.join(root, "content", "tst", "alpha.jsonl"), frozenItems.map(i => JSON.stringify(i)).join("\n") + "\n");
      const fz = V.validateBank("tst", { root, sweep: 200, strict: true }).issues.filter(i => i.code === "cue-structure");
      check(fz.length === 1 && fz[0].level === "warning" && /template frozen: all 1 of its items are approved/.test(fz[0].msg) && fz[0].frozen === undefined,
        "cue-structure: a template whose items are all reviewed or approved is frozen (reported, not an error under --strict)", fz);
      fs.rmSync(root, { recursive: true, force: true });
    }
    // cue-structure for numeric options (reports/content/2026-11-15-mathin-fix2-solve.md): stem-readable
    // values, the grid-diagonal rule, the difference hub, numerator residues
    {
      const C = require(path.join(ROOT, "tools", "structure-cue.js"));
      const fr = (list) => list.map(C.optionFraction);
      // math-in:xb9rputx80 as shipped in fix 2
      const lf = "What is the value of $\\displaystyle\\lim_{x \\to 5} \\frac{x^2 - 13x + 40}{x^2 - 14x + 45}$?";
      const info = C.stemInfo(lf);
      check(JSON.stringify(C.stemNumbers(lf)) === "[5,-13,40,-14,45]" && info.readable.has("13/14") && info.readable.has("8/9") && info.readable.has("-13/2") && !info.readable.has("3/4"),
        "structure-cue stemInfo: signed stem numbers (no exponents), their halves and the ratio of like terms (x-coefficients 13/14, constants 8/9) are readable", [...info.readable]);
      check(JSON.stringify(C.optionFraction("$-\\dfrac{13}{4}$")) === '{"n":-13,"d":4}' && C.optionFraction("$5$").d === 1 && C.optionFraction("$e^{2}$") === null, "structure-cue optionFraction: TeX fractions and integers; anything else is null");
      const rl = C.numericRules(fr(["$-\\dfrac{13}{4}$", "$-\\dfrac{3}{14}$", "$\\dfrac{3}{4}$", "$\\dfrac{13}{14}$"]), info);
      const grid = rl.find(r => /diagonal/.test(r.rule)), read = rl.find(r => /readable/.test(r.rule));
      check(grid && JSON.stringify(grid.picks) === "[2]" && read && JSON.stringify(read.picks) === "[3]",
        "structure-cue numericRules: xb9rputx80 (fix 2) is a grid whose x-coefficient-ratio corner 13/14 points to the key 3/4 on the diagonal", rl);
      // math-in:agnuwcyy6o as shipped in fix 2: the key differs from most options by a stem coefficient or half of one
      const ls = "What is the value of $\\displaystyle\\lim_{x \\to \\infty} \\left(\\sqrt{x^2 - 6x - 1} - \\sqrt{x^2 + x + 9}\\right)$?";
      const hub = C.numericRules(fr(["$-\\dfrac{17}{2}$", "$-\\dfrac{13}{2}$", "$-\\dfrac{7}{2}$", "$-\\dfrac{5}{2}$"]), C.stemInfo(ls)).find(r => /differs from the most/.test(r.rule));
      check(JSON.stringify(C.stemNumbers(ls)) === "[-6,-1,9,1]" && hub && hub.picks.includes(2), "structure-cue numericRules: the difference hub includes agnuwcyy6o's key (-7/2)", hub);
      const res = C.numericRules(fr(["$\\dfrac{31}{9}$", "$\\dfrac{40}{9}$", "$\\dfrac{43}{9}$", "$\\dfrac{67}{9}$"]), { nums: [], readable: new Set() });
      check(res.some(r => /remainder mod 2/.test(r.rule) && JSON.stringify(r.picks) === "[1]"), "structure-cue numericRules: the one even numerator over a shared denominator (quad-sum-squares v2)", res);
      // fix 3 solve (reports/content/2026-11-15-mathin-fix3-solve.md): the hub rescaled by m, parity across
      // different denominators, and the x2 / x3 chain
      const s4 = "What is the value of $\\displaystyle\\lim_{x \\to \\infty} \\left(\\sqrt{4x^2 - 12x + 7} - \\sqrt{4x^2 + 7x + 9}\\right)$?";
      const i4 = C.stemInfo(s4), o4 = fr(["$-\\dfrac{31}{4}$", "$-\\dfrac{21}{4}$", "$-\\dfrac{19}{4}$", "$-\\dfrac{5}{4}$"]);
      const h4 = C.numericRules(o4, i4).find(r => /differs from the most/.test(r.rule)), h3 = C.numericRules(o4, i4, { v3: true }).find(r => /differs from the most/.test(r.rule));
      check(i4.divisors.join() === "1,2,3,4,5,6" && h4 && h4.picks.includes(2) && !(h3 && h3.picks.includes(2)),
        "structure-cue numericRules: agnuwcyy6o's key (fix 3) joins the hub only with steps over m and 2m (m = 2 from 4x^2)", { divisors: i4.divisors, h4, h3 });
      const lf3 = C.numericRules(fr(["$-\\dfrac{8}{5}$", "$-\\dfrac{3}{10}$", "$\\dfrac{1}{2}$", "$\\dfrac{5}{6}$"]), { nums: [], readable: new Set(), divisors: [1] });
      check(lf3.some(r => /remainder mod 2$/.test(r.rule) && JSON.stringify(r.picks) === "[0]"), "structure-cue numericRules: parity is checked whatever the denominators (xb9rputx80, fix 3: -8/5)", lf3);
      const ch = C.numericRules(fr(["$\\dfrac{1}{6}$", "$\\dfrac{2}{9}$", "$\\dfrac{1}{3}$", "$1$"]), { nums: [], readable: new Set(), divisors: [1] }).find(r => /linked to the most/.test(r.rule));
      check(ch && JSON.stringify(ch.picks) === "[2]", "structure-cue numericRules: the x2 / x3 / x3/2 chain hub (sau94ba2sh rev 3: 1/3)", ch);
      // fix 4 solve (reports/content/2026-11-15-mathin-fix4-solve.md): xb9rputx80 at seed 2101
      const xs = "What is the value of $\\displaystyle\\lim_{x \\to 8} \\frac{x^2 - x - 56}{x^2 - 7x - 8}$?";
      const xo = fr(["$\\dfrac{1}{9}$", "$\\dfrac{15}{16}$", "$\\dfrac{5}{3}$", "$\\dfrac{15}{7}$"]);
      const share = C.numericRules(xo, C.stemInfo(xs)).find(r => /shares a numerator or denominator/.test(r.rule));
      check(share && JSON.stringify(share.picks) === "[2]", "structure-cue numericRules: the scaled share hub finds 5/3 (as 15/9 it shares 15 with 15/16 and 15/7, and 9 with 1/9)", share);
      const lone = C.numericRules(fr(["$\\dfrac{2}{3}$", "$\\dfrac{2}{5}$", "$\\dfrac{2}{7}$", "$\\dfrac{3}{4}$"]), { nums: [], readable: new Set(), divisors: [1] });
      check(lone.some(r => /numerator differs from the other three/.test(r.rule) && JSON.stringify(r.picks) === "[3]") && lone.every(r => !/only integer/.test(r.rule)) &&
        C.numericRules(fr(["$\\dfrac{2}{3}$", "$\\dfrac{3}{5}$", "$4$", "$\\dfrac{5}{7}$"]), { nums: [], readable: new Set(), divisors: [1] }).some(r => /only integer option/.test(r.rule) && JSON.stringify(r.picks) === "[2]"),
        "structure-cue numericRules: the lone numerator beside three shared ones, and the only integer option", lone);
      // pickDistractors (lim-factor v5) refuses that set; v4 took it
      const LG = require(path.join(ROOT, "content", "math-in", "generators", "lib.js"));
      const pool = [{ f: LG.frac(1, 9) }, { f: LG.frac(15, 16) }, { f: LG.frac(15, 7) }];
      const first = { pick: (l) => l[0] }, tg = [2, 0, 1, "off", 0];
      const base = { stem: xs, sameDen: "distinct", hub: "never", readable: "never" };
      check(LG.pickDistractors(first, LG.frac(5, 3), pool, tg, 2, base) !== null && LG.pickDistractors(first, LG.frac(5, 3), pool, tg, 2, { ...base, v5: true }) === null,
        "pickDistractors: with v5 a set whose scaled share hub is a single option (here the key) is refused");
      const F = C.structureFaults;
      check(F({ n: 500, k: 4, rules: { hubby: { applies: 440, hits: 270 } } }).some(f => f.rule === "hubby" && f.why === "picks the key") &&
        F({ n: 500, k: 4, rules: { odd: { applies: 300, hits: 2 } } }).some(f => f.rule === "odd" && f.why === "rules out an option") &&
        F({ n: 500, k: 4, rules: { fair: { applies: 400, hits: 104 }, rare: { applies: 60, hits: 0 } } }).length === 0,
        "structure-cue structureFaults: a rule 15 points over a guess when it applies to half the draws, or almost never right (it rules an option out); fair and rare rules pass");
      const root = tmpRoot("sn");
      const gen = (id, tpl, seed) => item(id, "mcq-single", { stem: "What is the limit, case " + id + "?", options: ["$\\dfrac{1}{7}$", "$\\dfrac{2}{7}$", "$\\dfrac{3}{7}$", "$\\dfrac{4}{7}$"], explanation: "Factorise." }, { correct: [0] },
        { origin: "generated", generator: { name: "tst-sn", seed, template: tpl }, review: { status: "draft", log: [] } });
      const items = [gen("sn00000001", "grid", 1), gen("sn00000002", "fair", 1)];
      writeBank(root, { "alpha.jsonl": items }, { lock: items.map(i => i.id) });
      fs.mkdirSync(path.join(root, "content", "tst", "generators"));
      // "grid": N/(N+1) is the stem's x-coefficient ratio and the key 1/7 sits diagonal to it;
      // "fair": no readable value, no grid, the key in a seeded position.
      fs.writeFileSync(path.join(root, "content", "tst", "generators", "g.js"), `"use strict";
function sample(name, template, seed) {
  if (name !== "tst-sn") return null;
  const N = 10 + (seed % 4);
  if (template === "grid") {
    const stem = "What is $\\\\lim_{x \\\\to 2} \\\\frac{x^2 - " + N + "x + 5}{x^2 - " + (N + 1) + "x + 3}$?";
    const opts = ["$\\\\dfrac{1}{7}$", "$\\\\dfrac{" + N + "}{7}$", "$\\\\dfrac{1}{" + (N + 1) + "}$", "$\\\\dfrac{" + N + "}{" + (N + 1) + "}$"];
    return { options: opts, correct: 0, stem };
  }
  const stem = "What is $\\\\lim_{x \\\\to 2} \\\\frac{x^2 - 3x + 2}{x^2 - 5x + 6}$?";
  return { options: ["$\\\\dfrac{11}{17}$", "$\\\\dfrac{13}{17}$", "$\\\\dfrac{16}{17}$", "$\\\\dfrac{27}{17}$"], correct: seed % 4, stem };
}
module.exports = { sample };
`);
      const sw = V.validateBank("tst", { root, sweep: 200 });
      const w = warns(sw, "cue-structure");
      check(w.length === 1 && /tst-sn\/grid/.test(w[0].msg) && /diagonal/.test(w[0].msg) && sw.cues.structure["tst-sn/fair"].n === 200,
        "cue-structure --sweep (numeric): the grid-diagonal template warns, a fair template passes", w.map(i => i.msg));
      fs.rmSync(root, { recursive: true, force: true });
    }
    // math-in run.js keeps review transitions recorded in the chapter file (tools/review.js writes only
    // there), so promoting a generated item can't break `run.js --check` (it did twice in batch 1)
    {
      const root = tmpRoot("rl");
      const copy = (rel) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.copyFileSync(path.join(ROOT, rel), path.join(root, rel)); };
      for (const f of fs.readdirSync(path.join(ROOT, "content", "math-in", "generators"))) copy(path.join("content", "math-in", "generators", f));
      for (const f of fs.readdirSync(path.join(ROOT, "content", "math-in")).filter(f => f.endsWith(".jsonl"))) copy(path.join("content", "math-in", f));
      for (const f of ["tools/structure-cue.js", "tools/content-schema.js", "tools/generator-sweep.js", "core/math-render.js"]) copy(f);
      const run = (mode) => { try { return { code: 0, out: execFileSync("node", [path.join(root, "content", "math-in", "generators", "run.js"), mode], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }) }; } catch (e) { return { code: e.status, out: String(e.stdout) + String(e.stderr) }; } };
      const file = path.join(root, "content", "math-in", "limits-continuity.jsonl");
      const lines = fs.readFileSync(file, "utf8").split("\n");
      const at = lines.findIndex(l => l.trim() && JSON.parse(l).origin === "generated" && JSON.parse(l).review.status === "draft");
      check(run("--check").code === 0 && at >= 0, "run.js --check passes on a copy of the bank", run("--check").out);
      // what tools/review.js promote does: append a transition in the chapter file only
      const it = JSON.parse(lines[at]);
      it.review.log.push({ from: "draft", to: "auto-checked", by: "test", at: "2026-11-15", note: "promoted in the chapter file only" });
      it.review.status = "auto-checked";
      lines[at] = JSON.stringify(it);
      fs.writeFileSync(file, lines.join("\n"));
      const after = run("--check");
      run("");
      const kept = fs.readFileSync(file, "utf8").split("\n").map(l => l.trim() && JSON.parse(l)).find(x => x && x.id === it.id);
      check(after.code === 0 && kept.review.status === "auto-checked" && kept.review.log.length === it.review.log.length,
        "run.js: a transition recorded only in the chapter file keeps --check passing and survives a rebuild", after.out);
      // a log that disagrees with spec.json (an entry rewritten) is an error, not silently replaced
      const spec = JSON.parse(fs.readFileSync(path.join(root, "content", "math-in", "generators", "spec.json"), "utf8"));
      const e = spec.find(x => x.id === it.id);
      if (!e.log || !e.log.length) e.log = [{ from: "draft", to: "flagged", by: "test", at: "2026-11-15", note: "spec-only entry" }];
      else e.log[0] = { ...e.log[0], note: "rewritten" };
      fs.writeFileSync(path.join(root, "content", "math-in", "generators", "spec.json"), JSON.stringify(spec));
      const bad = run("--check");
      check(bad.code !== 0 && /disagree/.test(bad.out), "run.js: review logs that disagree between spec.json and the chapter file are an error", bad.out);
      fs.rmSync(root, { recursive: true, force: true });
    }
    // Toughness bands come from each pack's pack.json (syllabus bands)
    {
      const root = tmpRoot("tb");
      writeBank(root, fixture());
      fs.writeFileSync(path.join(root, "packs", "pk-two", "pack.json"), JSON.stringify({ id: "pk-two", syllabus: { bands: { default: [3, 5] }, sections: [{ topics: [{ id: "tst.beta", band: [1, 2] }] }] } }));
      const r = V.validateBank("tst", { root });
      const t = warns(r, "toughness");
      check(t.length === 1 && t[0].id === "tst:a000000001" && /pk-two's band \[3, 5\]/.test(t[0].msg) && t[0].level === "warning", "toughness: outside a pack's default band (pack.json) is a warning", t);
      fs.writeFileSync(path.join(root, "packs", "pk-two", "pack.json"), JSON.stringify({ id: "pk-two", syllabus: { bands: { default: [3, 5] }, sections: [{ topics: [{ id: "tst.alpha", band: [1, 2] }, { id: "tst.beta", band: [2, 3] }] }] } }));
      check(warns(V.validateBank("tst", { root }), "toughness").length === 0, "toughness: a chapter's own band overrides the default");
      fs.rmSync(root, { recursive: true, force: true });
    }
    // tools/review.js: promote, approve, flag through the append-only log
    {
      const RV = require(path.join(ROOT, "tools", "review.js"));
      const draft = (it) => Object.assign(it, { review: { status: "draft", log: [] } });
      const mk = () => [
        draft(item("rv00000001", "mcq-single", { stem: "What is $3 + 4$?", options: ["$6$", "$7$", "$8$", "$9$"], explanation: "$3 + 4 = 7$." }, { correct: [1] })),
        draft(item("rv00000002", "mcq-single", { stem: "Which word means big?", options: ["large", "tiny", "pale", "quick"], explanation: "Large. Option A is right." }, { correct: [0] })),
        draft(item("rv00000003", "set", { stimulus: "A short passage." }, null)),
        draft(item("rv00000004", "mcq-single", { stem: "In the passage, what colour is the sky?", options: ["blue", "green", "red", "grey"], explanation: "Blue, as stated." }, { correct: [0] }, { set: "tst:rv00000003" })),
      ];
      const root = tmpRoot("rv");
      const items = mk();
      writeBank(root, { "alpha.jsonl": items }, { lock: items.map(i => i.id) });
      const file = path.join(root, "content", "tst", "alpha.jsonl");
      const read = () => Object.fromEntries(fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)).map(i => [i.id.slice(4), i]));
      const lines = [];
      const go = (...a) => RV.run(a, { root, today: "2026-11-14", out: (x) => lines.push(x) });
      const before = fs.readFileSync(file, "utf8");
      const dry = go("promote", "tst", "--to", "reviewed", "--by", "rev-bot", "--note", "reports/x.md", "--dry-run");
      check(fs.readFileSync(file, "utf8") === before && dry.results.filter(r => r.ok && r.steps.length).length === 3, "review.js --dry-run: reports the moves, writes nothing", lines.slice(-6));
      const p = go("promote", "tst/alpha.jsonl", "--to", "reviewed", "--by", "rev-bot", "--note", "reports/x.md");
      const a = read();
      check(p.code === 1 && a.rv00000001.review.status === "reviewed" && a.rv00000001.review.log.map(e => e.from + ">" + e.to).join() === "draft>auto-checked,auto-checked>solved-agree,solved-agree>reviewed" &&
        a.rv00000001.review.log.every(e => e.by === "rev-bot" && e.at === "2026-11-14" && e.note === "reports/x.md"),
        "review.js promote: appends every intermediate transition with by, at and note", a.rv00000001.review);
      check(a.rv00000003.review.log.map(e => e.to).join() === "auto-checked,reviewed", "review.js promote: a set skips solved-agree", a.rv00000003.review.log);
      check(a.rv00000002.review.status === "draft" && p.results.some(r => r.id === "tst:rv00000002" && !r.ok && /cue-letter/.test(r.msg)), "review.js promote: refuses an item that fails validate --strict (letter reference)", p.results.filter(r => !r.ok));
      check(V.validateBank("tst", { root }).errors === 0, "review.js: the bank still validates after promoting");
      const again = go("promote", "tst:rv00000001", "--to", "solved-agree", "--by", "rev-bot", "--note", "n");
      check(again.code === 0 && read().rv00000001.review.log.length === 3, "review.js promote: an item already past the target is left alone");
      check(go("approve", "tst:rv00000001", "--by", "lead", "--note", "batch ok").code === 2 && read().rv00000001.review.status === "reviewed", "review.js approve: needs --spotcheck or --no-spotcheck");
      check(go("approve", "tst:rv00000002", "--by", "lead", "--note", "n", "--no-spotcheck").code === 1, "review.js approve: refuses an item that isn't reviewed");
      const ap = go("approve", "tst:rv00000001", "tst:rv00000004", "--by", "lead", "--note", "reports/audit.md", "--spotcheck", "Anup, 2% sample in reports/audit.md");
      const b = read();
      const lastE = (it) => it.review.log[it.review.log.length - 1];
      check(ap.code === 0 && b.rv00000001.review.status === "approved" && lastE(b.rv00000001).from === "reviewed" && /human spot-check: Anup/.test(lastE(b.rv00000001).note) && b.rv00000004.review.status === "approved",
        "review.js approve: reviewed -> approved, the spot check recorded in the note", lastE(b.rv00000001));
      go("approve", "tst:rv00000003", "--by", "lead", "--note", "n", "--no-spotcheck");
      check(/no human spot-check \(--no-spotcheck\)/.test(lastE(read().rv00000003).note), "review.js approve --no-spotcheck: noted in the log");
      const fl = go("flag", "tst:rv00000001", "--by", "student-report", "--note", "ambiguous wording");
      const c = read();
      check(fl.code === 0 && c.rv00000001.review.status === "flagged" && lastE(c.rv00000001).from === "approved" && c.rv00000001.review.log.slice(0, 4).join() === b.rv00000001.review.log.join(),
        "review.js flag: approved -> flagged, earlier entries untouched", c.rv00000001.review.log);
      check(go("promote", "tst:rv00000001", "--to", "reviewed", "--by", "x", "--note", "n").code === 1, "review.js promote: refuses a flagged item (back to draft first)");
      check(go("promote", "tst:zz99999999", "--to", "reviewed", "--by", "x", "--note", "n").code === 1 && go("promote", "nobank", "--to", "reviewed", "--by", "x", "--note", "n").code === 2 &&
        go("promote", "tst", "--to", "approved", "--by", "x", "--note", "n").code === 2 && go("flag", "tst:rv00000002", "--by", "x").code === 2, "review.js: unknown ids, bad targets, --to approved and a missing note are refused");
      check(V.validateBank("tst", { root }).errors === 0, "review.js: the bank validates after approve and flag");
      fs.rmSync(root, { recursive: true, force: true });
    }
    // Fraction entry
    expectError("fraction entry with a decimal answer", "numeric", (f) => { find(f, "a00000000a").key = { answers: ["2.5"], entry: "fraction" }; });
    expectError("an unknown entry", "numeric", (f) => { find(f, "a00000000a").key.entry = "boxes"; });
    // Build: shipped chunks carry the shuffled order, translations follow, --strict stops the build
    {
      const root = tmpRoot("ob");
      const fr = item("o000000008", "numeric", { stem: "What is $\\frac{1}{2} + \\frac{1}{3}$? Give a fraction.", explanation: "$\\frac{5}{6}$." }, { answers: ["5/6"], entry: "fraction" });
      writeBank(root, { "alpha.jsonl": [tItem, sel5, mb, num, fr] }, { lock: [tItem, sel5, mb, num, fr].map(i => i.id) });
      const res = B.build({ root });
      const m = JSON.parse(fs.readFileSync(path.join(root, "packs", "pk-one", "manifest.json"), "utf8"));
      const st = freshLoader(fsFetch(root)).register(m);
      const d = await st.loadChunk("tst.alpha");
      await st.loadLang("tst.alpha", "hi");
      const q = d.byId.get(tItem.id), qs = d.byId.get(sel5.id), qb = d.byId.get(mb.id), qn = d.byId.get(num.id), qf = d.byId.get(fr.id);
      const shT = S.shuffleItem(tItem);
      check(res.failed.length === 0 && JSON.stringify(q.options) === JSON.stringify(shT.content.en.options) && q.options[q.correct] === texts[0] && q.why[q.options.indexOf(texts[1])] === "Later.",
        "build: the chunk ships options, why and key in shuffled order", { options: q.options, correct: q.correct });
      check(q.tr.hi.options[q.correct] === "नदी में बाढ़ आई" && q.tr.hi.why[q.correct] === "", "build: the translation chunk uses the same order as English");
      check(qs.correct.map(i => qs.options[i]).sort().join() === "intrepid,valiant" && qb.blanks[0][qb.correct[0]] === "skeptical" && qb.blanks[1][qb.correct[1]] === "won over" && qn.options[qn.correct] === "$10$" && qn.options[0] === "$-\\frac{1}{2}$",
        "build: select-two, multi-blank and ascending numeric keys round-trip through the loader");
      check(qf.numeric && qf.numeric.entry === "fraction" && qf.answers[0] === "5/6", "build + loader: numeric fraction entry (fe) decodes to numeric.entry", qf.numeric);
      const again = B.build({ root });
      check(again.written.length === 0, "build: rebuilding gives the same shuffled bytes");
      const arItems = ids("ar", 20).map((id, i) => item(id, "assertion-reason", { stem: "Choose.", assertion: "Assertion number " + i + " holds.", reason: "Reason " + i + ".", options: opts4("AR"), explanation: "Both true." }, { correct: [0] }));
      writeBank(root, { "alpha.jsonl": arItems }, { lock: arItems.map(i => i.id) });
      check(B.build({ root, check: true }).failed.length === 0 && B.build({ root, strict: true, check: true }).failed.length === 1, "build --strict: cue warnings stop the build; without it they don't");
      fs.rmSync(root, { recursive: true, force: true });
    }
  }

  // ── select-sentence (GRE select-in-passage, E2.2 follow-up) ──
  // Its own small bank (the shared fixture's counts stay as they are): a
  // passage as a set, and a child whose options are its sentences in order.
  {
    const SENTS = ["The canal opened in 1825.", "Freight costs fell by nine tenths within a decade.", "Towns along its route grew quickly.", "Some historians doubt that the canal alone caused this growth."];
    const setItem = () => item("s000000001", "set", { stimulus: SENTS.join(" ") }, null, { review: { status: "approved", log: clone(APPROVED_NOSOLVE) } });
    const ssItem = (extra = {}) => item("s000000002", "select-sentence", { stem: "Select the sentence that qualifies the passage's account of the canal's effect.", options: SENTS.slice(), explanation: "The last sentence raises doubt about the canal as the only cause.", why: ["A date, not a qualification.", "Supports the effect.", "Supports the effect.", ""] }, { correct: [3] }, Object.assign({ set: "tst:s000000001", fixedOrder: true }, extra));
    const bankOf = (child) => ({ "alpha.jsonl": [setItem(), child] });
    const run = (child) => {
      const root = tmpRoot("ss");
      const files = bankOf(child);
      writeBank(root, files, { lock: files["alpha.jsonl"].map(i => i.id) });
      const r = V.validateBank("tst", { root });
      return { r, root };
    };
    const errs = (r, code) => r.issues.filter(i => i.level === "error" && (!code || i.code === code));
    const warnsOf = (r, code) => r.issues.filter(i => i.level === "warning" && i.code === code);
    let { r, root } = run(ssItem());
    check(errs(r).length === 0 && warnsOf(r, "sentence").length === 0 && warnsOf(r, "cue-longest").length === 0, "select-sentence: a valid item (sentences as options, fixedOrder true, one key) passes", errs(r).concat(warnsOf(r, "sentence")).slice(0, 4));
    // The build ships it in passage order, key unmoved, and the loader reads it back.
    const built = B.build({ root });
    const m = built.manifests.get("pk-one");
    const chunk = m && JSON.parse(fs.readFileSync(path.join(root, "content-dist", m.chunks[0].file), "utf8"));
    const L4 = chunk && freshLoader(fsFetch(root)).register({ ...m, dir: "content-dist/" }).expand(m.chunks[0].id, chunk);
    const q = L4 && L4.byId.get("tst:s000000002");
    check(built.failed.length === 0 && q && q.qtype === "select-sentence" && JSON.stringify(q.options) === JSON.stringify(SENTS) && q.correct === 3 && q._set === "tst:s000000001",
      "select-sentence: the build keeps the sentences in passage order with the key unmoved, and the loader reads it as select-sentence", q && { qtype: q.qtype, correct: q.correct });
    fs.rmSync(root, { recursive: true, force: true });
    ({ r, root } = run(ssItem({ fixedOrder: undefined }))); fs.rmSync(root, { recursive: true, force: true });
    check(errs(r, "order").length > 0, "select-sentence: missing fixedOrder is an error [order]");
    ({ r, root } = run(ssItem({ fixedOrder: false }))); fs.rmSync(root, { recursive: true, force: true });
    check(errs(r, "order").length > 0, "select-sentence: fixedOrder false is an error [order]");
    ({ r, root } = run(ssItem({ fixedOrder: "ascending" }))); fs.rmSync(root, { recursive: true, force: true });
    check(errs(r, "order").length > 0, "select-sentence: fixedOrder \"ascending\" is an error [order]");
    const two = ssItem(); two.key.correct = [1, 3];
    ({ r, root } = run(two)); fs.rmSync(root, { recursive: true, force: true });
    check(errs(r, "key").length > 0, "select-sentence: two keys is an error [key]");
    const out = ssItem(); out.key.correct = [4];
    ({ r, root } = run(out)); fs.rmSync(root, { recursive: true, force: true });
    check(errs(r, "key").length > 0, "select-sentence: a key beyond the sentences is an error [key]");
    const frag = ssItem(); frag.content.en.options[2] = "towns along its route";
    ({ r, root } = run(frag)); fs.rmSync(root, { recursive: true, force: true });
    check(warnsOf(r, "sentence").length === 1, "select-sentence: an option that isn't a whole sentence is a warning [sentence]", warnsOf(r, "sentence").map(i => i.msg));
    const joined = ssItem(); joined.content.en.options[1] = "Freight costs fell. Towns grew.";
    ({ r, root } = run(joined)); fs.rmSync(root, { recursive: true, force: true });
    check(warnsOf(r, "sentence").length === 1, "select-sentence: an option holding two sentences is a warning [sentence]", warnsOf(r, "sentence").map(i => i.msg));
    check(S.QTYPES["select-sentence"] && S.choiceKind("select-sentence") === "single" && S.optionOrder(ssItem()).mode === "fixed", "select-sentence: in the schema's qtypes, single key, fixed order");
  }

  // ── Build: approved only, deterministic, --check, stale files ──
  const rootA = tmpRoot("bA"), rootB = tmpRoot("bB");
  for (const r of [rootA, rootB]) writeBank(r, fixture());
  const resA = B.build({ root: rootA }), resA2 = B.build({ root: rootA }), resB = B.build({ root: rootB });
  check(resA.failed.length === 0 && resA.written.length > 0, "build: the fixture builds", resA.failed.map(r => V.format(r, true)));
  check(resA2.written.length === 0 && resA2.removed.length === 0, "build: a second run writes nothing (same bytes)", resA2.written);
  check(treeHash(path.join(rootA, "content-dist")) === treeHash(path.join(rootB, "content-dist")) && treeHash(path.join(rootA, "packs")) === treeHash(path.join(rootB, "packs")),
    "build: two checkouts at different paths give identical bytes (content-dist and manifests)");
  {
    // Deterministic under a different file listing order: rebuild after touching files.
    const before = treeHash(path.join(rootA, "content-dist"));
    for (const f of fs.readdirSync(path.join(rootA, "content", "tst"))) fs.utimesSync(path.join(rootA, "content", "tst", f), new Date(2001, 1, 1), new Date(2001, 1, 1));
    B.build({ root: rootA });
    check(treeHash(path.join(rootA, "content-dist")) === before, "build: file times don't matter");
  }
  check(B.build({ root: rootA, check: true }).outOfDate.length === 0, "build --check: up to date after a build");
  const manA = JSON.parse(fs.readFileSync(path.join(rootA, "packs", "pk-one", "manifest.json"), "utf8"));
  const manB = JSON.parse(fs.readFileSync(path.join(rootA, "packs", "pk-two", "manifest.json"), "utf8"));
  {
    const files = fs.readdirSync(path.join(rootA, "content-dist", "tst")).sort();
    check(files.length === 4 && files.filter(f => /^alpha\.[0-9a-f]{12}\.en\.json$/.test(f)).length === 1 && files.filter(f => /^alpha\.[0-9a-f]{12}\.hi\.json$/.test(f)).length === 1 &&
      files.filter(f => /^beta\.[0-9a-f]{12}\.en\.json$/.test(f)).length === 1 && files.filter(f => /^ids\.[0-9a-f]{12}\.json$/.test(f)).length === 1,
      "build: content-dist/<bank>/<chapter>.<hash>.<lang>.json chunks, one translation, an ID index", files);
    for (const c of manA.chunks.concat(manB.chunks)) {
      const buf = fs.readFileSync(path.join(rootA, manA.dir, c.file));
      const h = crypto.createHash("sha256").update(buf).digest("hex");
      check(h === c.sha256 && buf.length === c.bytes && c.file.includes("." + h.slice(0, 12) + "."), `manifest: ${c.id} sha256, bytes and content-addressed name match the file`);
    }
    check(manA.format === 1 && manA.dataFormat === 4 && manA.pack === "pk-one" && manA.dir === "content-dist/" && !manA.preview && manA.generator === B.GENERATOR, "manifest: format 1, data format 4, dir content-dist/, not a preview");
    check(manA.chunks.map(c => c.id).join() === "tst.alpha" && manB.chunks.map(c => c.id).join() === "tst.alpha,tst.beta", "manifest: a pack lists only the chapters that have its items", [manA.chunks.map(c => c.id), manB.chunks.map(c => c.id)]);
    check(manA.chunks[0].topics.join() === "tst.alpha.one,tst.alpha.two", "manifest: a chunk lists its chapter's topics from the syllabus");
    const want = { "tst.alpha.one": { easy: { "mcq-single": 2, "mcq-multi": 0 } } };
    check(manA.total === 12 && manA.counts["tst.alpha.one"].easy["mcq-single"] === 2 && manA.counts["tst.alpha.two"].easy["mcq-multi"] === 1 && manA.counts["tst.alpha.one"].easy["written"] === 1 && !manA.counts["tst.alpha.one"].easy.set,
      "manifest: counts per topic x level x qtype (approved only; set stimulus not counted)", manA.counts);
    void want;
    check(manB.total === 2 && manB.counts["tst.alpha.one"].hard["mcq-single"] === 1 && manB.counts["tst.beta.one"].medium["mcq-single"] === 1, "manifest: per-pack levels (the same item is easy in one pack and hard in another)", manB.counts);
    check(manA.chunks[0].langs && manA.chunks[0].langs.hi && manA.chunks[0].langs.hi.count === 1, "manifest: the translation chunk is listed (reviewed only: the machine one is left out)", manA.chunks[0].langs);
  }
  {
    const L4 = freshLoader(fsFetch(rootA));
    const st = L4.register(manA);
    const d = await st.loadChunk("tst.alpha");
    const ids = d.questions.map(q => q._id);
    check(!ids.includes("tst:a00000000e") && !ids.includes("tst:a00000000f") && !ids.includes("tst:a00000000b") && ids.length === 12, "build: retired, draft and set stimulus items aren't questions in the chunk", ids);
    // Every shipped field round-trips.
    const src = new Map(Object.values(fixture()).flat().map(i => [i.id, i]));
    const bad = [];
    for (const q of d.questions) {
      const it = S.shuffleItem(src.get(q._id)), en = it.content.en, k = it.key || {};   // shipped order
      const exp = { question: en.stem || "", explanation: en.explanation || "", qtype: it.qtype, _topic: it.syllabus.topic, _section: "tst.alpha", _bank: "tst",
        _difficulty: it.difficulty.label, _toughness: it.difficulty.toughness, _rev: it.rev, _levels: Object.fromEntries(Object.entries(it.packs).map(([p, v]) => [p, v.level])) };
      if (en.options) exp.options = en.options;
      if (en.hint) exp.hint = en.hint;
      if (en.why) exp.why = en.why;
      for (const f of ["assertion", "reason", "statements", "listI", "listII", "quantityA", "quantityB", "blanks", "rows", "cols"]) if (en[f] !== undefined) exp[f] = en[f];
      const kind = S.choiceKind(it.qtype);
      if (kind === "single") exp.correct = k.correct[0];
      if (kind === "multi") exp.correct = k.correct;
      if (k.answers) { exp.answers = k.answers; exp.tolerance = k.tolerance; exp.numeric = { integer: true, unit: "mol" }; }
      if (k.matrix) exp.matrix = k.matrix;
      if (k.match) exp.match = k.match;
      if (k.statementsTrue) exp.statementsTrue = k.statementsTrue;
      if (k.rubric) { exp.rubric = k.rubric; exp.wordLimit = k.wordLimit; }
      if (it.set) { exp.passage = src.get(it.set).content.en.stimulus; exp._set = it.set; }
      for (const [f, v] of Object.entries(exp)) if (JSON.stringify(q[f]) !== JSON.stringify(v)) bad.push([q._id, f, q[f], v]);
    }
    check(bad.length === 0, "loader decoder 4: every qtype's text, key, set passage, levels and difficulty round-trip from the JSONL", bad.slice(0, 5));
    check(st.chunkOfTopic("tst.alpha.two") === "tst.alpha" && st.chunkOfId("tst:a000000002") === "tst.alpha" && st.bankOfId("tst:zzz") === "tst", "loader: topic -> chunk, loaded IDs -> chunk, bank of an ID");
    const tr = await st.loadLang("tst.alpha", "hi");
    const q1 = d.byId.get("tst:a000000001");
    check(Object.keys(tr).join() === "tst:a000000001" && q1.tr.hi.question === "$2 + 3$ कितना है?" && q1.tr.hi.options[1] === "$5$" && q1.tr.hi.why[1] === "" && !d.byId.get("tst:a000000002").tr,
      "loader: loadLang puts the reviewed translation on q.tr.hi (not the machine one)", tr);
  }
  {
    const calls = [];
    const L4 = freshLoader(fsFetch(rootA, calls));
    const st = L4.register(manB);
    check(st.chunkOfId("tst:b000000001") === null, "loader: a shared-prefix ID isn't known before its chunk or the ID index loads");
    const where = await st.locate(["tst:b000000001", "tst:a000000001", "tst:z000000001", "tst:a000000002", "tst:nope000000"]);
    check(JSON.stringify(where) === JSON.stringify(["tst.beta", "tst.alpha", "tst.beta", "tst.alpha", null]) && calls.filter(u => /ids\./.test(u)).length === 1,
      "loader: locate() loads the ID index once, follows renames, finds IDs in shared chunks (the pack filters by _levels), null for unknown IDs", { where, calls });
    check(st.currentId("tst:z000000001") === "tst:b000000001" && st.isRetired("tst:a00000000e") && !st.isRetired("tst:a000000001"), "loader: renamed and retired IDs from the index");
    const d = await st.loadChunk("tst.beta");
    check(d.questions[0]._alsoIn.join() === "tst.alpha.one" && d.questions[0]._levels["pk-two"] === "medium", "loader: alsoIn and per-pack levels on the question");
  }
  {
    // Registration rules for format 4
    const L4 = freshLoader(() => Promise.reject(new Error("no fetch")));
    const refuse = (edit) => { const m = clone(manB); edit(m); try { L4.register(m); return false; } catch (_) { return true; } };
    check(!refuse(() => {}), "loader: registers a format 4 manifest with two chunks sharing the bank prefix");
    check(refuse(m => { delete m.banks; }), "loader: refuses format 4 chunks without their bank in banks");
    check(refuse(m => { delete m.chunks[1].bank; }), "loader: refuses a shared prefix on a chunk with no bank");
    check(refuse(m => { m.chunks[1].bank = "other"; m.banks.other = { idPrefix: "tst:" }; }), "loader: refuses two banks with one prefix");
    check(refuse(m => { m.chunks[1].topics = ["tst.alpha.one"]; }), "loader: still refuses a topic in two chunks");
  }
  {
    // Stale output is removed; --check notices changes.
    const root = rootA;
    const f = fixture();
    find(f, "a000000001").content.en.explanation = "Two plus three is $5$.";
    find(f, "a000000001").rev = 1;
    writeBank(root, f);
    const chk = B.build({ root, check: true });
    check(chk.outOfDate.length > 0, "build --check: notices changed content", chk.outOfDate);
    const old = fs.readdirSync(path.join(root, "content-dist", "tst")).sort();
    const res = B.build({ root });
    const now = fs.readdirSync(path.join(root, "content-dist", "tst")).sort();
    check(res.removed.length > 0 && now.length === old.length && now.join() !== old.join(), "build: chunks that changed get new names; the old files are removed", { removed: res.removed });
    // A pack whose items are all un-approved loses its (generated) manifest.
    const g = fixture();
    find(g, "b000000001").review = { status: "flagged", log: clone(APPROVED).concat([{ from: "approved", to: "flagged", by: "r", at: "2026-11-09" }]) };
    find(g, "a000000001").packs = { "pk-one": { level: "easy" } };
    writeBank(root, g);
    B.build({ root });
    check(!fs.existsSync(path.join(root, "packs", "pk-two", "manifest.json")) && fs.existsSync(path.join(root, "packs", "pk-two", "pack.json")), "build: a pack with nothing approved loses its generated manifest (pack.json untouched)");
    // Validation errors stop the build.
    const h = fixture();
    find(h, "a000000001").key.correct = [9];
    writeBank(root, h);
    const before = treeHash(path.join(root, "content-dist"));
    const bad = B.build({ root });
    check(bad.failed.length === 1 && bad.written.length === 0 && treeHash(path.join(root, "content-dist")) === before, "build: a validation error stops the build; nothing is written");
  }
  {
    // --include-drafts: preview output, separate folder, flagged in the manifest.
    const root = rootB;
    const res = B.build({ root, includeDrafts: true });
    const m = JSON.parse(fs.readFileSync(path.join(root, "content-preview", "packs", "pk-one", "manifest.json"), "utf8"));
    const d = await freshLoader(fsFetch(root)).register(m).loadChunk("tst.alpha");
    check(res.failed.length === 0 && m.preview === true && m.dir === "content-preview/content-dist/" && d.byId.has("tst:a00000000f") && !d.byId.has("tst:a00000000e"),
      "build --include-drafts: drafts go to content-preview/ (manifest preview: true); retired still left out");
    check(fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8").split("\n").includes("content-preview/"), ".gitignore keeps content-preview/ out of git");
  }
  for (const r of [rootA, rootB]) fs.rmSync(r, { recursive: true, force: true });

  // ── SAT untouched ──
  {
    const st = execFileSync("git", ["-C", ROOT, "status", "--porcelain", "--", "data", "packs/sat", "build-bank.js"], { encoding: "utf8" });
    check(st.trim() === "", "SAT: data/, packs/sat/ and build-bank.js have no changes", st);
    const m = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", "sat", "manifest.json"), "utf8"));
    const ok = m.chunks.every(c => crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, m.dir, c.file))).digest("hex") === c.sha256);
    check(ok && !m.generator, "SAT: data/v4 files match packs/sat/manifest.json; the content build never wrote it");
  }

  // ── The page: build -> manifest -> loader -> KaTeX ──
  if (process.argv[2] !== "node") {
    const site = tmpRoot("site");
    fs.mkdirSync(path.join(site, "content"), { recursive: true });
    fs.cpSync(path.join(ROOT, "content", "phy"), path.join(site, "content", "phy"), { recursive: true });
    fs.cpSync(path.join(ROOT, "core"), path.join(site, "core"), { recursive: true });
    fs.cpSync(path.join(ROOT, MR.VENDOR.base), path.join(site, MR.VENDOR.base), { recursive: true });
    const built = B.build({ root: site, includeDrafts: true });
    check(built.failed.length === 0 && fs.existsSync(path.join(site, "content-preview", "packs", "jee-main", "manifest.json")), "page: the phy samples build (preview) into a site root");
    fs.writeFileSync(path.join(site, "test.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>content toolchain</title><link rel="icon" href="data:,">
<style>body{font:16px system-ui;margin:12px;max-width:100%} .q{margin:0 0 16px} li{margin:4px 0}</style></head><body><div id="out"></div>
<script src="core/loader.js"></script><script src="core/math-render.js"></script>
<script>
window.RESULT = (async () => {
  const m = await LOADER.fetchJson("content-preview/packs/jee-main/manifest.json");
  const st = LOADER.register(m);
  const chunk = st.chunkOfTopic("phy.kinematics.projectile");
  const d = await st.loadChunk(chunk);
  const where = await st.locate(["phy:ukde0faawt", "phy:zzzzzzzzzz"]);
  await MATH_RENDER.load();
  const html = (q) => '<div class="q"><p>' + MATH_RENDER.toHtml(q.question) + '</p>' +
    (q.assertion ? '<p>A: ' + MATH_RENDER.toHtml(q.assertion) + '</p><p>R: ' + MATH_RENDER.toHtml(q.reason) + '</p>' : '') +
    '<ol>' + (q.options || []).map(o => '<li>' + MATH_RENDER.toHtml(o) + '</li>').join('') + '</ol><p>' + MATH_RENDER.toHtml(q.explanation) + '</p></div>';
  document.getElementById("out").innerHTML = d.questions.map(html).join("") + '<p id="chem">' + MATH_RENDER.toHtml("$\\\\ce{2H2 + O2 -> 2H2O}$ and $\\\\ce{Fe^{3+}}$") + '</p>';
  await document.fonts.ready;
  return { n: d.questions.length, chunk, where, qtypes: d.questions.map(q => q.qtype), katex: document.querySelectorAll(".katex").length,
    fallback: document.querySelectorAll(".math-src").length, chem: document.querySelectorAll("#chem .katex").length,
    font: document.fonts.check("16px KaTeX_Main"), width: document.documentElement.scrollWidth };
})().catch(e => ({ error: String(e && e.message || e) }));
</script></body></html>`);
    const PORT = await freePort();
    const server = L.serveStatic(site, PORT);
    const url = `http://127.0.0.1:${PORT}/test.html`;
    try {
      check(await L.waitServer(url), "page: test server is up");
      const { browser } = await L.launch({ autologin: false });
      try {
        for (const width of [360, 1280]) {
          const page = await browser.newPage();
          await page.setViewport({ width, height: 800 });
          const log = L.instrument(page);
          await page.goto(url, { waitUntil: "networkidle0" });
          const r = (await page.evaluate(() => window.RESULT)) || { error: "no RESULT: " + JSON.stringify(log) };
          // The phy bank grows as authors add items: check what holds for any size.
          check(!r.error && r.n >= 3 && r.chunk === "phy.kinematics" && JSON.stringify(r.where) === JSON.stringify(["phy.units-measurements", null]) && r.qtypes.length === r.n && ["mcq-single", "numeric"].every(q => r.qtypes.includes(q)),
            `page ${width}px: the loader registers the preview manifest, loads the kinematics chunk and locates IDs`, r);
          check(r.katex > 15 && r.fallback === 0 && r.chem === 2 && r.font, `page ${width}px: KaTeX renders every formula (mhchem included) with its self-hosted font`, r);
          check(r.width <= width, `page ${width}px: no horizontal overflow`, r.width);
          const fonts = log.responses.filter(x => /\/fonts\//.test(x.url));
          check(fonts.length > 0 && fonts.every(x => (x.status === 200 || x.status === 304) && /\.woff2$/.test(x.url)), `page ${width}px: fonts load from vendor/ as woff2 only`, fonts.map(x => x.status + " " + x.url.replace(/^.*\/fonts\//, "")));
          check(log.requests.every(u => u.startsWith(`http://127.0.0.1:${PORT}/`)), `page ${width}px: no requests to other hosts`);
          check(log.errors.length === 0 && log.failed.length === 0 && log.console.length === 0, `page ${width}px: no errors, failed requests or console warnings`, { e: log.errors, f: log.failed, c: log.console });
          if (width === 360) await page.screenshot({ path: path.join(os.tmpdir(), "content-toolchain-360.png"), fullPage: true });
          await page.close();
        }
        info("screenshot: " + path.join(os.tmpdir(), "content-toolchain-360.png"));
      } finally {
        await browser.close();
      }
    } finally {
      await L.stopServer(server);
      fs.rmSync(site, { recursive: true, force: true });
    }
  }
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
