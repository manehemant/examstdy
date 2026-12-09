#!/usr/bin/env node
/*
 * Age entry unlock (owner, 2026-11-19), in Chrome on a Render-like build with
 * the mock backend (minor accounts on, as in production):
 *   - no device lock: an old "satprep:age-entry" is removed on load and never
 *     written again; since one-step sign-up (2026-11-29) no birth year is asked
 *     at all, and Settings has no Birth year field for any account;
 *   - an email that already has an account: no second account and no email;
 *     the sign-in form says "You already have an account with this email",
 *     with the email filled in and "Forgot password?" (which carries it);
 *   - Settings has no birth-year control (scholar-polish-2, from msse-polish-2;
 *     its Edit box and year picker were removed): a stored year shows only in
 *     the account line ("born <year>"), with no age wording; the backend still
 *     refuses an under-18 year, in neutral words ("To change your birth year,
 *     email privacy@..."), and a change made through it is in the data
 *     download; at 360 px no sideways scroll;
 *   - the parent page: the parent's birth year, Edit, Save; an under-18 year is
 *     refused by the backend.
 *   node tests/age-unlock-test.js     (AGE_PORT, default 5745; never 5500)
 */
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
if (!process.env.SATPREP_MINOR_ACCOUNTS) process.env.SATPREP_MINOR_ACCOUNTS = "on";

const PORT = Number(process.env.AGE_PORT || 5745);
const BASE = `http://127.0.0.1:${PORT}/`;
const HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } };
const year = new Date().getFullYear();
// backend.js MINOR_YEAR_TEXT (the server's own exception text still names the age: not shown).
const PRIVACY_LINE = "To change your birth year, email privacy@examstdy.com.";

const waitPanel = (page, name, timeout = 15000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "parent") return auth.hidden && !document.getElementById("parentMain").hidden && !!document.querySelector("#parentHome .parent-intro");
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden;
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, { timeout }, name).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    // One-step sign-up (landing release, 2026-11-29): the sign-up panel has no birth year, country or grade.
    if (panel === "signup" && ["birthYear", "country", "grade"].includes(name)) continue;
    await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => {
      if (el.type === "checkbox") el.checked = val === "true"; else el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(v));
  }
};
const submit = (page, panel) => page.click(`[data-panel="${panel}"] button[type=submit]`);
const outbox = (page) => page.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
async function mailLink(page, to, re) {
  for (let i = 0; i < 40; i++) { const m = (await outbox(page)).find(x => x.to === to && re.test(x.subject)); if (m) return m; await sleep(150); }
  return null;
}
async function startSignUp(page) {
  await page.click('#examPicker [data-guest-act="signup"], #examHome:not([hidden]) [data-guest-act="signup"]');
  return waitPanel(page, "signup");
}
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

