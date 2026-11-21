#!/usr/bin/env node
/*
 * Platform P2-P4 (ops/backlog.md E1.9 and "Platform completion"): the
 * first-visit flow, family accounts and the parent dashboard.
 *
 *   node tests/onboarding-test.js [scenario ...]
 *
 * Scenarios (all by default):
 *   unit      exam search (aliases, Hindi and Marathi names, typos, hidden packs
 *             never found), family-core rules (child code, PIN, lockout), My
 *             exams in xp.pf.enrol, the consent notice version, the mock's
 *             family API (parents, children, code + PIN, lockout, removal)
 *   guest     the exam search as the first page, request an exam, 10 guest
 *             questions per device (cap kept across sets), nothing written to
 *             progress keys, SAT and coming-soon exams offer sign-up
 *   adult     18 or over: own sign-up after the birth year; the guest's answers
 *             and exam move into the account's xp keys; My exams, add an exam,
 *             switch, progress kept per pack
 *   parent    under 18: a parent signs up and consents, adds children (code
 *             shown, confirmation email), rename, reports, exams, PIN reset,
 *             read-only child view, remove with the on-page confirmation
 *   child     child code + PIN sign-in, lockout after repeated failures, PIN
 *             reset unlocks, guest answers carried into the child, the child's
 *             exams open, no email anywhere
 *   flagoff   FEATURES.firstVisit off: a visitor gets the sign-in screen as before
 *   demo      a demo deployment (DEMO_MODE, a non-local host): the whole flow on
 *             the mock; a browser already on the old demo guest account keeps it
 *   layout    360 and 390 px: the search page, the sign-up panels, the parent page
 *
 * Serves a Render-faithful build of this tree (tests/route-server.js) on
 * ONBOARD_PORT (default 5641) unless BASE_URL is set; never port 5500.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
// Parent and child accounts are what this suite tests: minor accounts on in the build (tests/lib.js, route-server.js) unless SATPREP_MINOR_ACCOUNTS says otherwise.
if (!process.env.SATPREP_MINOR_ACCOUNTS) process.env.SATPREP_MINOR_ACCOUNTS = "on";

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.ONBOARD_PORT || 5641);
const DEMO_PORT = PORT + 1;
let BASE = process.env.BASE_URL || `http://127.0.0.1:${PORT}/`;
const HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } };
const WANT = process.argv.slice(2);
const want = (s) => !WANT.length || WANT.includes(s);
const year = new Date().getFullYear();

// ── Browser helpers ──
async function open(hook = HOOK, viewport) {
  const { browser } = await L.launch({ autologin: false, exam: null, viewport });
  const page = await browser.newPage();
  const log = L.instrument(page);
  if (hook) await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, hook);
  return { browser, page, log };
}
const panelOf = (page) => page.evaluate(() => {
  if (document.getElementById("authScreen").hidden) return !document.getElementById("parentMain").hidden ? "parent" : "app";
  const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden);
  return p ? p.dataset.panel : null;
});
const waitPanel = (page, name, timeout = 15000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "parent") return auth.hidden && !document.getElementById("parentMain").hidden && !!window.PARENT_HOME && !!document.querySelector("#parentHome .parent-intro");
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && typeof showScreen === "function";
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, { timeout }, name).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => {
      if (el.type === "checkbox") el.checked = val === "true";
      else el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(v));
  }
};
const submit = (page, panel) => page.click(`[data-panel="${panel}"] button[type=submit]`);
const panelError = (page, panel) => page.$eval(`[data-panel="${panel}"] [data-error]`, el => (el.hidden ? "" : el.textContent));
async function mailLink(page, to, subjectRe) {
  for (let i = 0; i < 30; i++) {
    const mails = await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
    const m = mails.find(x => x.to === to && new RegExp(subjectRe).test(x.subject));
    if (m) return m;
    await sleep(150);
  }
  return null;
}
// Progress keys (the "Report a problem" queue, xp.pf.reports, is device only and not progress).
const managedKeys = (page) => page.evaluate(() => Object.keys(localStorage).filter(k => (k.startsWith("sat-prep-") || k.startsWith("xp.")) && k !== "xp.pf.reports").sort());
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));

// Answers the question on show (the keyed answer when right), submits it and
// goes on, each step waiting on the runner's state (no fixed waits: the tester
// saw fixed 60-80 ms waits flake under load). Resolves to true at the last question.
async function answerPf(page, right) {
  await page.waitForFunction(() => window.RUNNER && RUNNER.state() && !document.getElementById("pfQuiz").hidden && !RUNNER.state().states[RUNNER.state().index].answer, { timeout: 20000 });
  const at = await page.evaluate(() => RUNNER.state().index);
  await page.evaluate((right) => {
    const st = RUNNER.state(); const q = st.questions[st.index]; const t = QTYPES.of(q);
    const box = document.getElementById("pfOptions");
    if (t.typed) {
      const inp = box.querySelector("#sprInput");
      inp.value = right && q.answers ? String(q.answers[0]) : "999999";
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      const opts = [...box.querySelectorAll(".option")];
      const key = Array.isArray(q.correct) ? q.correct[0] : q.correct;
      const pick = right && Number.isInteger(key) ? key : (Number.isInteger(key) ? (key + 1) % opts.length : 0);
      (opts[pick] || opts[0]).click();
    }
  }, right);
  await page.waitForFunction(() => !document.getElementById("pfSubmit").disabled, { timeout: 10000 });
  await page.evaluate(() => document.getElementById("pfSubmit").click());
  await page.waitForFunction(() => { const s = RUNNER.state(); return !!s && !!s.states[s.index].answer && !document.getElementById("pfNext").hidden; }, { timeout: 10000 });
  const end = await page.evaluate(() => RUNNER.state().index + 1 >= RUNNER.state().questions.length);
  await page.click("#pfNext");
  await page.waitForFunction((i) => !document.getElementById("pfResults").hidden || (RUNNER.state() && RUNNER.state().index !== i), { timeout: 20000 }, at);
  return end;
}
// Answers n questions of the platform set on show (right when i is even); stops at the results screen.
async function playPf(page, n) {
  for (let i = 0; i < n; i++) if (await answerPf(page, i % 2 === 0)) break;
}
async function guestOpen(page, exam) {
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.waitScreen(page, "examPicker");
  if (exam) {
    await page.click(`.exam-option[data-exam="${exam}"]`);
    await L.waitScreen(page, "examHome");
    if (exam !== "sat") await page.waitForSelector("#pfGuest", { timeout: 20000 });
  }
}
async function startSignUp(page, birthYear, country) {
  await page.click('#examPicker [data-guest-act="signup"], #examHome:not([hidden]) [data-guest-act="signup"]');
  await waitPanel(page, "age");
  await fill(page, "age", { birthYear, country });
  await submit(page, "age");
}
async function confirmEmail(page, email) {
  const m = await mailLink(page, email, "Confirm your ExamStdy email");
  if (!m) return false;
  await page.goto(m.links[0].url, { waitUntil: "networkidle0" });
  return true;
}
async function parentSignUp(page, email, opts = {}) {
  await startSignUp(page, year - 15, "IN");
  await waitPanel(page, "parent-needed");
  await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
  await waitPanel(page, "parent-signup");
  await fill(page, "parent-signup", { email, password: "parent-pass-1", birthYear: year - 40, country: "IN", agree: "true" });
  await submit(page, "parent-signup");
  if (!(await waitPanel(page, "check-email"))) return false;
  if (!(await confirmEmail(page, email))) return false;
  return waitPanel(page, "parent", 20000);
}
// The family picker: a child is a name and a 4-digit PIN; the first add also sets the parent PIN (ppin).
const PARENT_PIN = "3691";
async function addChild(page, { name, exams = [], pin, pin2, report = "weekly", agree = true, ppin = PARENT_PIN, ppin2, age = true }) {
  if (!(await page.$("#phAdd"))) await page.click('[data-ph="add-open"]');
  await page.waitForSelector("#phAdd");
  await page.evaluate((v) => {
    const f = document.getElementById("phAdd");
    f.elements.name.value = v.name;
    if (f.elements.ppin) { f.elements.ppin.value = v.ppin; f.elements.ppin2.value = v.ppin2 === undefined ? v.ppin : v.ppin2; }
    for (const c of f.querySelectorAll("input[name=exam]")) c.checked = v.exams.includes(c.value);
    f.elements.pin.value = v.pin; f.elements.pin2.value = v.pin2 === undefined ? v.pin : v.pin2;
    f.elements.report.value = v.report; f.elements.agree.checked = v.agree;
    if (f.elements.age1317) f.elements.age1317.checked = v.age;
  }, { name, exams, pin, pin2, report, agree, ppin, ppin2, age });
  await page.click('#phAdd button[type=submit]');
  await sleep(400);
}
const kidsOf = (page) => page.evaluate(() => SATPREP_ACCOUNT.backend.listChildren());
async function signOutParent(page) {
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {}), page.click("#parentSignOut")]);
  await settle(page);
}
// After a reload the page may navigate once more (an auth link, a restart for
// the account): wait until a document has settled, retrying across navigations.
async function settle(page) {
  for (let i = 0; i < 20; i++) {
    try { await page.waitForFunction(() => document.readyState === "complete" && !!window.SATPREP_ACCOUNT, { timeout: 3000 }); await sleep(300); return; } catch (_) { await sleep(300); }
  }
}
// "Who's practising?": opens the picker (from the parent page when it shows), picks a profile and enters its PIN.
async function pick(page, who, pin) {
  if ((await panelOf(page)) === "parent") {
    await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {}), page.click("#parentPicker")]);
    await settle(page);
  }
  await waitPanel(page, "picker", 20000);
  const sel = who === "parent" ? '[data-panel="picker"] [data-pick="parent"]' : `[data-panel="picker"] [data-pick="${who}"]`;
  await page.click(sel);
  await page.$eval('[data-picker-pin] [name=pin]', (el, v) => { el.value = v; }, pin);
  await page.click('[data-picker-pin] button[type=submit]');
  await sleep(500);
}

const scenarios = {};

// ── unit ──
scenarios.unit = async () => {
  require(path.join(ROOT, "packs", "registry.js"));
  const S = require(path.join(ROOT, "core", "exam-search.js"));
  const R = require(path.join(ROOT, "core", "exam-router.js"));
  const cat = R.catalog();
  const top = (q) => (S.search(q, cat)[0] || {}).id || null;
  const ids = (q) => S.search(q, cat).map(r => r.id);
  for (const [q, id] of [["IIT", "jee-main"], ["iit jee", "jee-main"], ["JEE", "jee-main"], ["jee advanced", "jee-adv"], ["medical", "neet"], ["MBBS", "neet"], ["IAS", "upsc-pre"],
    ["civil services", "upsc-pre"], ["Rajyaseva", "mpsc-pre"], ["rajya seva", "mpsc-pre"], ["MPSC", "mpsc-pre"], ["psat", "sat"], ["GRE", "gre"], ["engineering", "jee-main"]]) {
    check(top(q) === id, `search: "${q}" finds ${id} first`, ids(q));
  }
  for (const [q, id] of [["नीट", "neet"], ["जेईई", "jee-main"], ["आईएएस", "upsc-pre"], ["यूपीएससी", "upsc-pre"], ["राज्यसेवा", "mpsc-pre"], ["वैद्यकीय", "neet"], ["नागरी सेवा", "upsc-pre"], ["महाराष्ट्र लोकसेवा आयोग", "mpsc-pre"], ["आयआयटी", "jee-main"]]) {
    check(top(q) === id, `search (Hindi/Marathi): "${q}" finds ${id} first`, ids(q));
  }
  for (const [q, id] of [["neeet", "neet"], ["nete", "neet"], ["upcs", "upsc-pre"], ["mpcs", "mpsc-pre"], ["rajyseva", "mpsc-pre"], ["jee mian", "jee-main"], ["civil servces", "upsc-pre"], ["  Neet  2027 ", "neet"]]) {
    check(top(q) === id, `search (typos, extra words): "${q}" finds ${id}`, ids(q));
  }
  check(ids("mpsc").join() === "mpsc-pre" && !ids("psat").includes("upsc-pre") && ids("clat").length === 0 && ids("cat").length === 0 && ids("").length === 0 && ids("j").length === 0,
    "search: no false friends for short words (mpsc isn't UPSC, psat isn't CSAT, clat and cat find nothing; empty and one letter find nothing)", { mpsc: ids("mpsc"), psat: ids("psat"), clat: ids("clat") });
  check(ids("iit").join() === "jee-main,jee-adv", "search: IIT finds JEE Main, then JEE Advanced", ids("iit"));
  check(top("iit jee advnced") === "jee-adv" && top("jee advnced") === "jee-adv", "search (tester note 2): a close typo of the longer name ranks first (iit jee advnced: JEE Advanced)", ids("iit jee advnced"));
  check(S.requestProblem("Bank PO") === null && S.requestProblem("CLAT 2027") === null && !!S.requestProblem("me@x.com") && !!S.requestProblem("www.x.in") && !!S.requestProblem("9876543210") && !!S.requestProblem("  "),
    "request an exam (P2 F5): just a name; emails, web addresses and long numbers are refused (as request_exam() does)");
  // Hidden packs are never in the catalogue, so never found.
  const hidden = cat.concat([{ id: "secret", name: "Secret Exam", description: "", status: "hidden" }]);
  globalThis.EXAM_CATALOG.push({ id: "secret-pack", name: "Secret Exam", description: "x", status: "hidden", practice: "soon", script: "x" });
  check(!R.catalog().some(e => e.id === "secret-pack") && S.search("secret exam", R.catalog()).length === 0, "search: a hidden pack is never offered or found");
  globalThis.EXAM_CATALOG.pop();
  void hidden;
  // Requests: device only, name only, no duplicates.
  const st = new Map(); const storage = { getItem: (k) => (st.has(k) ? st.get(k) : null), setItem: (k, v) => st.set(k, String(v)) };
  check(S.saveRequest("  CAT  exam ", storage).name === "CAT exam" && S.saveRequest("cat EXAM", storage) && S.requests(storage).length === 1 && S.saveRequest("   ", storage) === null && S.saveRequest("x".repeat(200), storage).name.length === 80,
    "request an exam: the name only, trimmed, once per name, at most 80 characters", S.requests(storage));
  check(S.REQUESTS_KEY === "satprep:exam-requests" && !require(path.join(ROOT, "core", "storage-keys.js")).isManaged(S.REQUESTS_KEY), "request an exam: kept outside the progress keys (never synced)");

  // family-core.js
  globalThis.CONSENT = require(path.join(ROOT, "consent.js"));
  const F = require(path.join(ROOT, "supabase", "functions", "_shared", "family-core.js"));
  check(F.CODE_ALPHABET.length === 31 && !/[ILO01]/.test(F.CODE_ALPHABET), "child code: 31 characters with no look-alikes (no I, L, O, 0, 1)");
  const codes = new Set();
  const crypto = require("crypto");
  for (let i = 0; i < 2000; i++) codes.add(F.generateCode((n) => crypto.randomBytes(n)));
  check([...codes].every(c => /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/.test(c)) && codes.size === 2000, "child code: 8 characters from the alphabet, no repeats in 2000");
  const counts = {}; for (const c of codes) for (const ch of c) counts[ch] = (counts[ch] || 0) + 1;
  check(Object.keys(counts).length === 31 && Math.min(...Object.values(counts)) > 350, "child code: every character is used (no bias against the end of the alphabet)", counts);
  check(F.normalizeCode(" abcd-efgh ") === "ABCDEFGH" && F.normalizeCode("abcd efgh") === "ABCDEFGH" && F.normalizeCode("ABCD-EFG1") === null && F.normalizeCode("ABC") === null && F.formatCode("abcdefgh") === "ABCD-EFGH",
    "child code: typed in any case, with spaces or a hyphen; look-alike characters are refused");
  const pins = { "2580": null, "135790": "digits", "1234": "run", "4321": "run", "0000": "repeat", "123": "digits", "1234567": "digits", "12a4": "digits", "": "digits", "0123456": "digits", "7890": null, "56789": "digits", "3691": null };
  check(Object.entries(pins).every(([p, w]) => (w === null) === (F.pinProblem(p) === null)), "PIN (family picker): exactly 4 digits, not one digit repeated, not a run", Object.fromEntries(Object.keys(pins).map(p => [p, F.pinProblem(p)])));
  check(F.nameProblem("Asha") === null && F.nameProblem("Ravi K.") === null && !!F.nameProblem("") && !!F.nameProblem("kid@example.com") && !!F.nameProblem("9876543210") && !!F.nameProblem("x".repeat(31)) && !!F.nameProblem("www.x.com"),
    "child name: a name or nickname; no email, phone number or web address");
  check([1, 2, 3, 4].every(n => F.lockMinutes(n) === 0) && F.lockMinutes(5) === 15 && F.lockMinutes(6) === 0 && F.lockMinutes(10) === 30 && F.lockMinutes(15) === 60 && F.lockMinutes(100) === 1440,
    "lockout: every 5 failures in a row lock, 15 min, then twice as long, at most a day");
  check(F.isChildBirthYear(year - 12, "IN") && F.isChildBirthYear(year - 18, "IN") && !F.isChildBirthYear(year - 19, "IN") && F.isChildBirthYear(year - 12, "US") && !F.isChildBirthYear(year - 14, "US"),
    "child profiles: under the country's consent age (India 18: a birth year 18 years ago may still be 17; US 13)");
  // The SQL's rules are family-core's.
  const sql = fs.readFileSync(path.join(ROOT, "supabase", "migrations", "20261116000001_family.sql"), "utf8");
  check(sql.includes("'^[" + F.CODE_ALPHABET + "]{8}$'") && sql.includes("alphabet text := '" + F.CODE_ALPHABET + "'"), "SQL: child_code_ok() and new_child_code() use family-core's alphabet");
  check(/v_fails % 5 = 0/.test(sql) && /least\(15 \* power\(2, v_fails \/ 5 - 1\), 1440\)/.test(sql) && F.MAX_FAILS === 5 && F.LOCK_BASE_MINUTES === 15 && F.LOCK_MAX_MINUTES === 1440, "SQL: the same lockout as family-core.js");
  check(/gen_salt\('bf', 10\)/.test(sql) && !/pin_hash[^;]*to authenticated/.test(sql.replace(/grant select \(id, parent_id, user_id, display_name, birth_year, code, failed_attempts, locked_until, report_frequency, exams,\s+consent_method, consent_notice_version, created_at, updated_at\)/, "")),
    "SQL: PINs hashed with bcrypt (pgcrypto); the hash column isn't granted to anyone");
  check(/PENDING LEGAL/.test(sql) && /email_plus/.test(sql), "SQL: verifiable parental consent marked pending legal; email_plus for now");

  // P2 F6: the Supabase export lists a parent's child profiles, each with its progress, in the mock's shape.
  {
    const rows = {
      profiles: [{ id: "p1", birth_year: 1985, country: "IN", role: "parent", consent_status: "not_required" }],
      child_profiles: [{ id: "c1", user_id: "u1", parent_id: "p1", display_name: "Asha", birth_year: year - 12, code: "ABCDEFGH", exams: ["neet"], report_frequency: "weekly", failed_attempts: 0, locked_until: null, consent_method: "email_plus", consent_notice_version: "2026-11-b", created_at: "2026-11-16T00:00:00Z" }],
      progress: [{ user_id: "p1", key: "xp.pf.locale", value: "en", updated_at: "t" }, { user_id: "u1", key: "xp.neet.scores", value: { a: 1 }, updated_at: "t" }, { user_id: "u2", key: "sat-prep-stats", value: {}, updated_at: "t" }],
    };
    const q = (table) => {
      let list = (rows[table] || []).slice();
      const b = {
        select: () => b, order: () => b, limit: () => b,
        eq: (c, v) => { list = list.filter(r => r[c] === v); return b; }, in: (c, vs) => { list = list.filter(r => vs.includes(r[c])); return b; },
        maybeSingle: () => Promise.resolve({ data: list[0] || null, error: null }), single: () => Promise.resolve({ data: list[0] || null, error: null }),
        then: (res, rej) => Promise.resolve({ data: list, error: null }).then(res, rej),
      };
      return b;
    };
    const user = { id: "p1", email: "parent@example.com", user_metadata: {}, app_metadata: { provider: "email" }, identities: [] };
    const fakeSb = { auth: { getSession: async () => ({ data: { session: { user } } }), getUser: async () => ({ data: { user } }), onAuthStateChange() {} }, from: q, rpc: async () => ({ data: null, error: null }) };
    const store = new Map();
    Object.assign(globalThis, { location: { protocol: "https:", hostname: "examstdy.test", search: "", hash: "", origin: "https://examstdy.test", pathname: "/" },
      localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
      SATPREP_CONFIG: { SUPABASE_URL: "https://x.supabase.co", SUPABASE_ANON_KEY: "anon" }, supabase: { createClient: () => fakeSb } });
    globalThis.FAMILY_CORE = F;
    delete require.cache[require.resolve(path.join(ROOT, "backend.js"))];
    require(path.join(ROOT, "backend.js"));
    const be = globalThis.SATPREP_BACKEND.create();
    await be.init();
    const ex = await be.exportMyData();
    const kid = ex.children && ex.children[0];
    check(be.kind === "supabase" && ex.role === "parent" && ex.children.length === 1 && kid.profile.name === "Asha" && kid.profile.code === "ABCD-EFGH" && !("failedAttempts" in kid.profile) && !("pin_hash" in kid.profile) &&
      kid.progress.length === 1 && kid.progress[0].key === "xp.neet.scores" && ex.server_progress.length === 1 && ex.server_progress[0].key === "xp.pf.locale",
      "P2 F6: the Supabase export lists the parent's child profiles with each child's progress grouped (own progress apart, no other account's rows, no PIN)", ex.children);
    const mockKeys = ["id", "userId", "name", "birthYear", "code", "exams", "report", "consentMethod", "noticeVersion", "createdAt"];
    check(JSON.stringify(Object.keys(kid.profile).sort()) === JSON.stringify(mockKeys.slice().sort()) && JSON.stringify(Object.keys(kid).sort()) === "[\"profile\",\"progress\"]",
      "P2 F6: ... in the same shape as the mock's export (children: [{ profile, progress }])", Object.keys(kid.profile));
    for (const k of ["location", "localStorage", "SATPREP_CONFIG", "supabase", "SATPREP_BACKEND"]) delete globalThis[k];
  }

  // My exams (storage-keys.js).
  const K = require(path.join(ROOT, "core", "storage-keys.js"));
  const m = new Map(); const ms = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
  K.writeActiveExam(ms, "neet");
  K.addMyExam(ms, "neet"); K.addMyExam(ms, "jee-main"); K.addMyExam(ms, "neet");
  const e1 = JSON.parse(m.get("xp.pf.enrol"));
  K.removeMyExam(ms, "neet");
  check(e1.activeExam === "neet" && e1.exams.join() === "neet,jee-main" && K.readMyExams(ms).join() === "jee-main" && K.readActiveExam(ms) === "neet",
    "My exams: the exams field of xp.pf.enrol (synced, lww); adding twice keeps one; removing keeps the active exam", e1);
  m.set("xp.pf.enrol", JSON.stringify({ exams: ["ok", "BAD", "pf", 7, "x".repeat(30)] }));
  check(K.readMyExams(ms).join() === "ok", "My exams: malformed entries are ignored");

  // Consent notice version and the family templates.
  const C = require(path.join(ROOT, "consent.js"));
  const T = await import(L.fileUrl(path.join(ROOT, "supabase", "functions", "_shared", "templates.js")));
  check(C.CONSENT_NOTICE_VERSION === "2026-12-a" && T.CONSENT_NOTICE_VERSION === C.CONSENT_NOTICE_VERSION, "consent notice version 2026-12-a (parent accounts: the family picker) in consent.js and templates.js");
  const fn = T.familyConsentNotice({ countryName: "India", consentAge: 18, privacyUrl: "https://x/privacy.html" }).map(x => x.title + ": " + x.text).join(" ");
  const cn = T.consentNotice({ studentEmail: "k@x", consentAge: 16, countryName: "France", method: "email_plus", privacyUrl: "p" }).map(x => x.text).join(" ");
  check(/report a problem with a question/.test(fn) && /problem reports they send/.test(cn) && /log IP addresses/.test(fn) && /Supabase/.test(fn) && /Desmos/.test(fn),
    "P2 F7: both consent notices name problem reports; the family notice names the providers and their logs");
  check(/never ask for your child's email/.test(fn) && /hashed/.test(fn) && /marketing/.test(fn) && /remove a child/.test(fn) && /13 to 17 in India/.test(fn) && /Who's practising/.test(fn),
    "family consent notice (2026-12-a): no child email, hashed PIN, no marketing, parent controls, 13 to 17 in India, the parent's device", fn.slice(0, 160));
  const ca = T.childAddedEmail({ childName: "Asha", code: "ABCD-EFGH", addedAt: new Date().toISOString(), appUrl: "https://x/", privacyUrl: "https://x/privacy.html" });
  check(/You added Asha/.test(ca.subject) && /ABCD-EFGH/.test(ca.text) && /remove Asha/.test(ca.text), "child-added email (a profile made before): the code and how to remove the child");
  const cp = T.childAddedEmail({ childName: "Asha", code: null, addedAt: new Date().toISOString(), appUrl: "https://x/", privacyUrl: "https://x/privacy.html" });
  check(/Who's practising/.test(cp.text) && /parent PIN/.test(cp.text) && !/child code/.test(cp.text) && /remove Asha/.test(cp.text), "child-added email (family picker): how Asha practises on the parent's device, no code");
  const RC = await import(L.fileUrl(path.join(ROOT, "supabase", "functions", "_shared", "report-core.js")));
  const day = "2026-11-15";
  const w = RC.buildWeekSummary({ days: { "2026-11-15": { q: 10, c: 7, secs: 600 }, "2026-11-10": { q: 5, c: 5, secs: 120 }, "2026-11-01": { q: 99, c: 0, secs: 0 } } }, day);
  check(w.answered === 15 && w.correct === 12 && w.minutes === 12 && w.from === "2026-11-09" && w.perDay.length === 7 && w.shouldSend, "weekly report: the 7 days ending on the day", w);
  const wm = T.childReportEmail(w, { childName: "Asha", appUrl: "https://x/", privacyUrl: "p", weekly: true });
  const dm = T.childReportEmail(RC.buildSummary({ days: { [day]: { q: 3, c: 2, secs: 60 } } }, day), { childName: "Asha", appUrl: "https://x/", privacyUrl: "p" });
  check(/weekly report for Asha/.test(wm.subject) && /Questions answered \(all exams\): 15/.test(wm.text) && /Time studied \(all exams\)/.test(wm.text) && /parent page/.test(dm.text) && !/Stop these emails/.test(dm.text), "child reports: weekly and daily, managed on the parent page (the parent-report templates)");
};

// ── guest ──
scenarios.guest = async () => {
  const { browser, page, log } = await open();
  await guestOpen(page);
  const head = await page.evaluate(() => ({
    guest: document.body.dataset.guest, settings: !!document.querySelector("#examPicker [data-open-settings]") && getComputedStyle(document.querySelector("#examPicker [data-open-settings]")).display,
    signup: !document.querySelector("#examPicker .guest-head").hidden, title: document.getElementById("pickerTitle").textContent,
    focus: document.activeElement && document.activeElement.id, cards: [...document.querySelectorAll(".exam-option")].map(b => b.dataset.exam),
    listTitle: document.getElementById("examListTitle").textContent, sub: document.getElementById("pickerSub").textContent,
    h1: [...document.querySelectorAll("#examPicker h1")].map(h => h.id + ":" + h.textContent), headSub: document.getElementById("homeHeadlineSub").textContent,
    titleTag: document.getElementById("pickerTitle").tagName,
  }));
  check(head.guest === "1" && head.settings === "none" && head.signup && head.title === "Which exam are you preparing for?" && head.titleTag === "H2" && head.focus === "pickerTitle", "guest: the home page with the exam search is the first page; Sign in / Sign up instead of Settings; the search's prompt (h2) has focus", head);
  check(JSON.stringify(head.h1) === JSON.stringify(["homeHeadline:Champion your exam."]) && head.headSub === "Tough, exam-pattern practice that sharpens you every day. Built for India's biggest exams.",
    "guest: the page's one h1 is \"Champion your exam.\" with its sub-line", head);
  check(head.cards.length === 7 && head.listTitle === "Choose the exam you'll conquer" && /sign up free/.test(head.sub) && !/try up to/.test(head.sub), "guest: every offered exam as a card under the box", head);
  check((await managedKeys(page)).length === 0, "guest: nothing in the progress keys on arrival");
  await page.type("#examSearch", "IIT");
  const s1 = await page.evaluate(() => ({ cards: [...document.querySelectorAll(".exam-option")].map(b => b.dataset.exam), status: document.getElementById("examSearchStatus").textContent }));
  check(s1.cards.join() === "jee-main,jee-adv" && /2 exams match/.test(s1.status), "guest search: IIT shows JEE Main, then JEE Advanced", s1);
  await page.$eval("#examSearch", el => { el.value = "नीट"; el.dispatchEvent(new Event("input", { bubbles: true })); });
  check((await page.$$eval(".exam-option", b => b.map(x => x.dataset.exam))).join() === "neet", "guest search: नीट shows NEET");
  // No match (the exam builder, 20261118000004): "We don't have it yet" with "Request <exam>"; no second text box.
  await page.$eval("#examSearch", el => { el.value = "mail me at kid@example.com"; el.dispatchEvent(new Event("input", { bubbles: true })); });
  const bad = await page.evaluate(() => ({ err: (document.querySelector("#examBuild .xb-error") || {}).textContent || "", go: !!document.getElementById("examBuildGo") }));
  check(/no email/.test(bad.err) && !bad.go && (await page.evaluate(() => localStorage.getItem("satprep:exam-requests"))) === null,
    "request (P2 F5): something that looks like an email can't be requested (no button) and isn't kept", bad);
  await page.$eval("#examSearch", el => { el.value = "Bank PO"; el.dispatchEvent(new Event("input", { bubbles: true })); });
  const none = await page.evaluate(() => ({ n: document.querySelectorAll(".exam-option").length, title: document.getElementById("examListTitle").textContent,
    card: (document.querySelector("#examBuild [data-build-card]") || {}).textContent || "", go: (document.getElementById("examBuildGo") || {}).textContent,
    box: document.querySelectorAll("#examPicker input:not(#examSearch):not([type=checkbox])").length, tick: !!document.getElementById("examBuildNotify") }));
  check(none.n === 7 && none.title === "All exams" && /We don't have “Bank PO” yet/.test(none.card) && none.go === "Request Bank PO" && none.box === 0 && !none.tick,
    "guest search: an exam that isn't here says so, with \"Request Bank PO\" (no second text box, no email option signed out) and all exams below", none);
  await page.click("#examBuildGo");
  await sleep(300);
  const req = await page.evaluate(async () => ({ local: JSON.parse(localStorage.getItem("satprep:exam-requests") || "[]"), mock: await SATPREP_ACCOUNT.backend.mockExamRequests(), done: (document.getElementById("examBuildDone") || {}).textContent || "" }));
  check(req.local.length === 1 && req.local[0].name === "Bank PO" && Object.keys(req.local[0]).sort().join() === "at,name" && req.mock["bank po"] === 1 && /Request received/.test(req.done) && /Sign in to get an email when it's ready/.test(req.done),
    "request: kept on this device (name and time only) and counted by name in the demo's mock, nothing about the visitor; signed out: \"Sign in to get an email\"", req);
  // Enter opens the best match.
  await page.$eval("#examSearch", el => { el.value = "medical"; el.dispatchEvent(new Event("input", { bubbles: true })); el.focus(); });
  await page.keyboard.press("Enter");
  await L.waitScreen(page, "examHome");
  await page.waitForSelector("#pfGuest", { timeout: 20000 });
  const g1 = await page.evaluate(() => ({ title: document.getElementById("ehTitle").textContent, card: document.getElementById("pfGuest").textContent, pattern: !document.getElementById("ehPattern").hidden, guestExam: localStorage.getItem("satprep:guest-exam"), enrol: localStorage.getItem("xp.pf.enrol") }));
  check(/NEET/.test(g1.title) && /Answer up to 10 questions/.test(g1.card) && /Sign up to save your progress/.test(g1.card) && g1.pattern && g1.guestExam === "neet" && g1.enrol === null,
    "guest: Enter opens NEET with 10 free questions, the sign-up prompt and the pattern; the choice is remembered outside the progress keys", g1);
  // 4 answers, then leave: 6 left.
  await page.click("[data-pf-guest-try]");
  await L.waitScreen(page, "pfQuiz");
  check((await page.evaluate(() => RUNNER.state().questions.length)) === 10 && (await page.evaluate(() => RUNNER.state().spec.guest === true && RUNNER.state().spec.cap === 10)), "guest set: 10 questions, guest, cap 10");
  for (let i = 0; i < 4; i++) await answerPf(page, false);
  page._dialogAction = "accept";
  await page.click("#pfBack");
  await L.waitScreen(page, "examHome");
  await page.waitForSelector("#pfGuest");
  const left = await page.evaluate(() => ({ left: RUNNER.guestLeft(), text: document.getElementById("pfGuest").textContent, n: RUNNER.guestAnswers().length }));
  check(left.left === 6 && left.n === 4 && /Try 6 free questions/.test(left.text) && /tried 4 of 10/.test(left.text), "guest cap: answers count across sets (4 used, 6 left)", left);
  await page.click("[data-pf-guest-try]");
  await L.waitScreen(page, "pfQuiz");
  check((await page.evaluate(() => RUNNER.state().questions.length)) === 6, "guest cap: the next set has only the 6 left");
  await playPf(page, 6);
  await L.waitScreen(page, "pfResults");
  const res = await page.evaluate(() => ({ prompt: !document.getElementById("pfGuestPrompt").hidden && document.getElementById("pfGuestPrompt").textContent, again: document.getElementById("pfAgain").hidden, left: RUNNER.guestLeft(), estimate: document.getElementById("pfResEstimate").hidden }));
  check(res.left === 0 && res.again && /last free question/.test(res.prompt) && /Sign up to save your progress/.test(res.prompt) && res.estimate,
    "guest results: the prompt, no 'New set' once the 10 are used, nothing added to a chart", res);
  // P8 with P2: a guest can report a question (device only); P5: no mocks for guests.
  const rl = await page.$("#pfResults .report-link");
  if (rl) {
    await page.evaluate(() => { const b = document.querySelector("#pfReview details"); if (b) b.open = true; });
    await page.evaluate(() => document.querySelector("#pfResults .report-link").click());
    await page.waitForSelector("#reportForm input[name=reportReason]", { visible: true, timeout: 10000 });
    await page.click("#reportForm input[value=typo]");
    await page.click("#reportSend");
    await page.waitForFunction(() => !document.getElementById("reportStatus").hidden, { timeout: 10000 });
    const rep = await page.evaluate(() => ({ status: document.getElementById("reportStatus").textContent, q: JSON.parse(localStorage.getItem("xp.pf.reports") || "[]") }));
    check(rep.q.length === 1 && rep.q[0].reason === "typo" && /browser/.test(rep.status), "guest report: kept in this browser's queue (xp.pf.reports), nothing about who sent it", rep);
    await page.evaluate(() => { const c = document.getElementById("reportClose"); if (c) c.click(); });
  } else check(false, "guest report: the results review has a Report a problem link");
  const mk = await page.evaluate(() => { if (window.MOCK) { try { MOCK.open && MOCK.open("x"); } catch (_) {} } return { state: !!(window.MOCK && MOCK.state && MOCK.state()), card: !!document.querySelector("#ehPractice #mkHome, #ehPractice .mk-card") }; });
  check(!mk.state && !mk.card, "guest: no mock tests (no card, and MOCK refuses to start)", mk);
  await page.click("#pfHome");
  await L.waitScreen(page, "examHome");
  await page.waitForSelector("#pfGuest");
  const refused = await page.evaluate(async () => { await RUNNER.start({ pack: "neet", guest: true, cap: 10, length: 10 }); return { state: !!RUNNER.state(), quiz: !document.getElementById("pfQuiz").hidden }; });
  check(!refused.state && !refused.quiz, "guest cap (tester note 3): RUNNER.start itself refuses a guest set once the 10 are used", refused);
  await page.waitForSelector("#pfGuest");
  check(!(await page.$("#ehPractice .mk-card")) && /full mock tests need a free account/.test(await page.$eval("#pfGuest", e => e.textContent)), "guest card: says mock tests need a free account");
  check(!(await page.$("[data-pf-guest-try]")) && /tried all 10/.test(await page.$eval("#pfGuest", e => e.textContent)), "guest cap: no more free questions after 10 (on any exam)");
  check((await managedKeys(page)).length === 0, "guest: still nothing in the progress keys (no xp, sat-prep, streak or stats)", await managedKeys(page));
  // Another exam: also capped (device-wide).
  await L.clickVisible(page, "[data-eh-pick], #ehPick");
  await L.waitScreen(page, "examPicker");
  await page.$eval("#examSearch", el => { el.value = ""; el.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.click('.exam-option[data-exam="jee-main"]');
  await page.waitForFunction(() => /JEE Main/.test((document.getElementById("pfGuestTitle") || {}).textContent || ""), { timeout: 20000 });
  check(!(await page.$("[data-pf-guest-try]")), "guest cap: 10 per device, across exams");
  // GRE (coming soon) and SAT: sign-up offers.
  await L.clickVisible(page, "[data-eh-pick], #ehPick"); await L.waitScreen(page, "examPicker");
  await page.click('.exam-option[data-exam="gre"]');
  await page.waitForFunction(() => /GRE/.test((document.getElementById("pfGuestTitle") || {}).textContent || ""), { timeout: 20000 });
  check(/coming soon/.test(await page.$eval("#pfGuest", e => e.textContent)) && !!(await page.$('#pfGuest [data-guest-act="signup"]')), "guest: a coming-soon exam offers sign-up");
  await L.clickVisible(page, "[data-eh-pick], #ehPick"); await L.waitScreen(page, "examPicker");
  await page.click('.exam-option[data-exam="sat"]');
  await L.waitScreen(page, "examHome");
  const sat = await page.evaluate(() => ({ landing: !document.getElementById("landing").hidden, card: document.getElementById("pfGuest").textContent, pattern: document.getElementById("ehPattern").hidden, ws: document.body.dataset.workspace }));
  check(!sat.landing && /Start PSAT and SAT practice/.test(sat.card) && sat.pattern && sat.ws === "sat-guest", "guest: SAT offers sign-up (its own practice needs an account), never the SAT dashboard", sat);
  // Sign in from guest mode, and back.
  await page.click('#examHome [data-guest-act="signin"]');
  check(await waitPanel(page, "signin"), "guest: Sign in opens the sign-in screen");
  check(await L.visible(page, "[data-act=guest-back]") && !(await page.$('[data-go="child-signin"]')), "sign-in: Back to the exams (no child-code link: children practise on a parent's device)");
  await page.click("[data-act=guest-back]");
  check((await panelOf(page)) === "app" && await page.evaluate(() => !document.getElementById("examHome").hidden), "guest: back from sign-in to the exam page");
  check(errs(log).length === 0, "guest: no console errors", errs(log));
  await browser.close();
};

// ── adult ──
scenarios.adult = async () => {
  const { browser, page, log } = await open();
  await guestOpen(page, "neet");
  await page.click("[data-pf-guest-try]");
  await L.waitScreen(page, "pfQuiz");
  const guestIds = await page.evaluate(() => RUNNER.state().questions.slice(0, 3).map(q => q._id));
  const guestBanks = await page.evaluate(() => RUNNER.state().questions.slice(0, 3).map(q => q._bank));
  for (let i = 0; i < 3; i++) await answerPf(page, i === 0);
  page._dialogAction = "accept";
  await page.click("#pfBack");
  await L.waitScreen(page, "examHome");
  await page.waitForSelector('#pfGuest [data-guest-act="signup"]');
  await page.click('#pfGuest [data-guest-act="signup"]');
  await waitPanel(page, "age");
  await fill(page, "age", { birthYear: year - 30, country: "IN" });
  await submit(page, "age");
  check(await waitPanel(page, "signup"), "adult: 30 in India goes to their own sign-up");
  const sf = await page.evaluate(() => {
    const f = document.querySelector('[data-panel="signup"]');
    return { line: f.querySelector("[data-age-line]").textContent, byHidden: f.elements.birthYear.closest(".field").hidden, coHidden: f.elements.country.closest(".field").hidden, by: f.elements.birthYear.value, co: f.elements.country.value };
  });
  check(sf.byHidden && sf.coHidden && sf.by === String(year - 30) && sf.co === "IN" && /Born \d{4} · India/.test(sf.line), "adult: the birth year and country from the age step are locked on the sign-up form", sf);
  await fill(page, "signup", { email: "adult@example.com", password: "adult-pass-1" });
  await submit(page, "signup");
  check(await waitPanel(page, "check-email"), "adult: confirm your email");
  check(await confirmEmail(page, "adult@example.com"), "adult: the confirmation email arrives (mock inbox)");
  check(await waitPanel(page, "app", 20000), "adult: signed in, the app opens");
  await L.waitScreen(page, "examHome");
  await page.waitForFunction(() => !window.RUNNER || RUNNER.guestAnswers().length === 0, { timeout: 20000 });
  await sleep(500);
  const carried = await page.evaluate((banks) => {
    const seen = {}; for (const b of new Set(banks)) seen[b] = JSON.parse(localStorage.getItem("xp." + b + ".seen") || "[]");
    const pr = JSON.parse(localStorage.getItem("xp.neet.practice") || "{}");
    const n = Object.values(pr.chapters || {}).reduce((a, c) => a + c.n, 0);
    return { seen, n, guest: localStorage.getItem("satprep:guest"), guestExam: localStorage.getItem("satprep:guest-exam"), enrol: JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}"),
      daily: Object.values(JSON.parse(localStorage.getItem("sat-prep-daily") || "{}")).reduce((a, d) => a + ((d && d.q) || 0), 0), ws: WORKSPACE.current(), role: SATPREP_ACCOUNT.backend && true, length: pr.length };
  }, guestBanks);
  check(guestIds.every((id, i) => carried.seen[guestBanks[i]].includes(id)) && carried.n === 3 && carried.guest === null && carried.guestExam === null,
    "carry-over: the 3 guest answers are in the account's xp keys (seen, chapter record) and satprep:guest is gone", carried);
  check(carried.enrol.activeExam === "neet" && (carried.enrol.exams || []).includes("neet") && carried.ws === "neet", "carry-over: the guest's exam (NEET) opens and is in My exams", carried.enrol);
  check(carried.daily === 0 && carried.length === undefined, "carry-over: guest answers don't count toward today's goal or change the set length");
  // My exams: add JEE Main, switch, remove.
  await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
  await page.waitForSelector("#myExams li");
  const my1 = await page.$$eval("#myExams li", lis => lis.map(l => l.textContent));
  check(my1.length === 1 && /NEET/.test(my1[0]) && /On screen/.test(my1[0]), "My exams: NEET, on screen", my1);
  await page.click("#myExamsAdd");
  await L.waitScreen(page, "examPicker");
  check(!(await page.evaluate(() => document.body.dataset.guest)) && await page.evaluate(() => [...document.querySelectorAll("#examPicker [data-open-settings], #appNav [data-nav=settings]")].some(e => e.getClientRects().length) && !document.querySelector("#examPicker .guest-head").getClientRects().length), "signed in: the search page has Settings (in the header or the app nav), not the guest buttons");
  await page.click('.exam-option[data-exam="jee-main"]');
  await L.waitScreen(page, "examHome");
  await page.waitForSelector("#ehPractice:not([hidden]) .pf-series", { timeout: 20000 });
  await page.click("[data-pf-auto]");
  await L.waitScreen(page, "pfQuiz");
  await playPf(page, 20);
  await L.waitScreen(page, "pfResults");
  const both = await page.evaluate(() => ({ enrol: JSON.parse(localStorage.getItem("xp.pf.enrol")), jee: Object.keys(JSON.parse(localStorage.getItem("xp.jee-main.scores") || "{}")).length, neetPr: JSON.parse(localStorage.getItem("xp.neet.practice") || "{}") }));
  check(both.enrol.activeExam === "jee-main" && both.enrol.exams.join() === "neet,jee-main" && both.jee >= 1 && Object.keys(both.neetPr.chapters || {}).length >= 1, "multiple exams: JEE Main added and practised; NEET's progress is kept", both);
  await page.click("#pfHome");
  await L.waitScreen(page, "examHome");
  await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
  await page.waitForSelector('[data-my-exam="neet"]');
  await page.click('[data-my-exam="neet"]');
  await L.waitScreen(page, "examHome");
  await page.waitForFunction(() => WORKSPACE.current() === "neet");
  check((await page.evaluate(() => JSON.parse(localStorage.getItem("xp.pf.enrol")).activeExam)) === "neet", "switch: Open on NEET switches the workspace and the active exam");
  await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
  await page.waitForSelector('[data-my-exam-remove="jee-main"]');
  await page.click('[data-my-exam-remove="jee-main"]');
  await sleep(200);
  const my2 = await page.evaluate(() => ({ list: [...document.querySelectorAll("#myExams li")].map(l => l.textContent), enrol: JSON.parse(localStorage.getItem("xp.pf.enrol")), jee: localStorage.getItem("xp.jee-main.scores") !== null }));
  check(my2.list.length === 1 && my2.enrol.exams.join() === "neet" && my2.jee, "My exams: removing JEE Main takes it off the list; its progress stays", my2);
  await page.evaluate(() => closeSettings());
  // The account is a student's; reloading keeps it (no guest mode).
  await page.reload({ waitUntil: "networkidle0" });
  await waitPanel(page, "app", 20000);
  check(!(await page.evaluate(() => document.body.dataset.guest)) && (await page.evaluate(() => WORKSPACE.current())) === "neet", "reload: the account opens NEET, not guest mode");
  check(errs(log).length === 0, "adult: no console errors", errs(log));
  await browser.close();
};

// ── parent + child ──
let familyState = null;
scenarios.parent = async () => {
  const { browser, page, log } = await open();
  await guestOpen(page);
  await startSignUp(page, year - 15, "IN");
  check(await waitPanel(page, "parent-needed"), "under 18: a 15-year-old in India is sent to a parent (13 to 17; under-13s practise without an account, B2)");
  const why = await page.$eval('[data-panel="parent-needed"]', el => el.textContent);
  check(/hand them the device/.test(why) && /their own phone or computer/.test(why), "under 18 (P2 F8): the panel says to hand the device to a parent who is there");
  check(/aged 13 to 17 practise on ExamStdy through a parent or guardian/.test(why) && /never ask for your email or phone/.test(why) && /Who's practising/.test(why) && !/child code/.test(why), "under 18 (family picker): the panel explains, says no email or phone is asked and how the child practises (no child code)", why.slice(0, 300));
  // Nothing sticks (owner, 2026-11-19): Sign up again asks for the birth year again, and nothing is kept on the device.
  await page.click("[data-act=guest-back]");
  await page.click('#examPicker [data-guest-act="signup"]');
  check(await waitPanel(page, "age") && await page.evaluate(() => localStorage.getItem("satprep:age-entry")) === null, "under 18: Sign up again shows the age step again; no age entry is kept on the device");
  await fill(page, "age", { birthYear: year - 15, country: "IN" });
  await submit(page, "age");
  await waitPanel(page, "parent-needed");
  await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
  await waitPanel(page, "parent-signup");
  const notice = await page.waitForFunction(() => document.querySelector('[data-panel="parent-signup"] [data-family-notice-body]').textContent.length > 200, { timeout: 10000 }).then(() => true).catch(() => false);
  check(notice && /2026-12-a/.test(await page.$eval('[data-panel="parent-signup"] [data-family-notice]', e => e.textContent)), "parent sign-up: the family consent notice (version 2026-12-a) is on the form");
  check((await page.$eval('[data-panel="parent-signup"] [name=birthYear]', el => el.value)) === "", "parent sign-up (P2 F8): the parent's birth year isn't prefilled");
  await fill(page, "parent-signup", { email: "parent@example.com", password: "parent-pass-1", birthYear: year - 15, country: "IN", agree: "true" });
  await submit(page, "parent-signup");
  check(/must be 18 or older/.test(await panelError(page, "parent-signup")), "parent sign-up: a parent must be an adult");
  await fill(page, "parent-signup", { birthYear: year - 40, country: "GB" });
  await submit(page, "parent-signup");
  check(/in India/.test(await panelError(page, "parent-signup")), "parent sign-up (family picker): parents in India only");
  await fill(page, "parent-signup", { country: "IN" });
  await fill(page, "parent-signup", { birthYear: year - 40, agree: "false" });
  await submit(page, "parent-signup");
  check(/Tick the box/.test(await panelError(page, "parent-signup")), "parent sign-up: the consent box is required");
  await fill(page, "parent-signup", { agree: "true" });
  await submit(page, "parent-signup");
  check(await waitPanel(page, "check-email"), "parent sign-up: confirm your email");
  check(await confirmEmail(page, "parent@example.com"), "parent: confirmation email");
  check(await waitPanel(page, "parent", 20000), "parent: signs in to the parent dashboard");
  const ph = await page.evaluate(() => ({ app: typeof showScreen, appMain: document.getElementById("appMain").hidden, owner: localStorage.getItem("satprep:owner"), keys: Object.keys(localStorage).filter(k => /^(sat-prep-|xp\.)/.test(k)), form: !!document.getElementById("phAdd"), email: document.getElementById("parentEmail").textContent }));
  check(ph.app === "undefined" && ph.appMain && ph.keys.length === 0 && ph.owner === null && ph.form && ph.email === "parent@example.com", "parent: no app scripts, no progress on the device, the add-a-child form open", ph);
  const role = await page.evaluate(async () => (await SATPREP_ACCOUNT.backend.currentUser()).role);
  check(role === "parent", "parent: the account's role is parent");
  // F3: a child is added only from a confirmed address.
  const f3 = await page.evaluate(async () => {
    const be = SATPREP_ACCOUNT.backend, me = (await be.currentUser()).id;
    await be.mockSetConfirmed(me, false);
    let r; try { await be.addChild({ name: "Early", exams: [], pin: "2580", noticeVersion: CONSENT.CONSENT_NOTICE_VERSION }); r = "added"; } catch (e) { r = e.code + ": " + e.message; }
    await be.mockSetConfirmed(me, true);
    return r;
  });
  check(/^invalid: Confirm your email/.test(f3), "add child (P2 F3): refused while the parent's email isn't confirmed", f3);
  // Add-a-child checks. The first add asks for the parent PIN too; no birth year.
  const form0 = await page.evaluate(() => { const f = document.getElementById("phAdd"); return { ppin: !!f.elements.ppin, by: !!f.elements.birthYear, text: f.textContent }; });
  check(form0.ppin && !form0.by && /never your child's email, phone number or photo/.test(form0.text), "add child (family picker): name and PIN only (no birth year); the parent PIN with the first child", form0);
  const noPin = await page.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.addChild({ name: "Early", exams: [], pin: "2580", noticeVersion: CONSENT.CONSENT_NOTICE_VERSION }); return "added"; } catch (e) { return e.code + ": " + e.message; } });
  check(/parent PIN first/.test(noPin), "add child: refused until the parent PIN is set", noPin);
  await addChild(page, { name: "Asha", exams: ["neet", "jee-main"], pin: "2580", ppin: "1111" });
  check(/Parent PIN/.test(await page.$eval("#phAdd [data-error]", e => e.textContent)), "add child: a trivial parent PIN is refused");
  await addChild(page, { name: "Asha", exams: ["neet", "jee-main"], pin: PARENT_PIN });
  check(/isn't your parent PIN/.test(await page.$eval("#phAdd [data-error]", e => e.textContent)), "add child: the child's PIN can't be the parent PIN");
  await addChild(page, { name: "Asha", exams: ["neet", "jee-main"], pin: "25801" });
  check(/4 digits/.test(await page.$eval("#phAdd [data-error]", e => e.textContent)), "add child: the PIN is exactly 4 digits");
  await addChild(page, { name: "Asha", exams: ["neet", "jee-main"], pin: "1234" });
  check(/run of digits/.test(await page.$eval("#phAdd [data-error]", e => e.textContent)), "add child: a PIN like 1234 is refused");
  await addChild(page, { name: "Asha", exams: ["neet", "jee-main"], pin: "2580", pin2: "2581" });
  check(/don't match/.test(await page.$eval("#phAdd [data-error]", e => e.textContent)), "add child: the two PINs must match");
  await addChild(page, { name: "Asha", exams: ["neet", "jee-main"], pin: "2580", age: false });
  check(/aged 13 to 17/.test(await page.$eval("#phAdd [data-error]", e => e.textContent)), "add child (B3): the parent confirms the child is 13 to 17");
  await addChild(page, { name: "Asha", exams: ["neet", "jee-main"], pin: "2580", agree: false });
  check(/consent box/.test(await page.$eval("#phAdd [data-error]", e => e.textContent)), "add child: the consent box is required");
  await addChild(page, { name: "asha@example.com", exams: [], pin: "2580" });
  check(/not an email/.test(await page.$eval("#phAdd [data-error]", e => e.textContent)), "add child: no email as a name");
  await addChild(page, { name: "Asha", exams: ["neet", "jee-main"], pin: "2580" });
  await page.waitForSelector(".parent-added", { timeout: 10000 });
  const kids1 = await kidsOf(page);
  const asha = kids1[0];
  const added = await page.$eval(".parent-added", e => e.textContent);
  const pinNow = await page.evaluate(() => SATPREP_ACCOUNT.backend.parentPinSet());
  check(kids1.length === 1 && asha.name === "Asha" && !asha.code && !asha.birthYear && /Who's practising/.test(added) && asha.exams.slice().sort().join() === "jee-main,neet" && asha.report === "weekly" && pinNow === true,
    "add child: Asha is added (no code, no birth year); the page says how she practises; the parent PIN is set", { asha, added: added.slice(0, 160), pinNow });
  const mail = await mailLink(page, "parent@example.com", "You added Asha");
  check(!!mail && /Who's practising/.test(mail.text) && !/child code/.test(mail.text) && /remove Asha/.test(mail.text), "add child: the parent gets the confirmation email (email_plus), with how she practises, no code");
  const server = await page.evaluate(async (id) => ({ child: await SATPREP_ACCOUNT.backend.mockChild(id), recs: await SATPREP_ACCOUNT.backend.consentRecords() }), asha.id);
  check(server.child && server.child.email === null && server.child.role === "child" && !("pinHash" in server.child) && server.recs.some(r => r.method === "email_plus" && r.noticeVersion === "2026-12-a" && r.ageBand === "13-17" && r.ageSource === "parent-attested" && r.country === "IN"),
    "add child: no child email; a consent record (email_plus, notice 2026-12-a, country, 13 to 17 as the parent confirmed)", server);
  const oldNotice = await page.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.addChild({ name: "Old", exams: [], pin: "2580", noticeVersion: "2026-10-c" }); return "added"; } catch (e) { return e.code; } });
  check(oldNotice === "invalid", "add child: consent to an old notice version is refused");
  await page.click('[data-ph="added-ok"]');
  await page.click('[data-ph="add-open"]');
  await page.waitForSelector("#phAdd");
  const form1 = await page.evaluate(() => !!document.getElementById("phAdd").elements.ppin);
  await addChild(page, { name: "Ravi", exams: ["sat"], pin: "3579", report: "off" });
  await page.waitForSelector(".parent-added");
  const kids2 = await kidsOf(page);
  const ravi = kids2.find(k => k.name === "Ravi");
  check(kids2.length === 2 && ravi && ravi.report === "off" && form1 === false, "add child: a second child (Ravi); the parent PIN isn't asked again", { kids: kids2.map(k => k.name), form1 });
  // Card content.
  const card = await page.$eval(`[data-kid="${asha.id}"]`, e => e.textContent);
  check(!/Code|Born/.test(card) && /NEET/.test(card) && /JEE Main/.test(card) && /day streak/.test(card) && /questions, 7 days/.test(card), "parent card: exams, streak and the last 7 days (no code, no birth year)");
  check(await L.visible(page, "#parentPicker"), "parent page: \"Who's practising?\" in the header once there's a child and a parent PIN");
  // Change the parent PIN: needs the current one.
  await page.click('[data-ph="ppin-open"]');
  await page.$eval('[data-ph-form="ppin"]', (f) => { f.elements.current.value = "0000"; f.elements.pin.value = "4682"; f.elements.pin2.value = "4682"; });
  await page.click('[data-ph-form="ppin"] button[type=submit]');
  await sleep(400);
  check(/isn't right/.test(await page.$eval('[data-ph-form="ppin"] [data-error]', e => e.textContent)), "parent PIN: changing it needs the current PIN");
  await page.$eval('[data-ph-form="ppin"]', (f, cur) => { f.elements.current.value = cur; f.elements.pin.value = "4682"; f.elements.pin2.value = "4682"; }, PARENT_PIN);
  await page.click('[data-ph-form="ppin"] button[type=submit]');
  await sleep(400);
  const changed = await page.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.checkParentPin("4682"); return "ok"; } catch (e) { return e.code; } });
  check(changed === "ok" && /parent PIN is changed/.test(await page.$eval("#parentHome", e => e.textContent)), "parent PIN: changed with the current one", changed);
  await page.evaluate(async (cur) => { await SATPREP_ACCOUNT.backend.setParentPin({ pin: cur, current: "4682" }); }, PARENT_PIN);
  // Rename.
  await page.click(`[data-ph="rename"][data-id="${ravi.id}"]`);
  await page.$eval(`[data-ph-form="rename"] input[name=name]`, el => { el.value = "Ravi K"; });
  await page.click(`[data-ph-form="rename"] button[type=submit]`);
  await page.waitForFunction((id) => document.querySelector(`[data-kid="${id}"] .ph-kid-name`).textContent === "Ravi K", { timeout: 10000 }, ravi.id).catch(() => {});
  check((await kidsOf(page)).find(k => k.id === ravi.id).name === "Ravi K", "parent: rename");
  // Reports.
  await page.select(`[data-ph-report="${asha.id}"]`, "daily");
  await sleep(400);
  check((await kidsOf(page)).find(k => k.id === asha.id).report === "daily", "parent: report setting (daily)");
  // Exams.
  await page.click(`[data-ph="exams"][data-id="${ravi.id}"]`);
  // Parent accounts phase 0: only exams that expect under-18s (minorsExpected) and aren't on content hold are offered.
  const offered = await page.$$eval('[data-ph-form="exams"] input[name=exam]', els => els.map(e => e.value));
  check(offered.join() === "sat,jee-main,jee-adv,neet", "parent (phase 0): a child's exam checklist leaves out exams for adults (UPSC, MPSC, GRE) and held content (GRE)", offered);
  await page.evaluate(() => { for (const c of document.querySelectorAll('[data-ph-form="exams"] input[name=exam]')) c.checked = c.value === "sat" || c.value === "neet"; });
  await page.click(`[data-ph-form="exams"] button[type=submit]`);
  await sleep(500);
  check((await kidsOf(page)).find(k => k.id === ravi.id).exams.join() === "sat,neet", "parent: exams");
  // Read-only child view.
  await page.click(`[data-ph="view"][data-id="${asha.id}"]`);
  await page.waitForSelector("#phViewTitle");
  const view = await page.evaluate(() => ({ title: document.getElementById("phViewTitle").textContent, inputs: document.querySelectorAll("#parentHome input, #parentHome select, #parentHome textarea").length, week: document.querySelectorAll("#phWeek tbody tr").length, text: document.getElementById("parentHome").textContent }));
  check(view.title === "Asha's progress" && view.inputs === 0 && view.week === 7 && /Read only/.test(view.text), "parent: View as Asha is read-only (no inputs), with the last 7 days", view);
  await page.click('[data-ph="view-back"]');
  await page.waitForSelector("#phKids");
  // Daily report to the parent for a child with activity (mock run).
  familyState = { asha, ravi };
  // Remove Ravi with the on-page confirmation.
  await page.click(`[data-ph="remove"][data-id="${ravi.id}"]`);
  await page.waitForSelector('[data-ph-form="remove"]');
  const dis = await page.$eval('[data-ph-form="remove"] button[type=submit]', b => b.disabled);
  check(dis && /deletes Ravi K's profile/.test(await page.$eval('[data-ph-form="remove"]', f => f.textContent)), "remove: the button stays off until the confirmation is ticked, and says what is deleted");
  await page.click('[data-ph-form="remove"] input[name=sure]');
  await page.click('[data-ph-form="remove"] button[type=submit]');
  await page.waitForFunction((id) => !document.querySelector(`[data-kid="${id}"]`), { timeout: 10000 }, ravi.id).catch(() => {});
  const gone = await page.evaluate(async (id) => ({ child: await SATPREP_ACCOUNT.backend.mockChild(id), list: (await SATPREP_ACCOUNT.backend.listChildren()).map(k => k.name), recs: await SATPREP_ACCOUNT.backend.consentRecords(), text: document.getElementById("parentHome").textContent }), ravi.id);
  check(gone.child === null && gone.list.join() === "Asha" && gone.recs.filter(r => r.deletedAt).length === 1 && /was removed/.test(gone.text), "remove: Ravi's profile and data are gone; his consent record stays, marked deleted", gone);
  // Export: children without PINs.
  await page.click('[data-ph="export"]');
  await sleep(400);
  const ex = await page.evaluate(() => PARENT_HOME.lastExport);
  check(ex && ex.server.role === "parent" && ex.server.children.length === 1 && ex.server.children[0].profile.name === "Asha" && Array.isArray(ex.server.children[0].progress) && !JSON.stringify(ex).includes("pinHash") && !JSON.stringify(ex).includes("pinSalt"), "parent export: children listed, no PIN or PIN hash");
  // A parent can't save progress.
  const save = await page.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.saveProgress({ key: "sat-prep-stats", value: {}, baseRev: 0 }); return "saved"; } catch (e) { return e.code; } });
  check(save === "consent-required", "parent: holds no progress (save refused)", save);
  // Another family's child: refused.
  check(errs(log).length === 0, "parent: no console errors", errs(log));
  familyState.browser = browser; familyState.page = page; familyState.log = log;
};

scenarios.child = async () => {
  if (!familyState) { check(false, "child: needs the parent scenario first"); return; }
  const { page, log, asha } = familyState;
  // Sign out: back to guest mode (nobody's progress on the device).
  await signOutParent(page);
  await L.waitScreen(page, "examPicker");
  check((await page.evaluate(() => document.body.dataset.guest)) === "1", "parent sign-out: the device is back to the first page");
  check(!(await page.$('[data-guest-act="child"]')) && !(await page.$('[data-go="child-signin"]')) && !(await page.$('[data-panel="child-signin"]')), "family picker: no child-code sign-in anywhere");
  // As a guest, two answers on NEET (carried into the child later).
  await page.click('.exam-option[data-exam="neet"]');
  await page.waitForSelector("[data-pf-guest-try]");
  await page.click("[data-pf-guest-try]");
  await L.waitScreen(page, "pfQuiz");
  const gIds = await page.evaluate(() => RUNNER.state().questions.slice(0, 2).map(q => [q._id, q._bank]));
  for (let i = 0; i < 2; i++) await answerPf(page, true);
  page._dialogAction = "accept";
  await page.click("#pfBack");
  await L.waitScreen(page, "examHome");
  // The parent signs in on this device: "Who's practising?" (children and a parent PIN).
  await page.click('#pfGuest [data-guest-act="signin"]');
  await waitPanel(page, "signin");
  await fill(page, "signin", { email: "parent@example.com", password: "parent-pass-1" });
  await submit(page, "signin");
  await page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {});
  check(await waitPanel(page, "picker", 20000), "picker: the parent signs in; \"Who's practising?\" opens (not the parent page)");
  const tiles = await page.$$eval('[data-panel="picker"] [data-pick]', els => els.map(e => e.dataset.pick + ":" + e.textContent));
  check(tiles.length === 2 && tiles[0].startsWith(asha.id + ":Asha") && tiles[1].startsWith("parent:"), "picker: a tile for Asha and one for the parent", tiles);
  // Wrong PINs: 4 x "isn't right", the 5th locks.
  for (let i = 0; i < 4; i++) await pick(page, asha.id, "9999");
  check(/isn't right/.test(await panelError(page, "picker")), "child PIN: a wrong PIN says it isn't right");
  const before = await page.evaluate(async (id) => (await SATPREP_ACCOUNT.backend.mockChild(id)), asha.id);
  check(before.failed === 4 && !before.lockedUntil, "child PIN: the server counts wrong PINs (4)", { failed: before.failed });
  await pick(page, asha.id, "9999");
  check(/locked for 15 minutes/.test(await panelError(page, "picker")), "child PIN: the 5th wrong PIN locks the profile for 15 minutes");
  await pick(page, asha.id, "2580");
  check(/locked/.test(await panelError(page, "picker")) && (await panelOf(page)) === "picker", "child PIN: while locked even the right PIN is refused");
  // The parent's tile needs the parent PIN; then Reset PIN unlocks Asha.
  await pick(page, "parent", "0000");
  check(/isn't right/.test(await panelError(page, "picker")), "picker: the parent's tile needs the parent PIN");
  await pick(page, "parent", PARENT_PIN);
  check(await waitPanel(page, "parent", 20000), "picker: the parent PIN opens the parent page");
  check(/Locked after too many wrong PINs/.test(await page.$eval(`[data-kid="${asha.id}"]`, e => e.textContent)), "parent card: shows the lock");
  await page.click(`[data-ph="pin"][data-id="${asha.id}"]`);
  await page.$eval('[data-ph-form="pin"]', f => { f.elements.pin.value = "4826"; f.elements.pin2.value = "4826"; });
  await page.click('[data-ph-form="pin"] button[type=submit]');
  await sleep(500);
  const unlocked = await page.evaluate(async (id) => (await SATPREP_ACCOUNT.backend.mockChild(id)), asha.id);
  check(unlocked.failed === 0 && !unlocked.lockedUntil && /New PIN set/.test(await page.$eval("#parentHome", e => e.textContent)), "parent: Reset PIN sets a new one and unlocks", { failed: unlocked.failed, lockedUntil: unlocked.lockedUntil });
  // A reload of the unlocked tab stays on the parent page; "Who's practising?" locks it again.
  await page.reload({ waitUntil: "networkidle0" });
  check(await waitPanel(page, "parent", 20000), "parent page: this tab stays unlocked across a reload");
  await pick(page, asha.id, "2580");
  check(/isn't right/.test(await panelError(page, "picker")), "child PIN: the old PIN no longer works");
  await pick(page, asha.id, "4826");
  await page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {});
  check(await waitPanel(page, "app", 20000), "child mode: Asha's PIN opens the app as Asha");
  await L.waitScreen(page, "examHome");
  await page.waitForFunction(() => RUNNER.guestAnswers().length === 0, { timeout: 20000 }).catch(() => {});
  await sleep(400);
  const ch = await page.evaluate((ids) => ({
    user: (() => { const u = SATPREP_ACCOUNT.user(); return { role: u.role, email: u.email, name: u.displayName, mode: u.childMode }; })(),
    session: SATPREP_ACCOUNT.backend.storedUserId(), owner: localStorage.getItem("satprep:owner"), account: JSON.parse(localStorage.getItem("satprep:account") || "{}").role,
    childMode: document.body.dataset.childMode, parentMain: document.getElementById("parentMain").hidden,
    ws: WORKSPACE.current(), enrol: JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}"),
    carried: ids.every(([id, b]) => JSON.parse(localStorage.getItem("xp." + b + ".seen") || "[]").includes(id)), guest: localStorage.getItem("satprep:guest"),
    km: localStorage.getItem("satprep:known-minor"), minor: SATPREP_ACCOUNT.minorHere(), blocked: window.TRACK ? TRACK.blocked() : null,
  }), gIds);
  check(ch.user.role === "child" && ch.user.mode === true && ch.user.email === null && ch.user.name === "Asha" && ch.childMode === "1" && ch.parentMain, "child mode: Asha (role child, no email); the parent page is hidden", ch);
  check(ch.owner === asha.userId && ch.session !== asha.userId && ch.account === "parent", "child mode: the session stays the parent's; this device's progress is Asha's (owner tag)", { owner: ch.owner, session: ch.session, account: ch.account });
  check(ch.ws === "neet" && ch.enrol.activeExam === "neet" && ch.enrol.exams.slice().sort().join() === "jee-main,neet", "child mode: the exams her parent chose are her exams; NEET opens", ch.enrol);
  check(ch.carried && ch.guest === null, "child mode: the guest answers given on this device before are hers now");
  check(ch.km === "1" && ch.minor === true && ch.blocked === "minor", "child mode: a known minor's device: no visit counts (and no Google script)", ch);
  // Settings: locked down.
  await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
  await page.waitForSelector("#acctEmail");
  const acct = await page.evaluate(() => ({ who: document.getElementById("acctEmail").textContent, meta: document.getElementById("acctMeta").textContent, del: document.getElementById("acctDelete").hidden, contacts: document.getElementById("acctAddForm").parentElement.hidden, exp: document.getElementById("acctExport").hidden, out: document.getElementById("acctSignOut").textContent }));
  check(acct.who === "Asha" && /parent's account/.test(acct.meta) && acct.del && acct.contacts && acct.exp && acct.out === "Leave Asha's practice", "child settings: her name; no delete, contacts or export; sign-out is \"Leave Asha's practice\"", acct);
  const vis = await page.evaluate(() => ({ status: (document.querySelector("#accountSettings [data-count-status]") || {}).textContent, btn: [...document.querySelectorAll("[data-count-optout]")].every(b => b.hidden) }));
  check(/aren't counted on this device/.test(vis.status || "") && vis.btn, "child settings (B4 low): visits aren't counted here, and no \"Don't count my visits\" switch", vis);
  // "Report a problem" in child mode: the reason only, filed on Asha's profile (compliance B2).
  const crep = await page.evaluate(async () => {
    const r = await REPORT.send({ id: "neet:abcdefghij", rev: 1, pack: "neet" }, "typo", "call me on 9876543210");
    const list = await SATPREP_ACCOUNT.backend.mockContentReports();
    const mine = list.filter(x => x.item_id === "neet:abcdefghij");
    return { ok: r.ok, n: mine.length, uid: mine[0] && mine[0].uid, comment: mine[0] && mine[0].comment };
  });
  check(crep.ok && crep.n === 1 && crep.uid === asha.userId && crep.comment === "", "child report: filed on Asha's profile, never the parent's, and without her comment", crep);
  await page.evaluate(() => closeSettings());
  // Her practice syncs to her profile on the (mock) server.
  await page.click("[data-pf-auto]");
  await L.waitScreen(page, "pfQuiz");
  await playPf(page, 20);
  await L.waitScreen(page, "pfResults");
  await page.evaluate(() => SATPREP_ACCOUNT.engine.syncNow());
  const srv = await page.evaluate(async (uid) => (await SATPREP_ACCOUNT.backend.childLoadProgress({ userId: uid })).rows.map(r => r.key).sort(), asha.userId);
  check(srv.includes("sat-prep-daily") && srv.includes("xp.pf.enrol") && srv.includes("xp.neet.scores") && srv.includes("xp.neet.practice") && srv.some(k => /^xp\.(phy|chem|bio)\.seen$/.test(k)) && !srv.some(k => /\.mocks$|^xp\.pf\.reports$/.test(k)),
    "child sync: the counters, enrolment and every exam's pack and bank keys sync to her profile; mocks and the report queue don't", srv);
  const parentRows = await page.evaluate(async () => (await SATPREP_ACCOUNT.backend.loadProgress({})).rows.length);
  check(parentRows === 0, "child sync: nothing lands on the parent's own progress", parentRows);
  // Report email to the parent (mock run).
  const rep = await page.evaluate(async () => {
    const r = await SATPREP_ACCOUNT.backend.runDailyReport({ force: true, now: new Date(Date.now() + 86400000) });
    const mails = await SATPREP_ACCOUNT.backend.outbox();
    const m = mails.find(x => x.to === "parent@example.com" && /daily report/.test(x.subject));
    return { sent: r.sent, mail: m ? m.text : null, others: mails.filter(x => /daily report|weekly report/.test(x.subject) && x.to !== "parent@example.com").length };
  });
  check(rep.sent >= 1 && rep.mail && /Here is how Asha practised/.test(rep.mail) && rep.others === 0, "child report: her parent gets the daily report (only her parent)", rep);
  // A reload stays in child mode (no PIN).
  await page.goto(BASE, { waitUntil: "networkidle0" });
  check(await waitPanel(page, "app", 20000) && (await page.evaluate(() => SATPREP_ACCOUNT.user().displayName)) === "Asha", "child mode: a reload keeps Asha's practice open");
  // Leaving needs the parent PIN.
  await L.waitScreen(page, "examHome");
  await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
  await page.waitForSelector("#acctSignOut");
  await page.click("#acctSignOut");
  await page.waitForFunction(() => document.getElementById("pinDialog").open, { timeout: 5000 }).catch(() => {});
  check(await page.evaluate(() => document.getElementById("pinDialog").open && /needs your parent PIN/.test(document.getElementById("pinDialogText").textContent)), "child mode: Leave asks for the parent PIN");
  await page.$eval("#pinDialogInput", el => { el.value = "4826"; });
  await page.click('#pinDialogForm button[type=submit]');
  await sleep(500);
  check(await page.evaluate(() => document.getElementById("pinDialog").open && !document.getElementById("pinDialogError").hidden && /isn't right/.test(document.getElementById("pinDialogError").textContent)) && (await panelOf(page)) === "app", "child mode: her own PIN doesn't let her out");
  await page.click("#pinDialogCancel");
  check(await page.evaluate(() => !document.getElementById("pinDialog").open) && (await panelOf(page)) === "app", "child mode: Cancel keeps her practising");
  await page.click("#acctSignOut");
  await page.waitForFunction(() => document.getElementById("pinDialog").open, { timeout: 5000 }).catch(() => {});
  await page.$eval("#pinDialogInput", (el, v) => { el.value = v; }, PARENT_PIN);
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {}), page.click('#pinDialogForm button[type=submit]')]);
  await settle(page);
  const left = await page.evaluate(() => ({ active: localStorage.getItem("satprep:active-profile"), keys: Object.keys(localStorage).filter(k => /^(sat-prep-|xp\.)/.test(k) && k !== "xp.pf.reports").length }));
  check(await waitPanel(page, "picker", 20000) && left.active === null && left.keys === 0, "child mode: the parent PIN ends it: back to \"Who's practising?\"; her synced progress is off the device", left);
  // Cross-device resume (mock): a new device (nothing in this browser's storage but the mock server), the parent signs in, Asha picks her name.
  // (The mock's server is IndexedDB; this browser's localStorage, session included, is the device.)
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await settle(page);
  if (!(await waitPanel(page, "signin", 3000))) await page.evaluate(() => window.SATPREP_GUEST && SATPREP_GUEST.signIn());
  await waitPanel(page, "signin");
  await fill(page, "signin", { email: "parent@example.com", password: "parent-pass-1" });
  await submit(page, "signin");
  await page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {});
  await pick(page, asha.id, "4826");
  await page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {});
  await waitPanel(page, "app", 20000);
  await sleep(800);
  const resumed = await page.evaluate(() => ({ daily: Object.values(JSON.parse(localStorage.getItem("sat-prep-daily") || "{}")).reduce((a, d) => a + (d.q || 0), 0), neet: !!localStorage.getItem("xp.neet.practice"), name: SATPREP_ACCOUNT.user().displayName }));
  check(resumed.name === "Asha" && resumed.daily >= 10 && resumed.neet, "cross-device resume (mock): on a new device her progress comes back after her PIN", resumed);
  await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
  await page.waitForSelector("#acctSignOut");
  await page.click("#acctSignOut");
  await page.waitForFunction(() => document.getElementById("pinDialog").open, { timeout: 5000 }).catch(() => {});
  await page.$eval("#pinDialogInput", (el, v) => { el.value = v; }, PARENT_PIN);
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {}), page.click('#pinDialogForm button[type=submit]')]);
  await settle(page);
  await pick(page, "parent", PARENT_PIN);
  await waitPanel(page, "parent", 20000);
  const st = await page.evaluate((id) => { const p = PARENT_HOME.state().progress[id] || {}; return { daily: p["sat-prep-daily"], card: document.querySelector(`[data-kid="${id}"]`).textContent }; }, asha.id);
  const today = Object.values(st.daily || {}).reduce((a, d) => a + (d.q || 0), 0);
  check(today >= 10 && st.card.includes(today + "questions, 7 days"), "parent card: Asha's questions this week from her synced counters", { today, card: st.card.slice(0, 200) });
  check(/NEET-UG[^]*?Last practised[^]*?questions, \d+% right/.test(st.card), "parent card (P2 F9): NEET shows her synced practice (days, questions, accuracy)", st.card.slice(0, 400));
  check(errs(log).length === 0, "child: no console errors", errs(log));
  await familyState.browser.close();
};

// ── flag off ──
scenarios.flagoff = async () => {
  // Both flags off through the hook (the repo's production profile has firstVisit on).
  const { browser, page, log } = await open({ backend: "mock", features: { firstVisit: false, examSwitcher: false } });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  check(await waitPanel(page, "signin"), "flag off: a visitor gets the sign-in screen, as before");
  check(!(await page.evaluate(() => document.body.dataset.guest)), "flag off: no guest mode");
  await page.click('[data-panel="signin"] [data-go="signup"]');
  check(await waitPanel(page, "signup"), "flag off: Create an account opens the old sign-up form");
  check(errs(log).length === 0, "flag off: no console errors", errs(log));
  await browser.close();
  // A signed-in account (autologin) at the root with nothing chosen: the search page with the same 7 cards.
  const b = await L.launch({ exam: null });
  const p = await b.browser.newPage();
  await p.goto(BASE, { waitUntil: "networkidle0" });
  await L.waitScreen(p, "examPicker");
  const pk = await p.evaluate(() => ({ cards: document.querySelectorAll(".exam-option").length, box: !!document.getElementById("examSearch"), focus: document.activeElement.id }));
  check(pk.cards === 7 && pk.box && pk.focus === "pickerTitle", "signed in, no exam yet: the search page with all 7 exams (the picker it replaces)", pk);
  await b.browser.close();
};

// ── demo ──
scenarios.demo = async () => {
  // A copy of this tree's build made a demo deployment (tests/lib.js
  // configAsDemo: the mock, DEMO_MODE on, firstVisit at its demo default),
  // reached under a non-local host name.
  const src = await RS.build();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-demo-"));
  fs.cpSync(src, dir, { recursive: true });
  const cfg = path.join(dir, "config.js");
  fs.writeFileSync(cfg, L.configAsDemo(fs.readFileSync(cfg, "utf8")));
  const { server } = await RS.start({ port: DEMO_PORT, dir });
  const pptr = L.requireTool("puppeteer-core");
  const browser = await pptr.launch({ executablePath: L.CHROME, headless: true, userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), "satprep-prof-")),
    args: ["--no-first-run", `--host-resolver-rules=MAP demo.examstdy.test 127.0.0.1`], defaultViewport: { width: 1280, height: 800 } });
  const URL0 = `http://demo.examstdy.test:${DEMO_PORT}/`;
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(URL0, { waitUntil: "networkidle0" });
  await L.waitScreen(page, "examPicker");
  const d = await page.evaluate(() => ({ demo: SATPREP_BACKEND.isDemo(), fv: SATPREP_BACKEND.firstVisit(), guest: document.body.dataset.guest, banner: !!document.getElementById("demoBanner"), auto: SATPREP_ACCOUNT.backend.autologin }));
  check(d.demo && d.fv && d.guest === "1" && d.banner && !d.auto, "demo: a new visitor gets the exam search (first-visit flow on by default), not the old guest account", d);
  // The whole flow on the mock: try, parent sign-up, add a child, child signs in.
  await page.click('.exam-option[data-exam="upsc-pre"]');
  await page.waitForSelector("[data-pf-guest-try]");
  await page.click("[data-pf-guest-try]");
  await L.waitScreen(page, "pfQuiz");
  await playPf(page, 10);
  await L.waitScreen(page, "pfResults");
  check((await page.evaluate(() => RUNNER.guestLeft())) === 0, "demo: 10 free questions");
  await page.click('#pfGuestPrompt [data-guest-act="signup"]');
  await waitPanel(page, "age");
  await fill(page, "age", { birthYear: year - 15, country: "IN" });
  await submit(page, "age");
  await waitPanel(page, "parent-needed");
  await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
  await waitPanel(page, "parent-signup");
  await fill(page, "parent-signup", { email: "demo-parent@example.com", password: "parent-pass-1", birthYear: year - 45, country: "IN", agree: "true" });
  await submit(page, "parent-signup");
  check(await waitPanel(page, "check-email") && await L.visible(page, "#mockInboxBtn"), "demo: parent sign-up, with the mock inbox for the email");
  check(await confirmEmail(page, "demo-parent@example.com"), "demo: confirmation link");
  check(await waitPanel(page, "parent", 20000), "demo: the parent dashboard");
  check(await L.visible(page, '[data-ph="inbox"]'), "demo: the parent page says it's a demo and opens the mock inbox");
  // UPSC isn't offered for a child (phase 0: minorsExpected false); NEET is.
  await addChild(page, { name: "Meera", exams: ["neet"], pin: "2468" });
  await page.waitForSelector(".parent-added");
  const meera = (await kidsOf(page))[0];
  await pick(page, meera.id, "2468");
  await page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {});
  check(await waitPanel(page, "app", 20000), "demo: the child picks her name on the parent's device and enters her PIN");
  await L.waitScreen(page, "examHome");
  await page.waitForFunction(() => RUNNER.guestAnswers().length === 0, { timeout: 20000 }).catch(() => {});
  const carried = await page.evaluate(() => { const pr = JSON.parse(localStorage.getItem("xp.upsc-pre.practice") || "{}"); return Object.values(pr.chapters || {}).reduce((a, c) => a + c.n, 0); });
  check(carried === 10 && (await page.evaluate(() => SATPREP_ACCOUNT.user().displayName)) === "Meera", "demo: the 10 guest answers given on this device moved into the child's progress", carried);
  check(errs(log).length === 0, "demo: no console errors", errs(log));
  await page.close();
  // A browser already on the old demo guest account keeps it.
  const p2 = await (await browser.createBrowserContext()).newPage();
  await p2.goto(URL0 + "privacy.html", { waitUntil: "load" });
  await p2.evaluate(() => localStorage.setItem("satprep:account", JSON.stringify({ id: "x", email: "autologin@example.test" })));
  await p2.goto(URL0, { waitUntil: "networkidle0" });
  await p2.waitForFunction(() => document.getElementById("authScreen").hidden && typeof showScreen === "function", { timeout: 20000 }).catch(() => {});
  const old = await p2.evaluate(() => ({ auto: SATPREP_ACCOUNT.backend.autologin, guest: document.body.dataset.guest || null }));
  check(old.auto === true && old.guest === null, "demo: a browser already signed in to the old demo guest account keeps it (its progress stays)", old);
  await browser.close();
  server.close();
};

// ── layout ──
scenarios.layout = async () => {
  for (const w of [360, 390]) {
    const { browser, page, log } = await open(HOOK, { width: w, height: 800, isMobile: true, hasTouch: true });
    await guestOpen(page);
    const r1 = await L.overflowReport(page);
    check(r1.scrollWidth <= r1.vw + 1 && r1.offenders.length === 0, `${w}px: the search page fits`, r1.offenders.slice(0, 5));
    check(r1.smallTargets.length === 0, `${w}px: search page tap targets at least 44px`, r1.smallTargets.slice(0, 6));
    await L.shot(page, `onboarding-search-${w}`);
    await page.click('#examPicker [data-guest-act="signup"]');
    await waitPanel(page, "age");
    await fill(page, "age", { birthYear: year - 13, country: "IN" });
    await submit(page, "age");
    await waitPanel(page, "parent-needed");
    await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
    await waitPanel(page, "parent-signup");
    const r2 = await L.overflowReport(page);
    check(r2.scrollWidth <= r2.vw + 1 && r2.offenders.length === 0, `${w}px: the parent sign-up fits`, r2.offenders.slice(0, 5));
    await L.shot(page, `onboarding-parent-signup-${w}`);
    await fill(page, "parent-signup", { email: `p${w}@example.com`, password: "parent-pass-1", birthYear: year - 40, country: "IN", agree: "true" });
    await submit(page, "parent-signup");
    await waitPanel(page, "check-email");
    await confirmEmail(page, `p${w}@example.com`);
    await waitPanel(page, "parent", 20000);
    await addChild(page, { name: "Kiran Kumar Deshpande", exams: ["neet", "jee-main"], pin: "2468" });
    await page.waitForSelector(".parent-added");
    const r3 = await L.overflowReport(page);
    check(r3.scrollWidth <= r3.vw + 1 && r3.offenders.length === 0, `${w}px: the parent page fits`, r3.offenders.slice(0, 5));
    check(r3.smallTargets.length === 0, `${w}px: parent page tap targets at least 44px`, r3.smallTargets.slice(0, 6));
    await L.shot(page, `onboarding-parent-${w}`);
    await page.click('[data-ph="added-ok"]');
    await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {}), page.click("#parentPicker")]);
    await settle(page);
    await waitPanel(page, "picker", 20000);
    await page.click('[data-panel="picker"] [data-pick="parent"]');
    const r4 = await L.overflowReport(page);
    check(r4.scrollWidth <= r4.vw + 1 && r4.offenders.length === 0, `${w}px: "Who's practising?" fits`, r4.offenders.slice(0, 5));
    check(r4.smallTargets.length === 0, `${w}px: picker tap targets at least 44px`, r4.smallTargets.slice(0, 6));
    await L.shot(page, `onboarding-picker-${w}`);
    check(errs(log).length === 0, `${w}px: no console errors`, errs(log));
    await browser.close();
  }
  // Desktop shots.
  const { browser, page } = await open(HOOK, { width: 1280, height: 800 });
  await guestOpen(page);
  await L.shot(page, "onboarding-search-1280");
  await page.click('.exam-option[data-exam="neet"]');
  await page.waitForSelector("#pfGuest");
  await L.shot(page, "onboarding-guest-neet-1280");
  await browser.close();
};

(async () => {
  let server = null;
  const names = Object.keys(scenarios).filter(want);
  if (names.some(n => n !== "unit") && !process.env.BASE_URL) {
    ({ server } = await RS.start({ port: PORT, compat: true }));
    BASE = `http://127.0.0.1:${PORT}/`;
    info("serving a Render-faithful build of this tree on " + BASE);
  }
  for (const n of names) {
    console.log("\n== " + n);
    try { await scenarios[n](); } catch (e) { check(false, n + " scenario ran to the end", e && e.stack ? e.stack.split("\n").filter((l, i) => i === 0 || /onboarding-test/.test(l)).join(" | ") : String(e)); }
  }
  if (server) server.close();
  process.exit(summary() ? 1 : 0);
})();
