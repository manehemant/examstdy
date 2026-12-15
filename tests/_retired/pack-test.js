#!/usr/bin/env node
/*
 * Exam packs (platform plan E1.2): the SAT pack reproduces script.js's old
 * constants exactly, and packs/sat/pack.js carries the current pack.json.
 *
 *   node tests/pack-test.js            Node checks, then the page (BASE_URL)
 *   node tests/pack-test.js node       Node checks only
 *
 * The reference is script.js at PACK_BASE_REF (default 6c0320d, the last
 * commit with the constants written out): SECTION_LABELS, TOPIC_NAMES/ICONS/
 * TIPS/DIFFICULTY, SECTION_TOPICS (with rw), TOPIC_SECTION, RW_DOMAINS,
 * MATH_DOMAINS, TOPIC_DOMAIN, QUESTIONS_PER_SET, SET_LENGTHS, DIFFICULTIES,
 * SPR_SHARE, TESTS, DEFAULT_TEST, GRADE_TEST. Compared as JSON (so values, key
 * order and array order), plus types, and TOPIC_DOMAIN pointing at the very
 * domain objects in RW_DOMAINS / MATH_DOMAINS.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, BASE } = L;

const ROOT = L.ROOT;
const REF = process.env.PACK_BASE_REF || "6c0320d";
const NAMES = ["SECTION_LABELS", "QUESTIONS_PER_SET", "TOPIC_NAMES", "TOPIC_ICONS", "TOPIC_TIPS", "TOPIC_DIFFICULTY",
  "SECTION_TOPICS", "TOPIC_SECTION", "RW_DOMAINS", "MATH_DOMAINS", "TOPIC_DOMAIN", "SET_LENGTHS", "DIFFICULTIES",
  "SPR_SHARE", "TESTS", "DEFAULT_TEST", "GRADE_TEST"];

// The constants as script.js wrote them at REF, evaluated from its source.
function reference() {
  const src = execFileSync("git", ["-C", ROOT, "show", REF + ":script.js"], { maxBuffer: 1 << 28 }).toString("utf8");
  const grab = (re) => { const m = re.exec(src); if (!m) throw new Error("script.js@" + REF + ": no " + re); return m[0]; };
  const code = [
    grab(/const SECTION_LABELS = \{[\s\S]*?\n\};/), grab(/const QUESTIONS_PER_SET = .*;/),
    grab(/const TOPIC_NAMES = \{[\s\S]*?\n\};/), grab(/const TOPIC_ICONS = \{[\s\S]*?\n\};/),
    grab(/const TOPIC_TIPS = \{[\s\S]*?\n\};/), grab(/const TOPIC_DIFFICULTY = \{[\s\S]*?\n\};/),
    grab(/const SECTION_TOPICS = \{[\s\S]*?SECTION_TOPICS\.rw = .*;/),
    grab(/const RW_DOMAINS = \[[\s\S]*?for \(const d of RW_DOMAINS\.concat\(MATH_DOMAINS\)\).*;/),
    grab(/const SET_LENGTHS = .*;/), grab(/const DIFFICULTIES = .*;/), grab(/const SPR_SHARE = .*;/),
    grab(/const TESTS = \{[\s\S]*?\n\};/), grab(/const DEFAULT_TEST = .*;/), grab(/const GRADE_TEST = .*;/),
  ].join("\n");
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(code + "\nthis.R = {" + NAMES.join(", ") + "};", ctx);
  // PSAT 8/9 left the site on purpose (owner, 2026-11-29): no psat89 test, PSAT/NMSQT & PSAT 10 is
  // the default, and grades 8 and 9 are no longer offered (10 takes PSAT/NMSQT & PSAT 10).
  const R = ctx.R;
  delete R.TESTS.psat89;
  R.DEFAULT_TEST = "psat";
  delete R.GRADE_TEST[8]; delete R.GRADE_TEST[9];
  return describe(R);
}

// Runs in Node and in the page (stringified): what must stay identical.
function describe(o) {
  const kind = (v) => Array.isArray(v) ? "array" : v === null ? "null" : typeof v;
  const out = { json: {}, kinds: {}, plain: true, frozen: false, domainLinks: true };
  for (const k of Object.keys(o)) {
    out.json[k] = JSON.stringify(o[k]);
    out.kinds[k] = kind(o[k]) + (kind(o[k]) === "object" ? ":" + Object.values(o[k]).map(kind).join(",") : "");
    if (o[k] && typeof o[k] === "object") {
      if (Object.getPrototypeOf(o[k]) !== (Array.isArray(o[k]) ? Array.prototype : Object.prototype)) out.plain = false;
      if (Object.isFrozen(o[k])) out.frozen = true;
    }
  }
  const all = o.RW_DOMAINS.concat(o.MATH_DOMAINS);
  for (const [t, d] of Object.entries(o.TOPIC_DOMAIN)) if (!all.includes(d) || !d.topics.includes(t)) out.domainLinks = false;
  return out;
}

function compare(label, want, got) {
  for (const k of NAMES) {
    check(got.json[k] === want.json[k], `${label}: ${k} has the same values and key order as script.js@${REF}`, got.json[k] === want.json[k] ? undefined : { want: want.json[k].slice(0, 300), got: String(got.json[k]).slice(0, 300) });
    check(got.kinds[k] === want.kinds[k], `${label}: ${k} has the same type`, got.kinds[k] === want.kinds[k] ? undefined : { want: want.kinds[k], got: got.kinds[k] });
  }
  check(got.plain && !got.frozen, `${label}: plain, unfrozen objects and arrays (as before)`);
  check(got.domainLinks, `${label}: TOPIC_DOMAIN points at the domain objects in RW_DOMAINS / MATH_DOMAINS`);
}

// The views as script.js names them.
function asGlobals(V) {
  return {
    SECTION_LABELS: V.sectionLabels, QUESTIONS_PER_SET: V.practice.questionsPerSet,
    TOPIC_NAMES: V.topicNames, TOPIC_ICONS: V.topicIcons, TOPIC_TIPS: V.topicTips, TOPIC_DIFFICULTY: V.topicDifficulty,
    SECTION_TOPICS: V.sectionTopics, TOPIC_SECTION: V.topicSection, RW_DOMAINS: V.domains.rw, MATH_DOMAINS: V.domains.math,
    TOPIC_DOMAIN: V.topicDomain, SET_LENGTHS: V.practice.setLengths, DIFFICULTIES: V.practice.difficulties,
    SPR_SHARE: V.practice.sprShare, TESTS: V.tests, DEFAULT_TEST: V.defaultTest, GRADE_TEST: V.gradeTest,
  };
}

// A fresh registry with the SAT pack loaded, as the page loads them.
function loadPacks(packSrc) {
  const ctx = { console };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "exam-packs.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "loader.js"), "utf8"), ctx); // E1.3: pack.js registers its content manifest
  vm.runInContext(packSrc || fs.readFileSync(path.join(ROOT, "packs", "sat", "pack.js"), "utf8"), ctx);
  return Object.assign(Object.create(ctx.EXAM_PACKS), { realm: ctx });
}

(async () => {
  const want = reference();

  // pack.js carries pack.json.
  let fresh = true;
  try { execFileSync(process.execPath, [path.join(ROOT, "tools", "build-packs.js"), "--check"], { stdio: "pipe" }); } catch (_) { fresh = false; }
  check(fresh, "packs/sat/pack.js embeds the current packs/sat/pack.json (node tools/build-packs.js --check)");
  const P = loadPacks();
  const json = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", "sat", "pack.json"), "utf8"));
  check(P.ACTIVE === "sat" && P.active() && P.active().id === "sat" && P.get("sat") === P.active() && P.get("gre") === null, "registry: sat is registered and active; get() of an unknown pack is null");
  // As published (tools/build-packs.js published): without the notes for us, e.g. "paused" (SAT is paused since 2026-12-08).
  const pub = JSON.parse(require("../tools/build-packs.js").published(fs.readFileSync(path.join(ROOT, "packs", "sat", "pack.json"), "utf8")));
  check(JSON.stringify(P.get("sat").json) === JSON.stringify(pub) && json.paused === true && !("paused" in pub), "registry: the registered data is pack.json as published (its \"paused\" note left out)");
  check(json.keys.prefix === "sat-prep-" && json.dashboard.series.map(s => s.key).join() === "rw,math" && json.variants.map(v => v.id).join() === "psat,sat",
    "pack.json: legacy key prefix, dashboard series rw/math, variants psat/sat (PSAT 8/9 left the site, owner 2026-11-29)");

  // The views equal the old constants.
  // (describe runs in the registry's realm, whose Object.prototype the views have)
  compare("views", want, vm.runInContext("(" + describe + ")", P.realm)(asGlobals(P.views("sat"))));
  const a = P.views("sat"), b = P.views("sat");
  a.sectionTopics.rw.push("x"); a.topicNames["main-idea"] = "x";
  check(b.sectionTopics.rw.length === 35 - 19 && b.topicNames["main-idea"] === "Main Idea" && P.views("sat").sectionTopics.rw.length === 16, "views: every call gives new objects (a caller changing one changes nothing else)");

  // A broken syllabus is refused.
  const bad = (edit) => { const j = JSON.parse(JSON.stringify(json)); edit(j); try { P.register(j, {}); return false; } catch (_) { return true; } };
  check(bad(j => j.syllabus.subjects[0].topics.push("grammar")), "register: refuses a topic in two subjects");
  check(bad(j => j.syllabus.sections[0].domains[0].topics.pop()), "register: refuses a topic in no domain");
  check(bad(j => j.syllabus.sections[1].domains[0].topics.push({ ...j.syllabus.sections[1].domains[1].topics[0] })), "register: refuses a topic in two domains");
  check(bad(j => { j.syllabus.sections[0].domains[0].topics[0].subject = "math"; }), "register: refuses a topic with the wrong subject");
  check(bad(j => { j.variants.forEach(v => { v.default = false; }); }), "register: refuses a pack without a default variant");
  check(loadPacks().get("sat") && P.get("sat").json.id === "sat", "register: a refused pack leaves the registered one alone");

  // script.js no longer writes the constants out (one source: the pack).
  const script = fs.readFileSync(path.join(ROOT, "script.js"), "utf8");
  const literal = NAMES.filter(k => new RegExp("const " + k + " = (\\{|\\[|\\d|\")").test(script));
  check(literal.length === 0, "script.js reads these constants from the pack (no literal copies left)", literal);

  // The page: the globals script.js defines.
  if (process.argv[2] !== "node") {
    const { browser } = await L.launch();
    try {
      const page = await browser.newPage();
      const log = L.instrument(page);
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => typeof TOPIC_DOMAIN === "object" && typeof GRADE_TEST === "object", { timeout: 20000 });
      const got = await page.evaluate(new Function("describe", "names", `
        const d = eval("(" + describe + ")");
        const o = {}; for (const k of names) o[k] = eval(k);
        return d(o);`), describe.toString(), NAMES);
      compare("page", want, got);
      const order = log.requests.map(u => u.replace(L.SITE, "").replace(/\?.*$/, "")).filter(u => /^(figures|core\/exam-packs|packs\/sat\/pack|script)\.js$/.test(u));
      check(order.join(" ") === "figures.js core/exam-packs.js packs/sat/pack.js script.js", "page: loads core/exam-packs.js and packs/sat/pack.js before script.js", order);
      check(log.errors.length === 0, "page: no errors", log.errors);
    } finally {
      await browser.close();
    }
  }
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