(async () => {
  const { server } = await RS.start({ port: PORT, compat: true });
  const { browser } = await L.launch({ autologin: false, exam: null });
  try {
    // ── 1. No device lock ──
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    const log = L.instrument(page);
    // English chosen (the site opens in Marathi since 2026-12-08): this suite checks the English wording.
    await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; try { localStorage.setItem("examstdy.lang", "en"); } catch (_) {} if (!sessionStorage.getItem("seeded")) { sessionStorage.setItem("seeded", "1"); localStorage.setItem("satprep:age-entry", JSON.stringify({ y: new Date().getFullYear() - 12, c: "US" })); } }, HOOK);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await L.waitScreen(page, "examPicker");
    check(await page.evaluate(() => localStorage.getItem("satprep:age-entry")) === null, "an old device age entry (satprep:age-entry) is removed on load");
    // One-step sign-up (2026-11-29): no birth year on the sign-up screen, so no age entry at all.
    check(await startSignUp(page), "Sign up opens the one-step sign-up");
    check(!(await page.$('[data-panel="signup"] [name="birthYear"]')) && await page.evaluate(() => localStorage.getItem("satprep:age-entry")) === null, "no birth year asked, nothing about age kept on the device");
    const EMAIL = "adult-age@example.com";
    await fill(page, "signup", { email: EMAIL, password: "correct-horse-1" });
    await submit(page, "signup");
    check(await waitPanel(page, "check-email"), "the adult signs up (check your email)");
    const m = await mailLink(page, EMAIL, /Confirm your ExamStdy email/);
    await page.goto(m.links[0].url, { waitUntil: "networkidle0" });
    check(await waitPanel(page, "app", 30000), "confirmed and signed in");

    // ── 2. The same email again: no second account ──
    await page.evaluate(() => SATPREP_ACCOUNT.backend.signOut());
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await page.waitForFunction(() => document.body.dataset.screen === "auth" || !document.getElementById("examPicker").hidden, { timeout: 20000 }).catch(() => {});
    const mailsBefore = (await outbox(page)).filter(x => x.to === EMAIL).length;
    // From wherever the page is: the sign-up form via the age step.
    await page.evaluate(() => { const b = document.querySelector('#examPicker:not([hidden]) [data-guest-act="signup"]') || document.querySelector('[data-panel="signin"] [data-go="signup"]'); b.click(); });
    await waitPanel(page, "signup");
    await fill(page, "signup", { email: EMAIL, password: "another-pass-2", birthYear: year - 30, country: "IN" });
    await submit(page, "signup");
    const onSignin = await waitPanel(page, "signin");
    const signin = await page.evaluate(() => ({ note: document.querySelector('[data-panel="signin"] [data-note]').textContent, email: document.querySelector('[data-panel="signin"] [name=email]').value,
      forgot: !!document.querySelector('[data-panel="signin"] [data-go="forgot"]') }));
    const mailsAfter = (await outbox(page)).filter(x => x.to === EMAIL).length;
    check(onSignin && /You already have an account with this email/.test(signin.note) && signin.email === EMAIL && signin.forgot && mailsAfter === mailsBefore,
      "the same email again: the sign-in form says 'You already have an account with this email', email filled in, Forgot password offered, no email sent", { signin, mailsBefore, mailsAfter });
    await page.click('[data-panel="signin"] [data-go="forgot"]');
    await waitPanel(page, "forgot");
    check(await page.$eval('[data-panel="forgot"] [name=email]', e => e.value) === EMAIL, "Forgot password? carries the email over");
    const pwStill = await page.evaluate(async (e) => { try { await SATPREP_ACCOUNT.backend.signInWithPassword({ email: e, password: "another-pass-2" }); return "changed"; } catch (x) { return x.code; } }, EMAIL);
    check(pwStill === "invalid-credentials", "the second sign-up changed nothing (its password doesn't sign in)", pwStill);
    await page.evaluate((e) => SATPREP_ACCOUNT.backend.signInWithPassword({ email: e, password: "correct-horse-1" }), EMAIL);
    await page.click('[data-panel="forgot"] [data-go="signin"]').catch(() => {});
    // The usual line, in the parents' wording since 2026-12-08 (core/i18n.js site(): every exam on offer is a parents' exam).
    const usual = await page.evaluate(() => document.querySelector('[data-panel="signin"] [data-note]').textContent);
    check(["Sign in to pick up where you left off.", "Sign in to carry on with your child's practice."].includes(usual), "opening Sign in normally shows the usual line again", usual);

    // ── 3. Settings: no birth-year control (scholar-polish-2; compliance N1/N4 of 654bdb64) ──
    // Settings had a "Birth year: <year> [Edit]" box with a year picker and an under-18 error line;
    // it is gone (owner: no age or birth-year prompts, no 18+ wording). Its checks here (edit, save,
    // the under-18 line on the page, the picker at 360 px) are replaced by: nothing to edit, a
    // stored year only in the account line, and the backend's neutral words.
    const settingsAge = (p) => p.evaluate(() => {
      const s = document.getElementById("settingsDialog");
      const text = s ? s.innerText : "";
      return { control: !!document.getElementById("acctBirth") || !!document.querySelector("#acctBirthEdit, #acctBirthSelect, #acctBirthForm"),
        yearPicker: [...document.querySelectorAll("[data-account-only] select")].length, birthWords: /Birth year/i.test(text), age: /under 18|18\+|18 or older/i.test(text),
        meta: document.getElementById("acctMeta").textContent };
    });
    // An account without a birth year (one-step sign-up): nothing about a birth year at all.
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await waitPanel(page, "app", 30000);
    await page.evaluate(() => document.getElementById("settingsBtn").click());
    await sleep(500);
    const s0 = await settingsAge(page);
    check(!s0.control && !s0.yearPicker && !s0.birthWords && !s0.age && !/born/.test(s0.meta), "Settings, no birth year on the account: no birth-year control, picker or wording", s0);
    // An account that already holds a year (made before 2026-11-29): one, in the mock.
    await page.evaluate((y) => new Promise((res) => {
      const rq = indexedDB.open("satprep-mock", 1);
      rq.onsuccess = () => { const st = rq.result.transaction("kv", "readwrite").objectStore("kv"); const g = st.get("db");
        g.onsuccess = () => { const db = g.result; for (const id of Object.keys(db.users)) if (db.users[id].email === "adult-age@example.com") Object.assign(db.profiles[id], { birthYear: y, country: "IN" }); st.put(db, "db").onsuccess = () => res(); }; };
    }), year - 30);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await waitPanel(page, "app", 30000);
    await page.evaluate(() => document.getElementById("settingsBtn").click());
    await page.waitForFunction(() => /born/.test(document.getElementById("acctMeta").textContent), { timeout: 10000 }).catch(() => {});
    const s1 = await settingsAge(page);
    check(!s1.control && !s1.yearPicker && !s1.birthWords && !s1.age && s1.meta.includes("born " + (year - 30)), "Settings, a stored birth year: shown read-only in the account line (\"born <year>\"); no Edit, picker or age wording", s1);
    // The backend call stays (the parent page's); a refused year gets neutral words, no age.
    const api = await page.evaluate(async (y) => { try { await SATPREP_ACCOUNT.backend.updateMyBirthYear(y); return "saved"; } catch (e) { return e.code + ": " + e.message; } }, year - 12);
    check(api === "minor-year: " + PRIVACY_LINE && !/18/.test(api), "the backend still refuses an under-18 year (minor-year), in neutral words: \"" + PRIVACY_LINE + "\"", api);
    const ok = await page.evaluate(async (y) => { try { return (await SATPREP_ACCOUNT.backend.updateMyBirthYear(y)).birthYear; } catch (e) { return e.code; } }, year - 35);
    const exp = await page.evaluate(async () => (await SATPREP_ACCOUNT.backend.exportMyData()).birth_year_changes);
    check(ok === year - 35 && Array.isArray(exp) && exp.length === 1 && exp[0].old_year === year - 30 && exp[0].new_year === year - 35 && !!exp[0].changed_at, "a change through the backend is in the data download (old, new, when)", { ok, exp });
    await page.setViewport({ width: 360, height: 740 });
    await sleep(300);
    check(await overflow(page) <= 0, "Settings, account part at 360 px: no sideways scroll", await overflow(page));
    await L.shot(page, "age-unlock-settings-360");
    await page.setViewport({ width: 1280, height: 800 });
    check(errs(log).length === 0, "no console errors (student)", errs(log));
    await page.close();

    // ── 4. A parent's birth year ──
    const ctx = await browser.createBrowserContext();
    const pp = await ctx.newPage();
    await pp.setViewport({ width: 1280, height: 800 });
    const plog = L.instrument(pp);
    await pp.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; try { localStorage.setItem("examstdy.lang", "en"); } catch (_) {} }, HOOK);
    await pp.goto(BASE, { waitUntil: "networkidle0" });
    await L.waitScreen(pp, "examPicker");
    // A parent account made before (no screen reaches the parent sign-up since 2026-11-29): through the backend.
    const PEMAIL = "parent-age@example.com";
    await pp.evaluate((e, y) => SATPREP_ACCOUNT.backend.signUpParent({ email: e, password: "parent-pass-1", birthYear: y, country: "IN" }), PEMAIL, year - 40);
    const pm = await mailLink(pp, PEMAIL, /Confirm your ExamStdy email/);
    await pp.goto(pm.links[0].url, { waitUntil: "networkidle0" });
    check(await waitPanel(pp, "parent", 30000), "a parent signs up and opens the parent page");
    check(/Birth year:\s*\d{4}/.test(await pp.$eval(".ph-account", e => e.textContent)) && await pp.$eval("[data-ph-birth]", e => e.textContent) === String(year - 40), "parent page: the parent's birth year with Edit");
    await pp.click('[data-ph="birth-open"]');
    await pp.waitForSelector('[data-ph-form="birth"]');
    const opts = await pp.$$eval('[data-ph-form="birth"] option', o => o.map(x => Number(x.value)));
    await pp.select('[data-ph-form="birth"] select', String(year - 42));
    await pp.click('[data-ph-form="birth"] button[type=submit]');
    await pp.waitForFunction(() => /Your birth year is saved/.test(document.querySelector(".ph-account").textContent), { timeout: 10000 }).catch(() => {});
    const pb = await pp.evaluate(() => ({ text: document.querySelector(".ph-account").textContent, year: (document.querySelector("[data-ph-birth]") || {}).textContent }));
    check(/Your birth year is saved/.test(pb.text) && pb.year === String(year - 42) && Math.max(...opts) === year - 19, "parent page: a new adult year saved and shown (only adult years offered)", { year: pb.year, max: Math.max(...opts) });
    const papi = await pp.evaluate(async (y) => { try { await SATPREP_ACCOUNT.backend.updateMyBirthYear(y); return "saved"; } catch (e) { return e.code; } }, year - 16);
    check(papi === "minor-year", "a parent's under-18 year is refused by the backend", papi);
    check(errs(plog).length === 0, "no console errors (parent)", errs(plog));
    await ctx.close();
  } catch (e) { check(false, "ran to the end", e.stack); }
  await browser.close(); server.close();
  process.exit(summary() ? 1 : 0);
})();
