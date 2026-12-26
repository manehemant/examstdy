#!/usr/bin/env node
/*
 * The scholarship-only site (owner, 2026-12-08: "stop the polish and make the
 * platform live and archive everything that's not scholarship"). SAT, JEE
 * Main, JEE Advanced, NEET-UG and GRE carry "paused": true in their pack.json,
 * as UPSC and MPSC have since 2026-12-06; only the two scholarship packs
 * (msse-4, msse-7) are offered, and the home page is the scholarship
 * platform's (core/workspace.js renderScholarship, index.html #schHome).
 * Checks:
 *   unit     the registry marks exactly the seven paused and offers exactly the
 *            two scholarship packs; each paused pack.json says so, its pack.js
 *            is unchanged by it (no "paused", the source's own layout), and its
 *            content is still there; the router offers none of them (catalog,
 *            entry, path), their paths and aliases resolve to { paused } (SAT
 *            and GRE have no path at all), and the root resumes nothing paused:
 *            a stored SAT, JEE or UPSC choice, old SAT progress (satUser) and a
 *            suite's SAT hook all give the home page, with nothing stored
 *            changed, while a stored scholarship exam still opens; the exam
 *            search finds no paused exam; the registry's catalogue fields
 *            (category, grade, tryFive) come from pack.json through
 *            tools/build-packs.js, also for a third, made-up scholarship pack
 *            in a copy of the build; the landing questions a card offers are
 *            all from the year it names; the copy ban (no entrance-exam or SAT
 *            wording, no downplaying, no "MSSE", nothing "official") on the
 *            page's markup, the manifest, brand.js's description and every
 *            Marathi and English string of the home page.
 *   browser  a Render-like build (tests/route-server.js) on SCHOLAR_PORT
 *            (default 5715), the mock backend, nothing but 127.0.0.1:
 *            - a visitor at the root, 390x664, 360x640 (phone emulation) and
 *              1366x768: the scholarship home in Marathi first (html lang mr),
 *              the official names, one card per scholarship exam, nothing of
 *              the multi-exam home (search, popular exams, the exam grid, the
 *              long footer); one screen (no page or sideways scroll), the
 *              headline 28-40px and the text about 19px; English one tap away
 *              (and the same checks again); no paused exam's name, entrance
 *              wording, "MSSE" or "official" anywhere on the page, in either
 *              language; a card opens its exam's five past-paper questions on
 *              its own address, counted as exam_picked, and Back returns home;
 *              the top bar's Sign up is counted (lp_signup_click 30);
 *            - a made-up third scholarship pack in packs/registry.js: its card
 *              appears with no page change; one whose practice isn't open, or
 *              that is paused, doesn't;
 *            - root resume, signed in: old SAT progress keys, a stored SAT, JEE
 *              Main or UPSC choice: the home page (never the SAT dashboard, its
 *              goal screen or a paused message), everything stored kept; a
 *              stored msse-7 opens msse-7; the signed-in home's own headline
 *              and "Start practice" cards; Settings' exam switcher and My exams
 *              list only the scholarship exams;
 *            - a visitor with old SAT progress on the device: the home page;
 *            - the paused paths and aliases (/jee-main/, /jee-adv/, /neet/,
 *              /jee, /upsc-pre/): the paused message (Marathi first), whose
 *              button opens the scholarship home; /sat/ and /gre/ are no page.
 * Screenshots: tests/screenshots/scholarship-*.png.
 *
 *   node tests/scholarship-only-test.js [unit]
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check } = L;
const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.SCHOLAR_PORT || 5715);
const BASE = "http://127.0.0.1:" + PORT;
const PAUSED = ["sat", "jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre", "gre"];
const OFFERED = ["msse-4", "msse-7"];
const NAMES = {
  "msse-4": { mr: "प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ४)", en: "Primary Scholarship Examination (Class 4)" },
  "msse-7": { mr: "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७)", en: "Upper Primary Scholarship Examination (Class 7)" },
};
// What the public pages must never say now (owner, 2026-12-08, and the copy rules).
const BANNED = [
  /entrance/i, /प्रवेश परीक्षा/, /\b(JEE|NEET|UPSC|MPSC|IIT)\b/, /\bP?SAT\b/, /\bGRE\b/, /civil[- ]services/i,
  /Type your exam: /, /once its practice is open/i, /coming soon/i, /early practice/i, /more (are )?being added/i,
  /not covered/i, /limited coverage/i, /\bso far\b/i, /\bMSSE\b/i, /\bofficial\b/i, /अधिकृत/, /18\+/, /adults? only/i, /\beasy\b/i,
];
const bannedIn = (text) => BANNED.filter(re => re.test(text)).map(String);
// The footer disclaimer the owner removed (2026-12-08 20:30), in either language: brand.js's short
// line, the pack's MSCE notice and their Marathi (core/strings.js tm.short, tm.shortWith; pack.json).
const DISCLAIMER = /not affiliated|independent practice site|endorsed by|Government of Maharashtra|स्वतंत्र सराव संकेतस्थळ|संलग्न नाही|मान्यता दिलेली नाही/i;
const VIEWPORTS = [{ w: 390, h: 664, phone: true }, { w: 360, h: 640, phone: true }, { w: 1366, h: 768 }];

function memStorage(init) {
  const st = { d: {}, getItem(k) { return k in this.d ? this.d[k] : null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
  for (const [k, v] of Object.entries(init || {})) st.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
  return st;
}

function unit() {
  global.self = global.self || globalThis;
  delete require.cache[require.resolve("../packs/registry.js")];
  require("../packs/registry.js");
  const reg = globalThis.EXAM_CATALOG;
  const paused = reg.filter(e => e.paused).map(e => e.id).sort();
  check(JSON.stringify(paused) === JSON.stringify(PAUSED.slice().sort()), "registry: exactly the seven non-scholarship packs are paused", reg.map(e => [e.id, !!e.paused]));
  for (const id of PAUSED) {
    const dir = path.join(ROOT, "packs", id);
    const pj = JSON.parse(fs.readFileSync(path.join(dir, "pack.json"), "utf8"));
    const js = fs.readFileSync(path.join(dir, "pack.js"), "utf8");
    check(pj.paused === true && !/"paused"/.test(js), `${id}: pack.json says paused; its published pack.js doesn't carry the note`);
    if (fs.existsSync(path.join(dir, "manifest.json")) && id !== "sat") {
      const m = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
      const missing = (m.chunks || []).map(c => path.join(String(m.dir || "content-dist/"), c.file)).filter(f => !fs.existsSync(path.join(ROOT, f)));
      check(/const MANIFEST = \{/.test(js) && missing.length === 0, `${id}: its content is kept (manifest embedded, all ${(m.chunks || []).length} chunks in content-dist)`, missing.slice(0, 3));
    }
  }
  // Pausing leaves a pack.js as the pack.json writes it (tools/build-packs.js published): the
  // pack.json minus its "paused" line gives the same published block.
  const BP = require("../tools/build-packs.js");
  for (const id of ["sat", "jee-main", "neet"]) {
    const text = fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8");
    const without = text.replace(/^[ \t]*"paused":[ \t]*true,[ \t]*\r?\n/m, "");
    check(BP.published(text) === BP.published(without), `${id}: the pause doesn't rewrite its published pack.json block (same bytes as without the note)`);
  }
  check(fs.existsSync(path.join(ROOT, "data", "v4")) && fs.readdirSync(path.join(ROOT, "data", "v4")).length > 0, "SAT: its question data (data/v4) is kept");

  globalThis.STORAGE_KEYS = require("../core/storage-keys.js");
  delete require.cache[require.resolve("../core/exam-router.js")];
  const R = require("../core/exam-router.js");
  const ids = R.catalog().map(e => e.id);
  check(JSON.stringify(ids) === JSON.stringify(OFFERED), "router: only msse-4 and msse-7 are offered", ids);
  check(PAUSED.every(id => !R.entry(id) && !R.hasPath(id) && R.paused(id)), "router: no paused exam has an entry or a path; each is paused");
  for (const [p, id] of [["/jee-main/", "jee-main"], ["/jee-adv/", "jee-adv"], ["/neet/", "neet"], ["/jee", "jee-main"], ["/hi/neet/x", "neet"], ["/upsc", "upsc-pre"], ["/mpsc-pre/", "mpsc-pre"]]) {
    const r = R.resolve({ pathname: p });
    check(r.exam === null && r.paused === id && r.source === "paused", `router: ${p} resolves to the paused ${id}`, r);
  }
  for (const p of ["/sat/", "/gre/", "/psat/"]) {
    const x = R.parse(p);
    check(!x.exam && !x.paused && !x.root, `router: ${p} is no exam's address (SAT and GRE have no path, compliance F1)`, x);
  }
  // Root resume: nothing paused opens at the root; the stored data stays.
  const enrol = (o) => ({ "xp.pf.enrol": o });
  const cases = [
    ["a stored SAT choice and old SAT progress", enrol({ activeExam: "sat", exams: ["sat"] }), { satUser: true }],
    ["a stored JEE Main choice", enrol({ activeExam: "jee-main", exams: ["jee-main", "neet"] }), {}],
    ["a stored NEET choice", enrol({ activeExam: "neet" }), {}],
    ["a stored UPSC choice", enrol({ activeExam: "upsc-pre", exams: ["upsc-pre"] }), {}],
    ["a stored GRE choice", enrol({ activeExam: "gre" }), {}],
    ["old SAT progress only (legacy keys, no choice)", { "sat-prep-scores": { "2026-10-01": { rw: 30 } }, "sat-prep-history": [1] }, { satUser: true }],
    ["a suite's SAT hook", {}, { hookExam: "sat" }],
  ];
  for (const [what, init, o] of cases) {
    const st = memStorage(init);
    const before = JSON.stringify(st.d);
    for (const p of ["/", "/index.html", "/mr/"]) {
      const r = R.resolve(Object.assign({ pathname: p, storage: st }, o));
      check(r.exam === null && !r.paused && r.source === "picker", `root resume (${p}): ${what} -> the home page`, r);
    }
    check(JSON.stringify(st.d) === before, `root resume: ${what}: nothing stored changes`);
  }
  const live = memStorage(enrol({ activeExam: "msse-7", exams: ["msse-7", "sat"] }));
  const rl = R.resolve({ pathname: "/", storage: live, satUser: true });
  check(rl.exam === "msse-7" && rl.source === "profile", "root resume: a stored msse-7 still opens msse-7", rl);
  check(R.resolve({ pathname: "/neet/", storage: live }).paused === "neet", "a paused path still shows its paused message, whatever is stored");

  const S = require("../core/exam-search.js");
  for (const q of ["sat", "psat", "jee", "jee main", "iit", "neet", "medical", "gre", "upsc", "mpsc", "ias", "engineering entrance"]) {
    const v = S.classify(q, R.catalog());
    check(!v.hits.some(h => PAUSED.includes(h.id)) && !(v.suggestions || []).some(id => PAUSED.includes(id)), `search: "${q}" finds no paused exam`, v.kind);
  }

  // The catalogue fields, from pack.json picker through build-packs.
  for (const id of OFFERED) {
    const e = reg.find(x => x.id === id);
    check(e.category === "scholarship" && e.title.mr === NAMES[id].mr && e.title.en === NAMES[id].en && e.grade && e.grade.mr && e.grade.en && e.practice === "ready" && !e.paused,
      `registry: ${id} is in the scholarship catalogue under its official names`, e);
    const pj = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8"));
    check(e.tryFive && e.tryFive.year === pj.landingFrom.year && e.tryFive.n === 5, `registry: ${id}'s card offers its landing's 5 questions from the ${pj.landingFrom.year} paper`, e.tryFive);
    // Every question the landing may show (the five and the spares) is from that year's paper.
    const bad = [];
    for (const qid of pj.landing.five.concat(pj.landing.spare || [])) {
      const f = path.join(ROOT, "content-dist", "q", qid.split(":")[1] + ".json");
      const y = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")).pyq : null;
      if (!y || y.year !== pj.landingFrom.year || y.exam !== pj.landingFrom.exam) bad.push(qid);
    }
    check(bad.length === 0, `${id}: every landing question (five and spares) is from the ${pj.landingFrom.exam} ${pj.landingFrom.year} paper`, bad);
  }
  thirdPackBuild();
  copyBan();
  followUpUnit(R);
}

// The follow-up release (2026-12-09): tester M1, M2, L1, L3-L6 and compliance N1-N3 of 69a6c1b6.
function followUpUnit(R) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  // M1 / N1: the sign-in and sign-up screen has no notice line, only the Trademarks link.
  const a0 = html.indexOf('<section id="authScreen"');
  const auth = html.slice(a0, html.indexOf("</section>", a0)).replace(/<!--[\s\S]*?-->/g, "");
  check(!/data-tm-line|data-tm-plain/.test(auth) && !DISCLAIMER.test(auth) && /href="\/trademarks\/"[^>]*>Trademarks and disclaimers →<\/a>/.test(auth),
    "M1: the sign-in/sign-up screen's markup has no non-affiliation line and keeps the Trademarks link");
  // M2: the language index.html states for the screens drawn before the registry loads (core/i18n.js
  // siteHint) is what site() works out from the registry: every exam on offer shares it.
  const tag = /<html\b[^>]*>/.exec(html)[0];
  const hint = (/\sdata-site-lang="(\w+)"/.exec(tag) || [])[1] || null;
  const cat = R.catalog();
  const langs = cat.map(e => e.lang || "en");
  const want = langs.every(l => l === langs[0]) && langs[0] !== "en" ? langs[0] : null;
  check(hint === want && hint === "mr" && /\sdata-site-parents\b/.test(tag) === cat.every(e => e.parents === true),
    "M2: <html data-site-lang> / data-site-parents match the exams on offer (Marathi, parents' wording)", { tag, want });
  // The same in core/i18n.js before any app script: a new tab with nothing saved is Marathi with the
  // parents' wording; a saved English choice wins; a suite that brings the paused exams back gets none.
  const runI18n = (store, hook) => {
    // A page still loading (its DOM start never comes here): early() alone sets <html lang>, as in the <head>.
    const doc = { readyState: "loading", addEventListener() {}, documentElement: { lang: "en", getAttribute: (n) => (n === "data-site-lang" ? hint : null), hasAttribute: (n) => n === "data-site-parents" } };
    const ctx = { document: doc, localStorage: memStorage(store), sessionStorage: memStorage({}), SATPREP_TEST_HOOK: hook, I18N_STRINGS: globalThis.I18N_STRINGS };
    new Function("self", fs.readFileSync(path.join(ROOT, "core", "i18n.js"), "utf8"))(ctx);
    return { lang: doc.documentElement.lang, parents: ctx.I18N.forParents(), I: ctx.I18N };
  };
  delete require.cache[require.resolve("../core/strings.js")];
  require("../core/strings.js");
  const fresh = runI18n({}, undefined), en = runI18n({ "examstdy.lang": "en" }, undefined), unp = runI18n({}, { paused: false });
  check(fresh.lang === "mr" && fresh.parents && en.lang === "en" && unp.lang === "en",
    "M2: before the app's scripts, a new tab is Marathi with the parents' wording; a saved English choice and the paused-exams test mode stay English", [fresh, en, unp].map(x => [x.lang, x.parents]));
  // L6: the check-email step's lines in Marathi, the address kept as typed.
  const mr = fresh.I;
  const lines = [
    "We sent a link to parent.one@example.com. Open it to confirm your email, then you're in.",
    "We sent a sign-in link to parent.one@example.com. Open it on this device to sign in. If you're new, you'll set up your account next.",
    "Confirm your email to finish signing up: open the link we sent to parent.one@example.com.",
    "Sent again. It can take a minute to arrive.",
  ];
  const outs = lines.map(s => mr.translate(s));
  check(outs.every(o => typeof o === "string" && /[ऀ-ॿ]/.test(o) && !/[A-Za-z]{3,}/.test(o.replace("parent.one@example.com", "").replace(/साइन इन/g, ""))) && outs.slice(0, 3).every(o => o.includes("parent.one@example.com")),
    "L6: the check-email step's sentences show in Marathi, with the email address unchanged", outs);
  // L1: Maharashtra on the home page, in both languages.
  const S = globalThis.I18N_STRINGS;
  check(/Maharashtra/.test(S["sch.sub"].en) && /महाराष्ट्र/.test(S["sch.sub"].mr) && html.includes(`<p id="schSub" class="sch-sub">${S["sch.sub"].en}</p>`),
    "L1: the home page's line names Maharashtra (महाराष्ट्र in Marathi)", S["sch.sub"]);
  // L5: each landing's hook headline opens with the exam's official name, in both languages.
  for (const id of OFFERED) {
    const pj = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8"));
    const js = fs.readFileSync(path.join(ROOT, "packs", id, "pack.js"), "utf8");
    const ok = ["mr", "en"].every(l => pj.landing.hook[l].startsWith(NAMES[id][l] + ": ") && pj.landingFrom.hook[l] === pj.landing.hook[l] && js.includes(JSON.stringify(pj.landing.hook[l])));
    check(ok && bannedIn(pj.landing.hook.en + " " + pj.landing.hook.mr).length === 0, `L5: ${id}'s landing headline starts with the official name (both languages; pack.json and the published pack.js)`, pj.landing.hook);
  }
  // N2 / N3: the privacy notice says what the app does now.
  const privacy = fs.readFileSync(path.join(ROOT, "privacy.html"), "utf8").replace(/\s+/g, " ");
  check(/If the exam you chose is one whose practice is paused, the choice is kept but no longer opens that exam: the site opens on its home page instead\./.test(privacy),
    "N2: the privacy notice says a paused exam's stored choice is kept but doesn't open it");
  check(/presses Sign up or Sign in on the home page/.test(privacy) && /the home page's Sign up or Sign in\)/.test(privacy) && /counted at most once per page load, as that number and the details above only: nothing about who pressed it\./.test(privacy),
    "N3: the privacy notice describes the home page's anonymous Sign up / Sign in counts");
}

// A copy of the pack build with a made-up third scholarship pack: build-packs gives it a
// catalogue entry like the other two, and nothing else needs to change (the page reads the registry).
function thirdPackBuild() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-scholar-"));
  for (const f of ["tools/build-packs.js", "core/exam-packs.js", "core/loader.js"]) {
    fs.mkdirSync(path.join(dir, path.dirname(f)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  }
  const src = path.join(ROOT, "packs", "msse-4");
  for (const id of ["msse-4", "msse-9"]) {
    const to = path.join(dir, "packs", id);
    fs.mkdirSync(to, { recursive: true });
    const pj = JSON.parse(fs.readFileSync(path.join(src, "pack.json"), "utf8"));
    const m = JSON.parse(fs.readFileSync(path.join(src, "manifest.json"), "utf8"));
    if (id === "msse-9") {
      pj.id = id;
      pj.picker.title = { mr: "चाचणी शिष्यवृत्ती परीक्षा (इयत्ता ९)", en: "Test Scholarship Examination (Class 9)" };
      pj.picker.grade = { mr: "इयत्ता ९", en: "Class 9" };
      m.pack = id;
    } else fs.copyFileSync(path.join(src, "pack.js"), path.join(to, "pack.js"));
    fs.writeFileSync(path.join(to, "pack.json"), JSON.stringify(pj, null, 2) + "\n");
    fs.writeFileSync(path.join(to, "manifest.json"), JSON.stringify(m, null, 2) + "\n");
  }
  let reg = null;
  try {
    const BP = require(path.join(dir, "tools", "build-packs.js"));
    // As `node tools/build-packs.js` does: each pack's pack.js first (msse-9's from the template), then the registry.
    for (const id of BP.packIds()) BP.update(id);
    const ctx = {};
    new Function("self", BP.registrySource())(ctx);
    reg = ctx.EXAM_CATALOG;
  } catch (e) { check(false, "third pack: the copied build ran", String(e && e.stack || e).slice(0, 300)); return; }
  const x = reg.find(e => e.id === "msse-9");
  check(reg.length === 2 && !!x && x.category === "scholarship" && x.practice === "ready" && x.title.en === "Test Scholarship Examination (Class 9)" && x.grade.mr === "इयत्ता ९" && x.tryFive && x.tryFive.n === 5,
    "third pack: a new pack.json with picker.category \"scholarship\" gets its catalogue entry from build-packs alone", x);
  fs.rmSync(dir, { recursive: true, force: true });
}

// The page's own words: what it ships (markup without comments and scripts, the manifest, the
// description) and every string the home page shows, in both languages.
function copyBan() {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  // The archived SAT screens (#landing ... the SAT test report) keep their marks: they open only
  // while SAT is offered. Everything else in the markup is checked.
  const visible = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<section id="(onboarding|landing|results|testIntro|testReport)"[\s\S]*?<\/section>\s*(?=<section|<\/main>|<!--)/g, "")
    .replace(/<option value="(psat|sat)">[^<]*<\/option>/g, "");
  const top = visible.slice(0, visible.indexOf('<section id="onboarding"') > 0 ? visible.indexOf('<section id="onboarding"') : visible.length);
  check(bannedIn(top).length === 0, "copy: the shell's markup (sign-in, home, exam page, paused page) has no banned wording", bannedIn(top));
  for (const s of ["Free practice for India's entrance exams, and SAT® practice", "Type your exam: JEE, NEET, SAT…", "with timed practice tests once its practice is open"]) {
    check(!html.includes(s), `copy: index.html no longer says "${s}"`);
  }
  const title = /<title>([^<]*)<\/title>/.exec(html)[1];
  const desc = /<meta name="description" content="([^"]*)"/.exec(html)[1];
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.webmanifest"), "utf8"));
  global.self = global.self || globalThis;
  delete require.cache[require.resolve("../supabase/functions/_shared/brand.js")];
  require("../supabase/functions/_shared/brand.js");
  const B = globalThis.SATPREP_BRAND;
  check(/शिष्यवृत्ती/.test(title) && /Scholarship/.test(title) && bannedIn(title).length === 0, "copy: the page title is the scholarship platform's", title);
  check(desc === man.description && desc === B.description && /scholarship/i.test(desc) && bannedIn(desc).length === 0, "copy: meta description = manifest = brand.js description, scholarship, no banned wording", desc);
  check(bannedIn(B.tagline).length === 0, "copy: brand.js tagline has no banned wording", B.tagline);
  delete require.cache[require.resolve("../core/strings.js")];
  require("../core/strings.js");
  const S = globalThis.I18N_STRINGS;
  const homeKeys = Object.keys(S).filter(k => /^(sch|home|auth|signup|signin|paused|tm|common)\./.test(k) && !/^home\.(sat|jee|neet|upsc|mpsc|gre)/.test(k));
  const words = (e) => [e.en, e.mr, e.parent && e.parent.en, e.parent && e.parent.mr].filter(Boolean).join(" | ");
  const hits = homeKeys.map(k => [k, bannedIn(words(S[k]))]).filter(([, b]) => b.length);
  check(hits.length === 0, `copy: none of the ${homeKeys.length} home, sign-in and paused-page strings (both languages) has banned wording`, hits.slice(0, 5));
  check(["sch.title", "sch.sub", "sch.titleUser", "sch.subUser", "sch.list", "sch.try", "sch.start", "sch.see"].every(k => S[k] && S[k].en && S[k].mr), "copy: every scholarship-home string has its English and Marathi");
  for (const id of OFFERED) check(!/MSSE/i.test(JSON.stringify(globalThis.EXAM_CATALOG.find(e => e.id === id).title)), `copy: ${id}'s card names never say MSSE`);
  // The scholarship home's footer: links only, no disclaimer line (owner, 2026-12-08 20:30).
  const foot = (/<footer class="sch-foot">([\s\S]*?)<\/footer>/.exec(html) || [])[1] || "";
  check(!!foot && !/data-tm-line|data-tm-short|tm-notice/.test(foot) && /href="privacy.html"[^>]*>Privacy notice</.test(foot) && /href="\/trademarks\/"[^>]*>Trademarks/.test(foot),
    "disclaimer: the scholarship home's footer has no disclaimer line, and keeps the Privacy notice and Trademarks links", foot.slice(0, 200));
  // The privacy notice's opening line: scholarship first, and still says the paused exams' data is kept.
  const privacy = fs.readFileSync(path.join(ROOT, "privacy.html"), "utf8");
  const opening = (/<p>Last updated:[\s\S]*?<\/p>/.exec(privacy) || [""])[0].replace(/<[^>]+>/g, "");
  check(/is a practice app for the Maharashtra scholarship exams \(Class 4 and Class 7\)\./.test(opening) && /other exams it offered before 8 December 2026 is paused/.test(opening) && /practice data is still kept/.test(opening) && !/entrance|\bP?SAT\b|JEE|NEET/i.test(opening),
    "privacy: the opening line names the scholarship exams only, and says the other exams' practice data is still kept", opening);
  // (2026-12-13: Facebook sign-in beside Google's, release funnel-2; the pin with the text is in phase4c-unit-test.js.)
  check(B.privacyUpdated === "2026-12-13", "privacy: 'Last updated' moved to the day of the change", B.privacyUpdated);
}

// ── Browser ──
const HOOK_GUEST = () => { window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true }, track: { sink: (e) => { (window.__ev = window.__ev || []).push(e); } } }; };
const errorsOf = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|ERR_FAILED|net::|404/.test(c)));
const visibleId = (page, id) => page.waitForFunction((n) => { const e = document.getElementById(n); return !!e && !e.hidden && e.getClientRects().length > 0; }, { timeout: 30000 }, id).then(() => true).catch(() => false);
const shownScreens = (page) => page.evaluate(() => [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id));

async function newPage(browser, vp, hookFn, arg, opts = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const log = L.instrument(page);
  await page.evaluateOnNewDocument(hookFn, arg);
  await page.setRequestInterception(true);
  page.on("request", r => {
    const u = new URL(r.url());
    if (opts.registryExtra && u.hostname === "127.0.0.1" && u.pathname === "/packs/registry.js") {
      const body = fs.readFileSync(path.join(opts.dir, "packs", "registry.js"), "utf8") + "\nself.EXAM_CATALOG.push(" + opts.registryExtra.map(e => JSON.stringify(e)).join(", ") + ");\n";
      return r.respond({ status: 200, contentType: "text/javascript; charset=utf-8", body });
    }
    return u.hostname === "127.0.0.1" || /^(data|blob):/.test(r.url()) ? r.continue() : r.abort();
  });
  await page.setViewport({ width: vp.w, height: vp.h, isMobile: !!vp.phone, hasTouch: !!vp.phone });
  return { ctx, page, log };
}
async function waitHome(page) {
  return page.waitForFunction(() => {
    const s = document.getElementById("schHome"), p = document.getElementById("examPicker");
    return !!s && !s.hidden && !!p && !p.hidden && document.body.dataset.home === "scholarship" && document.querySelectorAll("#schList .sch-card").length > 0;
  }, { timeout: 30000 }).then(() => true).catch(() => false);
}

// An exam page's footer: its line (empty for a scholarship exam), the visible text, the links,
// and the practice and mock screens' lines.
function examFoot(page) {
  return page.evaluate(() => {
    const f = document.querySelector("#examHome .eh-foot");
    return { line: f.querySelector("[data-tm-line]").textContent, text: document.body.innerText,
      links: [...f.querySelectorAll("a")].filter(a => a.getClientRects().length).map(a => a.getAttribute("href")),
      feet: [...document.querySelectorAll("[data-pf-screen] [data-tm-line]")].map(e => e.textContent) };
  });
}

// What the home page shows, its type and its fit.
function homeFacts(page) {
  return page.evaluate(() => {
    const el = document.scrollingElement || document.documentElement;
    const px = (id) => parseFloat(getComputedStyle(document.getElementById(id)).fontSize);
    const shown = (sel) => [...document.querySelectorAll(sel)].some(e => !e.closest("[hidden]") && e.getClientRects().length > 0 && getComputedStyle(e).display !== "none");
    const cards = [...document.querySelectorAll("#schList .sch-card")].map(b => {
      const r = b.getBoundingClientRect();
      return { id: b.dataset.exam, name: b.querySelector(".sch-name").textContent, alt: (b.querySelector(".sch-name-alt") || {}).textContent || "",
        nameLang: b.querySelector(".sch-name").lang, go: b.querySelector(".sch-go").textContent, goPx: parseFloat(getComputedStyle(b.querySelector(".sch-go")).fontSize),
        namePx: parseFloat(getComputedStyle(b.querySelector(".sch-name")).fontSize), box: [r.left, r.top, r.right, r.bottom].map(Math.round) };
    });
    return {
      lang: document.documentElement.lang, title: document.getElementById("schTitle").textContent, sub: document.getElementById("schSub").textContent,
      titlePx: px("schTitle"), subPx: px("schSub"), cards, iw: innerWidth, ih: innerHeight, sh: el.scrollHeight, sw: el.scrollWidth,
      legacy: { search: shown("#examSearch"), list: shown("#examList"), quick: shown("#homeQuick"), foot: shown(".home-foot"), how: shown("#how") },
      text: document.body.innerText, docTitle: document.title,
      // L2: the catalogue heading on show; L3: each no-break part on one line; L4: the Sign in and Sign up on show.
      h2: (() => { const e = document.getElementById("schListTitle"); const r = e.getBoundingClientRect(); return { text: e.textContent, px: parseFloat(getComputedStyle(e).fontSize), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) }; })(),
      nobr: [...document.querySelectorAll("#schList .sch-card")].map(b => [...b.querySelectorAll(".sch-nobr")].map(s => ({ t: s.textContent, rects: s.getClientRects().length }))),
      signin: [...document.querySelectorAll('#examPicker [data-guest-act="signin"]')].filter(e => e.getClientRects().length && getComputedStyle(e).display !== "none").map(e => { const r = e.getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), px: parseFloat(getComputedStyle(e).fontSize), bottom: Math.round(r.bottom), text: e.textContent }; }),
      signup: [...document.querySelectorAll('#examPicker .guest-head [data-guest-act="signup"]')].filter(e => e.getClientRects().length && getComputedStyle(e).display !== "none").map(e => ({ primary: e.classList.contains("btn-primary"), h: Math.round(e.getBoundingClientRect().height) })),
      foot: (() => { const f = document.querySelector(".sch-foot"); const r = f.getBoundingClientRect(); return { text: f.innerText, bottom: Math.round(r.bottom),
        links: [...f.querySelectorAll("a")].filter(a => a.getClientRects().length).map(a => a.getAttribute("href")) }; })(),
    };
  });
}
function checkHome(h, tag, lang, opts = {}) {
  const other = lang === "mr" ? "en" : "mr";
  const ids = h.cards.map(c => c.id);
  check(h.lang === lang, `${tag}: the page is in ${lang === "mr" ? "Marathi" : "English"}`, h.lang);
  check(JSON.stringify(ids) === JSON.stringify(opts.ids || OFFERED), `${tag}: one card per scholarship exam, in the registry's order`, ids);
  for (const c of h.cards.filter(c => NAMES[c.id])) {
    check(c.name === NAMES[c.id][lang] && c.alt === NAMES[c.id][other] && c.nameLang === lang, `${tag}: ${c.id}'s official name in ${lang}, the ${other} one under it`, c);
  }
  check(!Object.values(h.legacy).some(Boolean), `${tag}: nothing of the multi-exam home shows (search, popular exams, exam grid, long footer)`, h.legacy);
  const words = BANNED.filter(re => re.test(h.text));
  // Each banned word with the line it is on, so a failure says where.
  check(words.length === 0, `${tag}: no paused exam's name, entrance wording, MSSE or "official" anywhere on the page`,
    words.map(re => String(re) + " in: " + (h.text.split("\n").find(line => re.test(line)) || "?").slice(0, 160)));
  check(!DISCLAIMER.test(h.text) && h.foot.links.includes("privacy.html") && h.foot.links.includes("/trademarks/"),
    `${tag}: no disclaimer line anywhere on the page; the footer keeps Privacy notice and Trademarks`, { disclaimer: (h.text.match(DISCLAIMER) || [])[0], links: h.foot.links });
  check(h.titlePx >= 28 && h.titlePx <= 40 && h.subPx >= 18.5 && h.subPx <= 20 && h.cards.every(c => c.namePx >= 18.5 && c.goPx >= 18), `${tag}: large type (headline ${h.titlePx}px, text ${h.subPx}px, cards ${h.cards.map(c => c.namePx + "/" + c.goPx).join(",")}px)`);
  // L2 (2026-12-09): the catalogue heading shows at every size, at the headings' size.
  check(h.h2.text === (lang === "mr" ? "शिष्यवृत्ती परीक्षा" : "Scholarship exams") && h.h2.w > 1 && h.h2.h > 20 && h.h2.px >= 28 && h.h2.px <= 40, `${tag}: the "${h.h2.text}" heading shows (${h.h2.px}px)`, h.h2);
  // L3: "(इयत्ता ७)" / "(Class 7)" and the last word with its "→" each stay on one line.
  check(h.nobr.length === h.cards.length && h.nobr.every(parts => parts.length >= 2 && parts.some(p => /^\(/.test(p.t)) && parts.some(p => /→$/.test(p.t)) && parts.every(p => p.rects === 1)),
    `${tag}: no orphan: each card's "(class)" and "word →" stay on one line`, h.nobr);
  if (opts.guest) {
    // L4: Sign up is the top bar's main button; Sign in is on show at every size, a full-size target.
    check(h.signup.length === 1 && h.signup[0].primary && h.signup[0].h >= 44, `${tag}: Sign up is the top bar's primary button`, h.signup);
    check(h.signin.length === 1 && h.signin[0].h >= 44 && h.signin[0].px >= (opts.phone ? 18 : 16) && h.signin[0].bottom <= h.ih + 1,
      `${tag}: one Sign in on show, at least 44px tall, ${opts.phone ? 18 : 16}px text or more, on the screen`, h.signin);
  }
  if (opts.fit !== false) {
    check(h.sh <= h.ih + 1 && h.sw <= h.iw, `${tag}: one screen: no page scroll (${h.sh} <= ${h.ih}) and no sideways scroll (${h.sw} <= ${h.iw})`);
    check(h.cards.every(c => c.box[0] >= 0 && c.box[2] <= h.iw && c.box[3] <= h.ih) && h.foot.bottom <= h.ih + 1, `${tag}: every card and the footer inside the screen`, { cards: h.cards.map(c => c.box), foot: h.foot.bottom });
  } else check(h.sw <= h.iw, `${tag}: no sideways scroll`, [h.sw, h.iw]);
}

async function visitor(browser, vp, dir) {
  const tag = `visitor / ${vp.w}x${vp.h}`;
  const { ctx, page, log } = await newPage(browser, vp, HOOK_GUEST);
  await page.goto(BASE + "/", { waitUntil: "networkidle0", timeout: 90000 });
  if (!check(await waitHome(page), `${tag}: the scholarship home shows`, await shownScreens(page))) { await ctx.close(); return; }
  await page.waitForFunction(() => document.documentElement.lang === "mr", { timeout: 10000 }).catch(() => {});
  await L.sleep(200);
  const mr = await homeFacts(page);
  checkHome(mr, tag + " (mr)", "mr", { guest: true, phone: !!vp.phone });
  check(mr.title === "तुमचे मूल शिष्यवृत्ती परीक्षेचे खरे प्रश्न सोडवू शकेल का?" && /मागील प्रश्नपत्रिकांतील/.test(mr.sub), `${tag} (mr): the parents' headline and line in Marathi`, [mr.title, mr.sub]);
  // L1 (2026-12-09): Maharashtra is on the page itself, not only in the meta description.
  check(/महाराष्ट्र/.test(mr.sub) && /महाराष्ट्र/.test(mr.text), `${tag} (mr): "महाराष्ट्र" shows on the home page`, mr.sub);
  check(mr.cards.every(c => c.go === "२०२६ च्या पेपरमधील ५ प्रश्न सोडवा →"), `${tag} (mr): each card offers 5 questions from the 2026 paper`, mr.cards.map(c => c.go));
  check(/शिष्यवृत्ती/.test(mr.docTitle) && /^ExamStdy · /.test(mr.docTitle), `${tag}: the tab title`, mr.docTitle);
  await page.screenshot({ path: path.join(L.SHOTS, `scholarship-home-mr-${vp.w}x${vp.h}.png`) });
  // English, one tap away.
  await page.evaluate(() => { const b = [...document.querySelectorAll('#examPicker [data-lang-set="en"]')].find(x => x.getClientRects().length); b.click(); });
  await page.waitForFunction(() => document.documentElement.lang === "en", { timeout: 10000 }).catch(() => {});
  await L.sleep(200);
  const en = await homeFacts(page);
  checkHome(en, tag + " (en)", "en", { guest: true, phone: !!vp.phone });
  check(en.title === "Can your child solve real scholarship exam questions?" && en.cards.every(c => c.go === "Try 5 questions from the 2026 paper →"), `${tag} (en): headline and cards in English`, [en.title, en.cards.map(c => c.go)]);
  check(/Maharashtra/.test(en.sub), `${tag} (en): "Maharashtra" shows on the home page`, en.sub);
  await page.screenshot({ path: path.join(L.SHOTS, `scholarship-home-en-${vp.w}x${vp.h}.png`) });
  // Back to Marathi, then a card: its exam's five questions on its own address, counted.
  await page.evaluate(() => { const b = [...document.querySelectorAll('#examPicker [data-lang-set="mr"]')].find(x => x.getClientRects().length); b.click(); });
  await page.waitForFunction(() => document.documentElement.lang === "mr", { timeout: 10000 }).catch(() => {});
  await page.evaluate(() => { window.__ev = []; });
  await page.click('#schList .sch-card[data-exam="msse-4"]');
  const lp = await visibleId(page, "lpFive");
  await L.sleep(900);
  const at = await page.evaluate(() => ({ path: location.pathname, ev: (window.__ev || []).map(e => e.type + ":" + (e.exam || "") + (e.value !== undefined ? ":" + e.value : "")), hook: (document.getElementById("lpTitle") || {}).textContent }));
  check(lp && at.path === "/msse-4/", `${tag}: the Class 4 card opens its five past-paper questions at /msse-4/`, at);
  check(at.ev.includes("exam_picked:msse-4") && at.ev.includes("lp_shown:msse-4"), `${tag}: the card's click is counted (exam_picked msse-4, then the landing's lp_shown)`, at.ev);
  // L5 (2026-12-09): the landing's headline opens with the exam's official name.
  check(at.hook === NAMES["msse-4"].mr + ": यातील किती प्रश्न तुमचे मूल सोडवू शकेल?", `${tag}: the Class 4 landing's headline uses the official name`, at.hook);
  const lf = await examFoot(page);
  check(lf.line === "" && !DISCLAIMER.test(lf.text) && lf.links.includes("/privacy.html") && lf.links.includes("/trademarks/") && lf.feet.every(t => t === ""),
    `${tag}: the Class 4 landing has no disclaimer line (page or practice footers); Privacy notice and Trademarks stay`, lf);
  await page.goBack();
  const back = await waitHome(page);
  check(back && await page.evaluate(() => location.pathname) === "/", `${tag}: Back returns to the scholarship home at /`);
  // The top bar's Sign up: counted, then the sign-up panel.
  await page.evaluate(() => { window.__ev = []; });
  await page.evaluate(() => { const b = [...document.querySelectorAll('#examPicker .guest-head [data-guest-act="signup"]')].find(x => x.getClientRects().length); b.click(); });
  await L.sleep(400);
  const su = await page.evaluate(() => ({ ev: (window.__ev || []).map(e => e.type + ":" + (e.value !== undefined ? e.value : "")), panel: !!document.querySelector('#authScreen:not([hidden]) [data-panel="signup"]:not([hidden])'),
    auth: document.getElementById("authScreen").hidden ? "" : document.getElementById("authScreen").innerText }));
  check(su.ev.includes("lp_signup_click:30") && su.panel, `${tag}: Sign up in the top bar is counted (lp_signup_click 30) and opens sign-up`, su.ev);
  // The parents' wording (core/i18n.js site(): every exam on offer is a parents' exam), in Marathi.
  check(bannedIn(su.auth).length === 0 && /तुमच्या मुलासाठी सराव/.test(su.auth) && (vp.w < 1024 || /महाराष्ट्रातील शिष्यवृत्ती परीक्षांसाठी/.test(su.auth)),
    `${tag}: the sign-up screen speaks to parents about the scholarship exams, in Marathi, with no banned wording`, { banned: bannedIn(su.auth), text: su.auth.slice(0, 300) });
  check(errorsOf(log).length === 0, `${tag}: no page errors`, errorsOf(log).slice(0, 3));
  await ctx.close();
}

// A third scholarship pack in the registry: its card appears; not-yet-open and paused ones don't.
async function thirdCard(browser, dir) {
  const vp = { w: 1366, h: 768 };
  const base = { lang: "mr", parents: true, status: "beta", category: "scholarship", minorsExpected: true, script: "packs/msse-9/pack.js?v=0" };
  const extra = [
    Object.assign({}, base, { id: "msse-9", name: "Test Scholarship Examination (Class 9)", practice: "ready", featured: true,
      title: { mr: "चाचणी शिष्यवृत्ती परीक्षा (इयत्ता ९)", en: "Test Scholarship Examination (Class 9)" }, grade: { mr: "इयत्ता ९", en: "Class 9" }, tryFive: { n: 5, year: 2025 } }),
    Object.assign({}, base, { id: "msse-10", name: "Unopened Scholarship Examination", practice: "soon", title: { mr: "न उघडलेली परीक्षा", en: "Unopened Examination" } }),
    Object.assign({}, base, { id: "msse-11", name: "Paused Scholarship Examination", practice: "ready", paused: true, title: { mr: "थांबवलेली परीक्षा", en: "Paused Examination" } }),
  ];
  const { ctx, page, log } = await newPage(browser, vp, HOOK_GUEST, null, { registryExtra: extra, dir });
  await page.goto(BASE + "/", { waitUntil: "networkidle0", timeout: 90000 });
  if (!check(await waitHome(page), "third pack: the home shows", await shownScreens(page))) { await ctx.close(); return; }
  await page.waitForFunction(() => document.documentElement.lang === "mr", { timeout: 10000 }).catch(() => {});
  await L.sleep(200);
  const h = await homeFacts(page);
  checkHome(h, "third pack (mr)", "mr", { ids: ["msse-4", "msse-7", "msse-9"], fit: false });
  const c = h.cards.find(x => x.id === "msse-9") || {};
  check(c.name === "चाचणी शिष्यवृत्ती परीक्षा (इयत्ता ९)" && c.alt === "Test Scholarship Examination (Class 9)" && c.go === "२०२५ च्या पेपरमधील ५ प्रश्न सोडवा →",
    "third pack: its card, from the registry alone (names, and its own year)", c);
  check(!/न उघडलेली|थांबवलेली|Unopened|Paused Examination/.test(h.text), "third pack: a scholarship pack whose practice isn't open, or that is paused, gets no card", null);
  await page.screenshot({ path: path.join(L.SHOTS, `scholarship-home-third-${vp.w}x${vp.h}.png`) });
  check(errorsOf(log).length === 0, "third pack: no page errors", errorsOf(log).slice(0, 3));
  await ctx.close();
}

// Signed in (the mock's test account), with storage from before the pause.
async function resume(browser, vp, what, seed, want) {
  const tag = `signed in, ${what} ${vp.w}x${vp.h}`;
  const { ctx, page, log } = await newPage(browser, vp, (s) => {
    window.SATPREP_TEST_HOOK = { backend: "mock", autologin: "9", features: { examSwitcher: true } };
    try { if (!sessionStorage.getItem("so-seeded")) { sessionStorage.setItem("so-seeded", "1"); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } } catch (_) {}
  }, Object.fromEntries(Object.entries(seed).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)])));
  await page.goto(BASE + "/", { waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForFunction(() => ["examPicker", "examHome", "examPaused", "landing", "onboarding"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 }).catch(() => {});
  await L.sleep(800);
  const s = await page.evaluate((keys) => ({ screens: [...document.querySelectorAll("main .screen")].filter(x => !x.hidden).map(x => x.id), path: location.pathname,
    ws: document.body.dataset.workspace || "", stored: Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])) }), Object.keys(seed));
  if (want === "home") {
    check(JSON.stringify(s.screens) === JSON.stringify(["examPicker"]) && s.path === "/" && await waitHome(page), `${tag}: the scholarship home at / (no SAT dashboard, goal screen or paused message)`, s);
    const h = await homeFacts(page);
    checkHome(h, tag, "mr", { fit: false });
    check(h.title === "तुमचे मूल कोणत्या शिष्यवृत्ती परीक्षेची तयारी करत आहे?" && h.cards.every(c => c.go === "सराव सुरू करा →"), `${tag}: the signed-in home's headline and "Start practice" cards`, [h.title, h.cards.map(c => c.go)]);
  } else {
    check(JSON.stringify(s.screens) === JSON.stringify(["examHome"]) && s.ws === want, `${tag}: ${want} opens`, s);
    const f = await examFoot(page);
    check(f.line === "" && !DISCLAIMER.test(f.text) && f.links.includes("/privacy.html") && f.links.includes("/trademarks/") && f.feet.every(t => t === ""),
      `${tag}: the signed-in exam page has no disclaimer line; Privacy notice and Trademarks stay`, f);
  }
  const kept = Object.entries(seed).every(([k, v]) => {
    const want0 = typeof v === "string" ? v : JSON.stringify(v);
    if (k !== "xp.pf.enrol") return s.stored[k] === want0;
    // xp.pf.enrol may gain fields the app adds; the stored choice and list stay.
    try { const a = JSON.parse(s.stored[k]), b = JSON.parse(want0); return a.activeExam === b.activeExam && (b.exams || []).every(x => (a.exams || []).includes(x)); } catch (_) { return false; }
  });
  check(kept, `${tag}: everything stored before is kept`, s.stored);
  if (want === "home" && vp.w >= 1024) {
    // Settings: the switcher and My exams list only the scholarship exams.
    await page.evaluate(() => document.getElementById("settingsBtn").click());
    await L.sleep(400);
    const st = await page.evaluate(() => ({ opts: [...document.querySelectorAll("#examSwitch option")].map(o => o.value), mine: document.getElementById("myExams").innerText }));
    check(st.opts.length > 0 && st.opts.every(id => OFFERED.includes(id)), `${tag}: Settings' exam switcher offers only the scholarship exams`, st.opts);
    check(bannedIn(st.mine).length === 0, `${tag}: My exams lists no paused exam`, st.mine);
    if (what === "a stored SAT choice") await page.screenshot({ path: path.join(L.SHOTS, `scholarship-home-signedin-${vp.w}x${vp.h}.png`) });
  }
  check(errorsOf(log).length === 0, `${tag}: no page errors`, errorsOf(log).slice(0, 3));
  await ctx.close();
}

// Folded in from msse-polish-2 (tester L1 of 654bdb64): Settings' "Progress synced <date>" line
// follows a language switch made inside Settings, both ways. And the route server's request log
// uses forward slashes on every OS (its other fold-in).
async function syncLine(browser, requests) {
  const tag = "signed in, msse-7, Settings";
  const { ctx, page, log } = await newPage(browser, { w: 1280, h: 900 }, () => {
    window.SATPREP_TEST_HOOK = { backend: "mock", autologin: "9" };
    try { localStorage.setItem("examstdy.lang", "mr"); localStorage.setItem("xp.pf.enrol", JSON.stringify({ activeExam: "msse-7", exams: ["msse-7"] })); } catch (_) {}
  });
  await page.goto(BASE + "/msse-7/", { waitUntil: "networkidle0", timeout: 90000 });
  if (!check(await visibleId(page, "examHome"), `${tag}: the exam page opens`, await shownScreens(page))) { await ctx.close(); return; }
  const hit = requests.find(r => r.path === "/msse-7/");
  check(!!hit && hit.file === "msse-7/index.html", "route server: the request log's file has forward slashes (msse-7/index.html)", hit);
  // A sync has happened; then the clock moves 3 days on, so the line shows a date.
  await page.evaluate(() => document.getElementById("settingsBtn").click());
  await page.waitForFunction(() => document.getElementById("settingsDialog").open && /सिंक झाली|Progress synced/.test(document.getElementById("acctSync").textContent), { timeout: 20000 }).catch(() => {});
  await page.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 3 * 86400000; document.getElementById("settingsClose").click(); });
  await page.evaluate(() => document.getElementById("settingsBtn").click());
  await L.sleep(400);
  const read = () => page.evaluate(() => ({ sync: document.getElementById("acctSync").textContent, lang: document.documentElement.lang, open: document.getElementById("settingsDialog").open }));
  const mr = await read();
  check(/रोजी सिंक झाली\.$/.test(mr.sync) && !/[A-Za-z]/.test(mr.sync), `${tag}: Marathi, synced 3 days ago: the line has the Marathi date`, mr);
  await page.click('#settingsLang input[name="uiLang"][value="en"]');
  await L.sleep(400);
  const en = await read();
  check(en.open && en.lang === "en" && /^Progress synced /.test(en.sync) && !/[ऀ-ॿ]/.test(en.sync), `${tag}: English chosen inside Settings: "Progress synced …" at once`, en);
  await page.click('#settingsLang input[name="uiLang"][value="mr"]');
  await L.sleep(400);
  const mr2 = await read();
  check(mr2.open && /रोजी सिंक झाली\.$/.test(mr2.sync), `${tag}: Marathi again: the Marathi line again`, mr2);
  check(errorsOf(log).length === 0, `${tag}: no page errors`, errorsOf(log).slice(0, 3));
  await ctx.close();
}

async function guestWithSat(browser) {
  const vp = { w: 390, h: 664, phone: true };
  const tag = "visitor with old SAT progress on the device";
  const { ctx, page, log } = await newPage(browser, vp, () => {
    window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true }, track: { sink: (e) => { (window.__ev = window.__ev || []).push(e); } } };
    try { localStorage.setItem("sat-prep-scores", JSON.stringify({ "2026-10-01": { reading: [0.5], writing: [], math: [] } })); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); } catch (_) {}
  });
  await page.goto(BASE + "/", { waitUntil: "networkidle0", timeout: 90000 });
  check(await waitHome(page), `${tag}: the scholarship home`, await page.evaluate(() => ({ screens: [...document.querySelectorAll("main .screen")].filter(x => !x.hidden).map(x => x.id), auth: document.getElementById("authScreen").hidden ? null : [...document.querySelectorAll("#authScreen [data-panel]")].filter(p => !p.hidden).map(p => p.dataset.panel + ": " + p.innerText.slice(0, 160)) })));
  await L.sleep(500);
  const g = await page.evaluate(() => ({ guest: document.body.dataset.guest === "1", scores: localStorage.getItem("sat-prep-scores"), profile: localStorage.getItem("sat-prep-profile"),
    screens: [...document.querySelectorAll("main .screen")].filter(x => !x.hidden).map(x => x.id), text: document.body.innerText }));
  check(g.guest && JSON.stringify(g.screens) === '["examPicker"]' && bannedIn(g.text).length === 0, `${tag}: as a visitor, nothing of SAT on screen`, { guest: g.guest, screens: g.screens, banned: bannedIn(g.text) });
  check(g.scores === JSON.stringify({ "2026-10-01": { reading: [0.5], writing: [], math: [] } }) && g.profile === JSON.stringify({ onboarded: true }), `${tag}: the SAT progress stays on the device, untouched`, g);
  // Sign in is one tap away (the footer's button on a phone, tester L4), counted like the top bar's.
  await page.evaluate(() => { window.__ev = []; const b = [...document.querySelectorAll('#schHome [data-guest-act="signin"]')].find(x => x.getClientRects().length); b.click(); });
  check(await page.waitForFunction(() => !document.getElementById("authScreen").hidden && !document.querySelector('#authScreen [data-panel="signin"]').hidden, { timeout: 10000 }).then(() => true).catch(() => false),
    `${tag}: the footer's Sign in opens the sign-in screen`);
  const si = await signinFacts(page);
  check(si.ev.includes("lp_signup_click:31"), `${tag}: the footer's Sign in is counted (lp_signup_click 31, a bare count)`, si.ev);
  checkSignin(si, tag);
  check(errorsOf(log).length === 0, `${tag}: no page errors`, errorsOf(log).slice(0, 3));
  await ctx.close();
}

// The sign-in screen on show: its language, words and footer (M1: no notice line, the Trademarks link).
function signinFacts(page) {
  return page.evaluate(() => {
    const p = document.querySelector('#authScreen [data-panel="signin"]');
    const shown = (e) => !!e && e.getClientRects().length > 0 && !e.closest("[hidden]");
    return { lang: document.documentElement.lang, auth: !document.getElementById("authScreen").hidden, panel: shown(p),
      title: p.querySelector(".auth-title").textContent, sub: p.querySelector("[data-note]").textContent, text: document.getElementById("authScreen").innerText,
      newTo: p.querySelector(".auth-switch").textContent.replace(/\s+/g, " ").trim(),
      tm: [...document.querySelectorAll("#authScreen .auth-tm a")].filter(shown).map(a => a.getAttribute("href")),
      ev: (window.__ev || []).map(e => e.type + ":" + (e.value !== undefined ? e.value : "")) };
  });
}
function checkSignin(si, tag) {
  check(si.auth && si.panel && si.lang === "mr" && si.title === "साइन इन" && si.sub === "तुमच्या मुलाचा सराव पुढे सुरू ठेवण्यासाठी साइन इन करा.",
    `${tag}: the sign-in screen is in Marathi, with the parents' wording`, { lang: si.lang, title: si.title, sub: si.sub });
  // The line around the product name too (core/i18n.js doBrand; it stayed "New to ExamStdy?" before 2026-12-09).
  check(si.newTo === "ExamStdy वर नवीन आहात? खाते उघडा", `${tag}: "New to ExamStdy? Create an account" in Marathi`, si.newTo);
  check(!DISCLAIMER.test(si.text) && si.tm.includes("/trademarks/") && bannedIn(si.text).length === 0,
    `${tag}: the sign-in screen has no non-affiliation line (M1), keeps the Trademarks link, and no banned wording`, { disclaimer: (si.text.match(DISCLAIMER) || [])[0], tm: si.tm, banned: bannedIn(si.text) });
}

// Tester M2 (2026-12-09): a signed-out browser at the root, in a new tab (nothing in this tab's
// session yet), opens Marathi first. One that remembers an account whose progress can be set aside
// gets the scholarship home, with that progress put away under the account (never shown to the
// visitor) and Sign in on screen; one whose progress can't be set aside (no owner tag: from before
// accounts, or storage that doesn't parse) keeps the sign-in screen, now in Marathi, untouched.
async function signedOutRoot(browser, vp, what, seed, want) {
  const tag = `signed out, ${what} ${vp.w}x${vp.h}`;
  const enc = Object.fromEntries(Object.entries(seed).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));
  const { ctx, page, log } = await newPage(browser, vp, (s) => {
    window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true }, track: { sink: (e) => { (window.__ev = window.__ev || []).push(e); } } };
    try { if (!sessionStorage.getItem("so-seeded")) { sessionStorage.setItem("so-seeded", "1"); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } } catch (_) {}
  }, enc);
  await page.goto(BASE + "/", { waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForFunction(() => !document.getElementById("authScreen").hidden || (document.getElementById("schHome") && !document.getElementById("schHome").hidden), { timeout: 30000 }).catch(() => {});
  await L.sleep(600);
  const st = await page.evaluate((keys) => ({ stored: Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])), owner: localStorage.getItem("satprep:owner"),
    stash: Object.keys(localStorage).filter(k => k.startsWith("satprep:stash:")).map(k => [k, localStorage.getItem(k)]), guest: document.body.dataset.guest === "1" }), Object.keys(enc));
  if (want === "home") {
    check(await waitHome(page) && st.guest, `${tag}: the scholarship home at / (a visitor), not the sign-in screen`, { guest: st.guest, auth: await page.evaluate(() => !document.getElementById("authScreen").hidden) });
    const h = await homeFacts(page);
    checkHome(h, tag, "mr", { guest: true, phone: !!vp.phone });
    check(h.title === "तुमचे मूल शिष्यवृत्ती परीक्षेचे खरे प्रश्न सोडवू शकेल का?", `${tag}: the visitor's headline, in Marathi`, h.title);
    // Privacy: the former user's progress is set aside under their account, not readable here, and nothing is lost.
    const id = JSON.parse(enc["satprep:account"]).id;
    const stash = st.stash.find(([k]) => k === "satprep:stash:" + id);
    let kept = null;
    try { kept = JSON.parse(stash[1]).keys; } catch (_) { kept = null; }
    const progress = Object.keys(enc).filter(k => k !== "satprep:account" && k !== "satprep:owner");
    check(progress.every(k => st.stored[k] === null) && st.owner === "-" && st.stored["satprep:account"] === enc["satprep:account"],
      `${tag}: the device's progress is put away (none of it readable on the page), the account still remembered`, st);
    check(!!kept && progress.every(k => kept[k] === enc[k]), `${tag}: every progress key is kept, unchanged, under that account (for its next sign-in here)`, { kept, stash: st.stash.map(([k]) => k) });
    // Sign in, from the home page: counted, Marathi, no notice line.
    await page.evaluate(() => { window.__ev = []; const b = [...document.querySelectorAll('#examPicker [data-guest-act="signin"]')].find(x => x.getClientRects().length && getComputedStyle(x).display !== "none"); b.click(); });
    await page.waitForFunction(() => !document.getElementById("authScreen").hidden && !document.querySelector('#authScreen [data-panel="signin"]').hidden, { timeout: 10000 }).catch(() => {});
    const si = await signinFacts(page);
    check(si.ev.includes("lp_signup_click:31"), `${tag}: Sign in on the home page is counted (lp_signup_click 31)`, si.ev);
    checkSignin(si, tag);
  } else {
    const si = await signinFacts(page);
    check(si.auth && si.panel && !st.guest, `${tag}: the sign-in screen (nobody's progress is shown to a visitor)`, { auth: si.auth, panel: si.panel, guest: st.guest });
    checkSignin(si, tag);
    check(Object.keys(enc).every(k => st.stored[k] === enc[k]) && st.stash.length === 0, `${tag}: everything stored stays as it was`, st);
  }
  if (vp.phone && want === "home") await page.screenshot({ path: path.join(L.SHOTS, `scholarship-signedout-root-${vp.w}x${vp.h}.png`) });
  check(errorsOf(log).length === 0, `${tag}: no page errors`, errorsOf(log).slice(0, 3));
  await ctx.close();
}

async function pausedPaths(browser) {
  for (const [link, id] of [["/jee-main/", "jee-main"], ["/jee-adv/", "jee-adv"], ["/neet/", "neet"], ["/jee", "jee-main"], ["/upsc-pre/", "upsc-pre"]]) {
    const vp = { w: 390, h: 664, phone: true };
    const tag = `visitor ${link}`;
    const { ctx, page, log } = await newPage(browser, vp, HOOK_GUEST);
    await page.goto(BASE + link, { waitUntil: "networkidle0", timeout: 90000 });
    const ok = await visibleId(page, "examPaused");
    await page.waitForFunction(() => document.documentElement.lang === "mr", { timeout: 10000 }).catch(() => {});
    await L.sleep(200);
    const m = await page.evaluate(() => ({ exam: document.getElementById("examPaused").dataset.exam, title: document.getElementById("pausedTitle").textContent, go: document.getElementById("pausedGo").textContent,
      screens: [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id), path: location.pathname,
      titlePx: parseFloat(getComputedStyle(document.getElementById("pausedTitle")).fontSize), textPx: parseFloat(getComputedStyle(document.getElementById("pausedText")).fontSize) }));
    check(ok && m.exam === id && JSON.stringify(m.screens) === '["examPaused"]', `${tag}: the paused message for ${id}, alone`, m);
    check(m.title === "या परीक्षेचा सराव सध्या थांबवला आहे." && m.go === "मुख्य पानावर जा", `${tag}: in Marathi first`, m);
    check(m.titlePx >= 28 && m.titlePx <= 40 && m.textPx >= 18.5 && m.textPx <= 20, `${tag}: large type in Marathi too (heading ${m.titlePx}px, text ${m.textPx}px)`);
    if (link === "/neet/") await page.screenshot({ path: path.join(L.SHOTS, `scholarship-paused-neet-${vp.w}x${vp.h}.png`) });
    await page.click("#pausedGo");
    check(await waitHome(page) && await page.evaluate(() => location.pathname) === "/", `${tag}: its button opens the scholarship home at /`);
    check(errorsOf(log).length === 0, `${tag}: no page errors`, errorsOf(log).slice(0, 3));
    await ctx.close();
  }
  for (const p of ["/sat/", "/gre/"]) {
    const r = await fetch(BASE + p);
    check(r.status === 404, `${p}: no page (SAT and GRE have no address)`, r.status);
  }
}

(async () => {
  unit();
  if (process.argv.includes("unit")) process.exit(L.summary() ? 1 : 0);
  const RS = require("./route-server");
  const PUB = RS.build();
  const { server, requests } = await RS.start({ port: PORT, dir: PUB });
  const { browser } = await L.launch({ exam: null, autologin: false });
  const run = async (name, fn) => { try { await fn(); } catch (e) { check(false, `${name} crashed`, String(e && e.stack || e).slice(0, 500)); } };
  try {
    for (const vp of VIEWPORTS) await run(`visitor ${vp.w}`, () => visitor(browser, vp, PUB));
    await run("third pack", () => thirdCard(browser, PUB));
    // SAT progress in its stored shapes (script.js loadScores, loadProfile): an onboarded SAT
    // student (isSatUser) with scores, who the root used to send to the SAT dashboard.
    const sat = { "sat-prep-scores": { "2026-10-01": { reading: [0.5], writing: [0.4], math: [0.6] } }, "sat-prep-profile": { onboarded: true, grade: 9 }, "sat-prep-settings": { theme: "light" } };
    for (const vp of [{ w: 390, h: 664, phone: true }, { w: 1366, h: 768 }]) {
      await run("resume sat keys", () => resume(browser, vp, "old SAT progress keys", sat, "home"));
      await run("resume sat", () => resume(browser, vp, "a stored SAT choice", Object.assign({ "xp.pf.enrol": { activeExam: "sat", exams: ["sat"] } }, sat), "home"));
      await run("resume jee", () => resume(browser, vp, "a stored JEE Main choice", { "xp.pf.enrol": { activeExam: "jee-main", exams: ["jee-main", "neet"] } }, "home"));
      await run("resume upsc", () => resume(browser, vp, "a stored UPSC choice", { "xp.pf.enrol": { activeExam: "upsc-pre", exams: ["upsc-pre"] } }, "home"));
    }
    await run("resume msse-7", () => resume(browser, { w: 390, h: 664, phone: true }, "a stored msse-7", { "xp.pf.enrol": { activeExam: "msse-7", exams: ["msse-7", "sat"] } }, "msse-7"));
    await run("guest sat", () => guestWithSat(browser));
    // Tester M2: signed-out browsers at the root, Marathi first.
    const former = { "satprep:account": { id: "mock-m2-former", email: "former@example.com" }, "satprep:owner": "mock-m2-former" };
    const satKeys = { "sat-prep-scores": { "2026-10-01": { reading: [0.5], writing: [0.4], math: [0.6] } }, "sat-prep-profile": { onboarded: true, grade: 9 } };
    for (const vp of [{ w: 390, h: 664, phone: true }, { w: 360, h: 640, phone: true }, { w: 1366, h: 768 }]) {
      await run("m2 former jee", () => signedOutRoot(browser, vp, "a remembered account, a stored JEE Main choice and SAT progress", Object.assign({ "xp.pf.enrol": { activeExam: "jee-main", exams: ["jee-main", "neet"] } }, satKeys, former), "home"));
    }
    await run("m2 former upsc", () => signedOutRoot(browser, { w: 390, h: 664, phone: true }, "a remembered account with a stored UPSC choice only", Object.assign({ "xp.pf.enrol": { activeExam: "upsc-pre", exams: ["upsc-pre"] } }, former), "home"));
    await run("m2 corrupt", () => signedOutRoot(browser, { w: 390, h: 664, phone: true }, "corrupted storage (no account)", { "xp.pf.enrol": "{not json", "sat-prep-scores": "{oops", "examstdy.lang": "{bad" }, "signin"));
    await run("m2 before accounts", () => signedOutRoot(browser, { w: 360, h: 640, phone: true }, "a remembered account with progress from before accounts (no owner tag)", Object.assign({ "satprep:account": former["satprep:account"], "xp.pf.enrol": { activeExam: "sat", exams: ["sat"] } }, satKeys), "signin"));
    await run("sync line", () => syncLine(browser, requests));
    await run("paused paths", () => pausedPaths(browser));
  } finally { await browser.close(); server.close(); }
  process.exit(L.summary() ? 1 : 0);
})();
