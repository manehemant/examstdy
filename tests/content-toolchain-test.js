#!/usr/bin/env node
/*
 * Content toolchain (platform plan E2.1): the validator catches each class of
 * error, the build is deterministic and ships only what it should, and a pack
 * manifest round-trips through core/loader.js (in Node, and in a real page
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
    check(r.errors === 0 && r.items === 5, "content/phy: the 5 sample items pass the validator", r.issues.filter(i => i.level === "error"));
    const { rows } = V.readBank(path.join(ROOT, "content", "phy"), "phy");
    const qt = rows.map(x => x.item.qtype).sort();
    check(rows.every(x => x.item.review.status === "draft" && x.item.origin === "authored") && new Set(qt).size === 5, "content/phy samples: 5 different qtypes, all draft and authored", qt);
    const md = CS.status("phy");
    check(fs.readFileSync(path.join(ROOT, "content", "phy", "STATUS.md"), "utf8") === md, "content/phy/STATUS.md is up to date (tools/content-status.js)");
    check(/\| phy\.kinematics \| 3 \| 3 \|/.test(md), "STATUS.md counts chapter x status");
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
      const it = src.get(q._id), en = it.content.en, k = it.key || {};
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
  const where = await st.locate(["phy:ukde0faawt", "phy:cwgvwipra0"]);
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
          check(!r.error && r.n === 3 && r.chunk === "phy.kinematics" && JSON.stringify(r.where) === JSON.stringify(["phy.units-measurements", null]) && r.qtypes.join() === "mcq-single,numeric,assertion-reason",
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
