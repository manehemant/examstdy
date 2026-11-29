#!/usr/bin/env node
/*
 * Auth email links on our own site (/auth/confirm/; supabase/templates/*.html,
 * auth-confirm.js, backend.js parseEmailLink / verifyEmailLink), in Chrome on
 * a Render-like build with the mock backend making links in the new format
 * (SATPREP_TEST_HOOK.authLinks = "confirm"), at 1280 and 360 px:
 *   - the templates: every link is {{ .SiteURL }}/auth/confirm/?token_hash=
 *     {{ .TokenHash }}&type=…&next={{ .RedirectTo }}, no image, script or
 *     supabase.co link, the privacy@ footer (tools/auth-email-templates.js);
 *   - parseEmailLink: types, a bad token, next encoded or not (its own query
 *     kept: the ad tags), another site's next falls back to the root;
 *   - sign-up from an exam path with ad tags: the link's next is that path with
 *     the tags; opening the page spends nothing (twice), the token leaves the
 *     address bar; the button confirms and lands there signed in, tags kept;
 *   - a used link: "expired or already used"; an incomplete link says so;
 *   - email sign-in link (magiclink) and password reset (recovery: lands on
 *     "Choose a new password", the new password works, the old one doesn't);
 *   - a parent's confirmation lands on the parent page;
 *   - the old format (?mocklink=) still signs in;
 *   - the confirm page at 360 px: no sideways scroll; no console errors.
 *   node tests/auth-confirm-test.js     (AUTHC_PORT, default 5747; never 5500)
 */
const path = require("path");
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
if (!process.env.SATPREP_MINOR_ACCOUNTS) process.env.SATPREP_MINOR_ACCOUNTS = "on";

const PORT = Number(process.env.AUTHC_PORT || 5747);
const BASE = `http://127.0.0.1:${PORT}/`;
const HOOK = { backend: "mock", authLinks: "confirm", features: { firstVisit: true, examSwitcher: true } };
const year = new Date().getFullYear();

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
async function mail(page, to, re, after = 0) {
  for (let i = 0; i < 40; i++) {
    const all = await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
    const m = all.filter(x => x.to === to && re.test(x.subject))[0];
    if (m && Date.parse(m.at) >= after) return m;
    await sleep(150);
  }
  return null;
}
const confirmState = (page) => page.waitForFunction(() => !!document.body.dataset.authConfirm, { timeout: 15000 }).then(() => page.evaluate(() => ({
  state: document.body.dataset.authConfirm, title: document.getElementById("acTitle").textContent, button: document.getElementById("acGo").hidden ? "" : document.getElementById("acGo").textContent,
  url: location.href })));
const press = async (page) => { await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 20000 }).catch(() => {}), page.click("#acGo")]); };
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));

