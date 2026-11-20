#!/usr/bin/env node
/*
 * Tester probe for "hide the two-step sign-in reminder" (admin.js renderMfa, 9784931).
 * admin.html on a Render-like build with the mock backend, plus a fake "server
 * mode": window.SATPREP_BACKEND is wrapped so choose() says "supabase" and
 * createAdmin() returns the mock admin backend with a fake session and fake MFA
 * (sessionUserId, isAdmin, signIn, signOut, mfaStatus, mfaVerify). State lives in
 * localStorage "__fakeServer": { signedIn, admin, enrolled, aal, mfa: "ok"|"throw"|"none" }.
 * The valid two-step code is 123456; the password is "pw".
 *
 * Scenarios at 1280x800 and 360x740: server + unenrolled (signed in already),
 * server + sign-in form + unenrolled, server + enrolled (code prompt, wrong
 * code, right code), mfaStatus throws / missing, sign-out, all 9 tabs, and
 * mock (device) mode. #admMfa must stay hidden everywhere.
 *   node tests/admin-no-mfa-probe.js [--dir <public dir>] [--expect-card]
 *   (--expect-card: the base build, where the unenrolled server admin sees the card)
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const RS = require("./route-server");

const argv = process.argv.slice(2);
const DIR = argv.includes("--dir") ? argv[argv.indexOf("--dir") + 1] : null;
const EXPECT_CARD = argv.includes("--expect-card");
const PORT = Number(process.env.PROBE_PORT || 5596);
const SHOTDIR = process.env.PROBE_SHOTS || path.join(L.SHOTS, "admin-no-mfa");
const FIXTURE_SRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-stats-fixture.js"), "utf8");
const BATCH_SRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-batches-fixture.js"), "utf8");
const OPS_SRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-ops-issues-fixture.js"), "utf8");
const VIEWS = ["traffic", "money", "campaigns", "practice", "feedback", "accounts", "content", "approvals", "deploys"];
const cleanLog = (log) => log.errors.concat(log.console.filter(m => !/Desmos|desmos|apple-mobile-web-app-capable/.test(m)), log.failed.filter(f => !/favicon|desmos/i.test(f)));

const FAKE = `(() => {
  const KEY = "__fakeServer";
  const st = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (_) { return null; } };
  const save = (s) => localStorage.setItem(KEY, JSON.stringify(s));
  window.__fakeLog = [];
  let real;
  Object.defineProperty(window, "SATPREP_BACKEND", { configurable: true, get() { return real; }, set(v) {
    if (!st()) { real = v; return; }
    const err = (code) => { const e = new Error(code); e.code = code; return e; };
    real = Object.assign({}, v, {
      choose: () => Object.assign({}, v.choose(), { kind: "supabase", demo: false }),
      createAdmin: () => {
        const m = v.create();
        return new Proxy(m, { get(t, k) {
          const s = st();
          if (k === "sessionUserId") return async () => (st().signedIn ? "fake-admin" : null);
          if (k === "isAdmin") return async () => !!st().admin;
          if (k === "signIn") return async ({ email, password }) => { window.__fakeLog.push("signIn"); if (password !== "pw") throw err("invalid-credentials"); const x = st(); x.signedIn = true; x.aal = "aal1"; save(x); };
          if (k === "signOut") return async () => { window.__fakeLog.push("signOut"); const x = st(); x.signedIn = false; x.aal = "aal1"; save(x); };
          if (k === "mfaStatus") return s.mfa === "none" ? undefined : async () => { window.__fakeLog.push("mfaStatus"); const x = st(); if (x.mfa === "throw") throw err("network");
            return { enrolled: !!x.enrolled, factorId: x.enrolled ? "f1" : null, current: x.aal || "aal1", next: x.enrolled ? "aal2" : "aal1" }; };
          if (k === "mfaVerify") return async (id, code) => { window.__fakeLog.push("mfaVerify:" + code); if (id !== "f1" || code !== "123456") throw err("mfa-invalid"); const x = st(); x.aal = "aal2"; save(x); };
          if (k === "mfaEnroll") return async () => { window.__fakeLog.push("mfaEnroll"); return { factorId: "f1", qr: "", secret: "S" }; };
          const val = t[k]; return typeof val === "function" ? val.bind(t) : val;
        } });
      },
    });
  } });
})();`;

const injectHook = (page) => page.evaluateOnNewDocument(FIXTURE_SRC + ";\n" + BATCH_SRC + ";\n" + OPS_SRC + `;
  window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { adminStats: (n, a) => ADMIN_FIXTURE(n, a), adminBatches: ADMIN_BATCHES(), adminOpsIssues: ADMIN_OPS_ISSUES() });
  window.SATPREP_TEST_HOOK.track = { sink: () => {} };
  ${FAKE}`);

const snap = (page) => page.evaluate(() => {
  const vis = (id) => { const e = document.getElementById(id); return !!e && !e.hidden && !e.closest("[hidden]") && e.getClientRects().length > 0; };
  return {
    mfaCard: vis("admMfa"), mfaHiddenAttr: document.getElementById("admMfa").hidden,
    mfaTextOnPage: /Set up two-step sign-in/.test(document.body.innerText),
    body: vis("admBody"), signIn: vis("admSignIn"), codeRow: vis("admCodeRow"), emailRow: vis("admSignInForm") && !document.querySelector("#admSignInForm [name=email]").closest("label").hidden,
    signOut: vis("admSignOut"), who: document.getElementById("admWho").textContent, gate: document.getElementById("admGate").hidden ? "" : document.getElementById("admGate").textContent,
    msg: document.getElementById("admSignInMsg").hidden ? "" : document.getElementById("admSignInMsg").textContent,
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    log: window.__fakeLog.slice(),
  };
});
const waitFor = (page, fn, t = 20000) => page.waitForFunction(fn, { timeout: t }).catch(() => null);
const bodyReady = (page) => waitFor(page, () => document.body.dataset.ready === "1");
const signInShown = (page) => waitFor(page, () => !document.getElementById("admSignIn").hidden);

async function setFake(page, s) { await page.evaluate((x) => { if (x) localStorage.setItem("__fakeServer", JSON.stringify(x)); else localStorage.removeItem("__fakeServer"); }, s); }

(async () => {
  fs.mkdirSync(SHOTDIR, { recursive: true });
  const PUB = DIR || RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  const BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 800 }, hook: { persist: true } });
  try {
    const page = await browser.newPage();
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
    await page.evaluate(() => { localStorage.setItem("examstdy.admin", "1"); return SATPREP_ACCOUNT.backend.mockGrantAdmin(); });
    const src = await page.evaluate(() => fetch("admin.html").then(r => r.text()).then(t => (t.match(/admin\.js\?v=\d+/) || [""])[0]));
    info("build serves " + src);

    for (const vp of [{ width: 1280, height: 800 }, { width: 360, height: 740 }]) {
      const tag = vp.width + "x" + vp.height;
      const adm = await browser.newPage();
      await adm.setViewport(vp);
      const log = L.instrument(adm);
      adm._dialogAction = "accept";
      await injectHook(adm);
      await adm.goto(BASE + "admin.html", { waitUntil: "load" });

      // 1. Server mode, already signed in, admin, no factor enrolled.
      await setFake(adm, { signedIn: true, admin: true, enrolled: false, aal: "aal1", mfa: "ok" });
      await adm.reload({ waitUntil: "load" });
      await bodyReady(adm);
      let s = await snap(adm);
      await adm.screenshot({ path: path.join(SHOTDIR, `server-unenrolled-${tag}.png`), fullPage: false });
      if (EXPECT_CARD) check(s.body && s.mfaCard, `[${tag}] base build: server + unenrolled admin SEES the card (fixture reaches the old code path)`, s);
      else check(s.body && !s.mfaCard && s.mfaHiddenAttr && !s.mfaTextOnPage && s.signOut && /in this tab only\.$/.test(s.who) && s.log.includes("mfaStatus") && s.sw <= s.cw,
        `[${tag}] server + unenrolled admin: dashboard open, card hidden, sign-out shown, who-line plain, no sideways scroll`, s);
      if (EXPECT_CARD) { await adm.close(); continue; }

      // All tabs in server mode: render, card stays hidden.
      for (const v of VIEWS) {
        await adm.click(`#admTabs [data-view="${v}"]`);
        await sleep(v === "content" || v === "approvals" || v === "deploys" ? 900 : 500);
        const r = await adm.evaluate((v) => { const p = document.getElementById("view-" + v); const t = p ? p.innerText : "";
          return { shown: !!p && !p.hidden, len: t.trim().length, bad: (t.match(/\bNaN\b|\bundefined\b|\[object/g) || []), mfa: !document.getElementById("admMfa").hidden, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }; }, v);
        check(r.shown && r.len > 20 && !r.bad.length && !r.mfa && r.sw <= r.cw, `[${tag}] server tab ${v}: renders, no bad tokens, card hidden, no sideways scroll`, r);
        if (v === "traffic" || v === "money" || v === "approvals") await adm.screenshot({ path: path.join(SHOTDIR, `server-${v}-${tag}.png`) });
      }
      await adm.click(`#admTabs [data-view="traffic"]`);

      // Sign out → sign-in form (email + password), card hidden.
      await adm.click("#admSignOut");
      await signInShown(adm);
      s = await snap(adm);
      check(s.signIn && !s.body && s.emailRow && !s.codeRow && !s.mfaCard && /Signed out/.test(s.msg) && s.log.includes("signOut"), `[${tag}] sign-out: sign-in form with email/password, "Signed out" message, card hidden`, s);
      await adm.screenshot({ path: path.join(SHOTDIR, `signed-out-${tag}.png`) });

      // Wrong password, then right password → unenrolled → dashboard, card hidden.
      await adm.type("#admSignInForm [name=email]", "admin@example.com");
      await adm.type("#admSignInForm [name=password]", "nope");
      await adm.click("#admSignInForm button[type=submit]");
      await waitFor(adm, () => /didn't work/.test(document.getElementById("admSignInMsg").textContent));
      s = await snap(adm);
      check(s.signIn && /email and password didn't work/.test(s.msg) && !s.mfaCard, `[${tag}] wrong password: message, still on sign-in`, s.msg);
      await adm.evaluate(() => { document.querySelector("#admSignInForm [name=password]").value = ""; });
      await adm.type("#admSignInForm [name=password]", "pw");
      await adm.evaluate(() => { document.body.dataset.ready = ""; });
      await adm.click("#admSignInForm button[type=submit]");
      await bodyReady(adm);
      s = await snap(adm);
      check(s.body && !s.signIn && !s.mfaCard && s.signOut && /in this tab only\.$/.test(s.who), `[${tag}] sign-in with password, unenrolled: dashboard opens, card hidden`, s);

      // 2. Enrolled factor, aal1 session → code prompt on load.
      await setFake(adm, { signedIn: true, admin: true, enrolled: true, aal: "aal1", mfa: "ok" });
      await adm.reload({ waitUntil: "load" });
      await signInShown(adm);
      await sleep(300);
      s = await snap(adm);
      const focus = await adm.evaluate(() => document.activeElement && document.activeElement.name);
      check(s.signIn && s.codeRow && !s.emailRow && !s.body && !s.mfaCard && /6-digit code/.test(s.msg) && focus === "code", `[${tag}] enrolled admin on aal1: code prompt only (no email/password), focused, card hidden`, { s, focus });
      await adm.screenshot({ path: path.join(SHOTDIR, `code-prompt-${tag}.png`) });
      await adm.type("#admSignInForm [name=code]", "000000");
      await adm.click("#admSignInForm button[type=submit]");
      await waitFor(adm, () => /code didn't work/.test(document.getElementById("admSignInMsg").textContent));
      s = await snap(adm);
      check(s.signIn && s.codeRow && /That code didn't work/.test(s.msg) && !s.body, `[${tag}] wrong code: "That code didn't work", still on the code prompt`, s.msg);
      await adm.evaluate(() => { document.querySelector("#admSignInForm [name=code]").value = ""; document.body.dataset.ready = ""; });
      await adm.type("#admSignInForm [name=code]", "123456");
      // Double-submit: a second click while the first is in flight.
      await Promise.all([adm.click("#admSignInForm button[type=submit]"), adm.click("#admSignInForm button[type=submit]").catch(() => {})]);
      await bodyReady(adm);
      await sleep(500);
      s = await snap(adm);
      check(s.body && !s.signIn && !s.mfaCard && /with two-step sign-in\.$/.test(s.who) && s.log.includes("mfaVerify:123456"), `[${tag}] right code: dashboard opens, "with two-step sign-in", card hidden`, s);

      // Enrolled + already aal2 → straight in.
      await adm.reload({ waitUntil: "load" });
      await bodyReady(adm);
      s = await snap(adm);
      check(s.body && !s.signIn && !s.mfaCard && /with two-step sign-in\.$/.test(s.who), `[${tag}] reload on aal2: straight into the dashboard, card hidden`, s);

      // 3. mfaStatus throws / is missing → dashboard, card hidden.
      for (const mode of ["throw", "none"]) {
        await setFake(adm, { signedIn: true, admin: true, enrolled: false, aal: "aal1", mfa: mode });
        await adm.reload({ waitUntil: "load" });
        await bodyReady(adm);
        s = await snap(adm);
        check(s.body && !s.mfaCard && !s.signIn, `[${tag}] mfaStatus ${mode === "throw" ? "throws" : "missing"}: dashboard opens, card hidden`, s);
      }

      // 4. Not an admin → gate, then fresh not-signed-in → sign-in form.
      await setFake(adm, { signedIn: true, admin: false, enrolled: false, aal: "aal1", mfa: "ok" });
      await adm.reload({ waitUntil: "load" });
      await waitFor(adm, () => !document.getElementById("admGate").hidden);
      s = await snap(adm);
      check(!s.body && s.gate && !s.mfaCard, `[${tag}] signed-in non-admin: gate message, no dashboard, no card`, s.gate);
      await setFake(adm, { signedIn: false, admin: true, enrolled: false, aal: "aal1", mfa: "ok" });
      await adm.reload({ waitUntil: "load" });
      await signInShown(adm);
      s = await snap(adm);
      check(s.signIn && s.emailRow && !s.codeRow && !s.mfaCard, `[${tag}] signed out on load: sign-in form, card hidden`, s);

      // 5. Mock (device) mode.
      await setFake(adm, null);
      await adm.reload({ waitUntil: "load" });
      await bodyReady(adm);
      s = await snap(adm);
      check(s.body && !s.mfaCard && !s.signOut && /Local view/.test(s.gate), `[${tag}] mock mode: local view, card hidden, no sign-out`, s);
      await adm.screenshot({ path: path.join(SHOTDIR, `mock-${tag}.png`) });

      const errs = cleanLog(log);
      check(errs.length === 0, `[${tag}] no console errors, page errors or failed requests`, errs.slice(0, 8));
      await adm.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