(async () => {
  // ── The templates ──
  const T = require(path.join(L.ROOT, "tools", "auth-email-templates.js"));
  const { bad, body } = T.payload();
  check(bad.length === 0 && Object.keys(body).length === 12, "templates: six types, each linking to {{ .SiteURL }}/auth/confirm/ with {{ .TokenHash }} (reauthentication: the code), no image, script or supabase.co link, the privacy@ footer", bad);
  check(/type=signup&next=\{\{ \.RedirectTo \}\}/.test(body.mailer_templates_confirmation_content) && /type=recovery/.test(body.mailer_templates_recovery_content) && /type=magiclink/.test(body.mailer_templates_magic_link_content) &&
    /started signing up for ExamStdy, an exam-practice site/.test(body.mailer_templates_confirmation_content) && /If you didn't sign up, ignore this email/.test(body.mailer_templates_confirmation_content),
    "templates: the right type per email, the one-line reason and what to do if it wasn't you");

  const { server } = await RS.start({ port: PORT, compat: true });
  const { browser } = await L.launch({ autologin: false, exam: null });
  try {
    for (const [w, h] of [[1280, 800], [360, 740]]) {
      const tag = `[${w}]`;
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: w, height: h });
      const log = L.instrument(page);
      await page.evaluateOnNewDocument((hk) => { window.SATPREP_TEST_HOOK = hk; }, HOOK);

      // parseEmailLink
      await page.goto(BASE + "privacy.html", { waitUntil: "load" });
      await page.addScriptTag({ url: BASE + "config.js" }); await page.addScriptTag({ url: BASE + "consent.js" }); await page.addScriptTag({ url: BASE + "backend.js" });
      const P = await page.evaluate((b) => {
        const p = (s) => SATPREP_BACKEND.parseEmailLink(b + s);
        return {
          plain: p("auth/confirm/?token_hash=abcdef123456&type=signup&next=" + b + "upsc-pre/?utm_source=fb&utm_campaign=in-launch&utm_content=a-v1"),
          encoded: p("auth/confirm/?token_hash=abcdef123456&type=recovery&next=" + encodeURIComponent(b + "neet/?utm_source=ig")),
          evil: p("auth/confirm/?token_hash=abcdef123456&type=magiclink&next=https://evil.example/x"),
          none: p("auth/confirm/?token_hash=abcdef123456&type=email"),
          badType: p("auth/confirm/?token_hash=abcdef123456&type=admin&next=/"),
          badToken: p("auth/confirm/?token_hash=a%3Cb&type=signup&next=/"),
          // Tester B1 (2026-11-20): paths that read as another host ("//host") once used as a relative URL.
          tricks: ["/.//example.org/phish", b + "/example.org/phish", b.replace(/\/$/, "") + "//example.org/phish", b + "..//example.org/phish", "//example.org/phish",
            "/\\example.org/phish", "/%5C%5Cexample.org", "%2F%2Fexample.org%2Fphish", "https:%2F%2Fexample.org", "/./..//example.org", b + "%2F%2Fexample.org", "/\texample.org"]
            .map(n => { const r = p("auth/confirm/?token_hash=abcdef123456&type=magiclink&next=" + n); return { n, next: r && r.next, host: r && new URL(r.next, b).host }; }),
        };
      }, BASE);
      const host = new URL(BASE).host;
      check(P.tricks.every(t => t.host === host && /^\/(?![\/\\])/.test(t.next)), `${tag} parseEmailLink: no next that reads as another host ("//", "/\\", dot segments, encoded) gets through; they go to this site`, P.tricks.filter(t => t.host !== host || !/^\/(?![\/\\])/.test(t.next)));
      check(P.plain && P.plain.type === "signup" && P.plain.next === "/upsc-pre/?utm_source=fb&utm_campaign=in-launch&utm_content=a-v1" && P.encoded && P.encoded.next === "/neet/?utm_source=ig" &&
        P.evil && P.evil.next === "/" && P.none && P.none.next === "/" && P.badType === null && P.badToken === null,
        `${tag} parseEmailLink: next read whole (encoded or not, ad tags kept), another site's next goes to the root, bad type or token refused`, P);

      // Sign-up from an exam path with ad tags
      const EMAIL = `adult-${w}@example.com`;
      await page.goto(BASE + "upsc-pre/?utm_source=fb&utm_medium=paid&utm_campaign=in-launch-upsc-2612&utm_content=a-v1", { waitUntil: "networkidle0" });
      await page.waitForSelector('[data-guest-act="signup"]', { timeout: 30000 });
      await L.clickVisible(page, '#examHome:not([hidden]) [data-guest-act="signup"], #pfGuest [data-guest-act="signup"], #examPicker [data-guest-act="signup"]');
      await waitPanel(page, "signup");
      await fill(page, "signup", { email: EMAIL, password: "correct-horse-1", birthYear: year - 30, country: "IN" });
      await submit(page, "signup");
      await waitPanel(page, "check-email");
      const m1 = await mail(page, EMAIL, /Confirm your ExamStdy email/);
      const url1 = m1 && m1.links[0].url;
      check(!!url1 && new RegExp("^" + BASE.replace(/[.?]/g, "\\$&") + "auth/confirm/\\?backend=mock&token_hash=[0-9a-f]+&type=signup&next=" + BASE.replace(/[.?]/g, "\\$&") + "upsc-pre/\\?utm_source=fb&utm_campaign=in-launch-upsc-2612&utm_content=a-v1$").test(url1),
        `${tag} sign-up email: the link goes to /auth/confirm/ on our site, next is the exam path with the ad tags`, url1);
      await page.goto(url1, { waitUntil: "networkidle0" });
      let st = await confirmState(page);
      await page.goto(url1, { waitUntil: "networkidle0" });
      st = await confirmState(page);
      check(st.state === "ready" && st.title === "Confirm your email" && st.button === "Confirm my email" && !/token_hash/.test(st.url), `${tag} the confirm page: says what it is for, one button; opening it (twice) spends nothing; the token leaves the address bar`, st);
      check(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 0, `${tag} the confirm page: no sideways scroll`);
      await L.shot(page, `auth-confirm-${w}`);
      await press(page);
      check(await waitPanel(page, "app", 30000) && /\/upsc-pre\/\?utm_source=fb&utm_medium=paid|\/upsc-pre\/\?utm_source=fb/.test(page.url()), `${tag} the button confirms: signed in on the exam path, the ad tags still in the address`, page.url());
      // Used again
      await page.goto(url1, { waitUntil: "networkidle0" });
      await confirmState(page);
      await page.click("#acGo");
      await page.waitForFunction(() => document.body.dataset.authConfirm === "failed", { timeout: 15000 }).catch(() => {});
      st = await page.evaluate(() => ({ state: document.body.dataset.authConfirm, title: document.getElementById("acTitle").textContent, home: document.getElementById("acHome").getAttribute("href") }));
      check(st.state === "failed" && /expired or was already used/.test(st.title) && st.home.startsWith("/upsc-pre/"), `${tag} a used link: "expired or already used", with a way back`, st);
      await page.goto(BASE + "auth/confirm/?backend=mock&token_hash=x", { waitUntil: "networkidle0" });
      st = await confirmState(page);
      check(st.state === "failed" && /isn't complete/.test(st.title), `${tag} an incomplete link says so`, st);

      // Email sign-in link
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await page.evaluate(() => SATPREP_ACCOUNT.backend.signOut());
      const t0 = Date.now();
      await page.evaluate((e) => SATPREP_ACCOUNT.backend.signInWithMagicLink({ email: e }), EMAIL);
      const m2 = await mail(page, EMAIL, /sign-in link/, t0 - 1000);
      check(!!m2 && /type=magiclink&next=/.test(m2.links[0].url), `${tag} email sign-in link: type=magiclink on our site`, m2 && m2.links[0].url);
      await page.goto(m2.links[0].url, { waitUntil: "networkidle0" });
      st = await confirmState(page);
      check(st.button === "Sign in", `${tag} the sign-in link's page: "Sign in"`, st);
      await press(page);
      check(await waitPanel(page, "app", 30000), `${tag} signed in by the email link`);

      // A real token with a next that would leave the site: the button and the "Go to" link stay here (tester B1)
      await page.evaluate(() => SATPREP_ACCOUNT.backend.signOut());
      const tB = Date.now();
      await page.evaluate((e) => SATPREP_ACCOUNT.backend.signInWithMagicLink({ email: e }), EMAIL);
      const mB = await mail(page, EMAIL, /sign-in link/, tB - 1000);
      const evil = mB.links[0].url.replace(/&next=.*$/, "&next=/.//example.org/phish");
      await page.goto(evil, { waitUntil: "networkidle0" });
      await confirmState(page);
      const homeHref = await page.evaluate(() => document.getElementById("acHome").getAttribute("href"));
      await press(page);
      check(new URL(page.url()).host === new URL(BASE).host && homeHref === "/" && await waitPanel(page, "app", 30000), `${tag} a real link with next=/.//example.org: the button lands on this site (signed in), the "Go to" link is "/"`, { url: page.url(), homeHref });
      await page.goto(BASE + "auth/confirm/?backend=mock&token_hash=deadbeefdeadbeef&type=signup&next=" + encodeURIComponent(BASE.replace(/\/$/, "") + "//example.org/phish"), { waitUntil: "networkidle0" });
      await confirmState(page);
      await page.click("#acGo");
      await page.waitForFunction(() => document.body.dataset.authConfirm === "failed", { timeout: 15000 }).catch(() => {});
      const failHref = await page.evaluate(() => document.getElementById("acHome").getAttribute("href"));
      check(failHref === "/" && new URL(failHref, BASE).host === new URL(BASE).host, `${tag} an expired link with a host-like next: "Go to ExamStdy" points to this site`, failHref);
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await waitPanel(page, "app", 30000);

      // Password reset
      await page.evaluate(() => SATPREP_ACCOUNT.backend.signOut());
      const t1 = Date.now();
      await page.evaluate((e) => SATPREP_ACCOUNT.backend.requestPasswordReset(e), EMAIL);
      const m3 = await mail(page, EMAIL, /Reset your ExamStdy password/, t1 - 1000);
      check(!!m3 && /type=recovery&next=/.test(m3.links[0].url), `${tag} reset email: type=recovery on our site`, m3 && m3.links[0].url);
      await page.goto(m3.links[0].url, { waitUntil: "networkidle0" });
      st = await confirmState(page);
      check(st.button === "Choose a new password", `${tag} the reset link's page: "Choose a new password"`, st);
      await press(page);
      check(await waitPanel(page, "reset", 30000), `${tag} lands on "Choose a new password"`, page.url());
      await fill(page, "reset", { password: "new-horse-22", password2: "new-horse-22" });
      await submit(page, "reset");
      await sleep(800);
      const pw = await page.evaluate(async (e) => {
        const be = SATPREP_ACCOUNT.backend, out = {};
        await be.signOut();
        try { await be.signInWithPassword({ email: e, password: "correct-horse-1" }); out.old = "ok"; } catch (x) { out.old = x.code; }
        try { await be.signInWithPassword({ email: e, password: "new-horse-22" }); out.fresh = "ok"; } catch (x) { out.fresh = x.code; }
        return out;
      }, EMAIL);
      check(pw.old === "invalid-credentials" && pw.fresh === "ok", `${tag} the new password works, the old one doesn't`, pw);
      check(errs(log).length === 0, `${tag} no console errors`, errs(log));
      await ctx.close();
    }

    // A parent's confirmation lands on the parent page
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 1280, height: 800 });
      await page.evaluateOnNewDocument((hk) => { window.SATPREP_TEST_HOOK = hk; }, HOOK);
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await L.waitScreen(page, "examPicker");
      await page.click('#examPicker [data-guest-act="signup"]');
      await waitPanel(page, "signup");
      await fill(page, "signup", { birthYear: year - 15, country: "IN" });
      await submit(page, "signup");
      await waitPanel(page, "parent-needed");
      await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
      await waitPanel(page, "parent-signup");
      await fill(page, "parent-signup", { email: "parent-link@example.com", password: "parent-pass-1", birthYear: year - 40, country: "IN", agree: "true" });
      await submit(page, "parent-signup");
      await waitPanel(page, "check-email");
      const m = await mail(page, "parent-link@example.com", /Confirm your ExamStdy email/);
      check(!!m && /type=signup&next=http:\/\/127\.0\.0\.1:\d+\/$/.test(m.links[0].url), "parent sign-up: the link's next is the site root (no ad tags for parents)", m && m.links[0].url);
      await page.goto(m.links[0].url, { waitUntil: "networkidle0" });
      await confirmState(page);
      await press(page);
      check(await waitPanel(page, "parent", 30000), "the parent's confirmation lands on the parent page");
      await ctx.close();
    }

    // The old format still works
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } }; });
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await L.waitScreen(page, "examPicker");
      await page.evaluate(() => SATPREP_ACCOUNT.backend.signUp({ email: "oldlink@example.com", password: "correct-horse-1", birthYear: new Date().getFullYear() - 30, country: "GB" }));
      const m = await mail(page, "oldlink@example.com", /Confirm your ExamStdy email/);
      check(!!m && /mocklink=verify/.test(m.links[0].url), "without the new format: the old link (?mocklink=)", m && m.links[0].url);
      await page.goto(m.links[0].url, { waitUntil: "networkidle0" });
      check(await waitPanel(page, "app", 30000), "the old link format still signs in (switchover)");
      await ctx.close();
    }
  } catch (e) { check(false, "ran to the end", e.stack); }
  await browser.close(); server.close();
  process.exit(summary() ? 1 : 0);
})();
