#!/usr/bin/env node
/*
 * Tester round 3 (M0, 3b86d75): where Auth sends a visitor back (returnUrl()).
 * Real Chrome on a Render-like build, a fake supabase-js preset on window (no
 * network; every non-127.0.0.1 request aborted). On a loaded exam page the
 * address bar's path is changed with history.replaceState (same origin) to
 * each adversarial path, then signUp / resendVerification / signInWithOtp /
 * signInWithOAuth / resetPasswordForEmail / parent signUp args are read.
 *   node tests/route-server.js 5590 --compat &
 *   BASE_URL=http://127.0.0.1:5590/ node tests/m0-r3-return.js
 */
const L = require("./lib");
const { check, summary } = L;
const BASE = process.env.BASE_URL || "http://127.0.0.1:5590/";
const ORIGIN = new URL(BASE).origin;
const Y = new Date().getFullYear();
const Q = "utm_source=ig&utm_medium=paid&utm_campaign=in-launch-upsc-2612&utm_content=a-v1&fbclid=abc";
const TAGS = "?utm_source=ig&utm_campaign=in-launch-upsc-2612&utm_content=a-v1";

async function open(browser, o) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const log = L.instrument(page); log.blocked = [];
  await page.setRequestInterception(true);
  page.on("request", r => { const u = new URL(r.url()); if (u.hostname !== "127.0.0.1" && !/^(data|blob):/.test(u.protocol)) { log.blocked.push(r.url()); return r.abort(); } r.continue(); });
  await page.evaluateOnNewDocument((dnt, gpc, nocount, minor) => {
    window.SATPREP_TEST_HOOK = { features: { firstVisit: true, minorAccounts: !!minor } };
    if (dnt) Object.defineProperty(Navigator.prototype, "doNotTrack", { get: () => "1", configurable: true });
    if (gpc) Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true, configurable: true });
    if (nocount) { try { localStorage.setItem("examstdy.nocount", "1"); } catch (_) {} }
    const calls = window.__calls = { signUp: [], oauth: [], otp: [], resend: [], reset: [], invoke: [] };
    const cp = (a) => JSON.parse(JSON.stringify(a));
    const chain = () => { const c = { select() { return c; }, eq() { return c; }, order() { return c; }, limit() { return c; }, in() { return c; }, gte() { return c; }, lte() { return c; },
      maybeSingle: () => Promise.resolve({ data: null, error: null }), single: () => Promise.resolve({ data: null, error: null }), then(ok, bad) { return Promise.resolve({ data: [], error: null }).then(ok, bad); } }; return c; };
    const client = {
      auth: { onAuthStateChange() { return { data: { subscription: { unsubscribe() {} } } }; },
        getSession: async () => ({ data: { session: null }, error: null }), getUser: async () => ({ data: { user: null }, error: null }),
        signUp: async (a) => { calls.signUp.push(cp(a)); return { data: { session: null, user: null }, error: null }; },
        signInWithOAuth: async (a) => { calls.oauth.push(cp(a)); return { data: {}, error: null }; },
        signInWithOtp: async (a) => { calls.otp.push(cp(a)); return { data: {}, error: null }; },
        resend: async (a) => { calls.resend.push(cp(a)); return { data: {}, error: null }; },
        resetPasswordForEmail: async (e, a) => { calls.reset.push(cp(a || {})); return { data: {}, error: null }; },
        signOut: async () => ({ error: null }), startAutoRefresh() {}, stopAutoRefresh() {} },
      functions: { invoke: async (n, a) => { calls.invoke.push([n, cp((a && a.body) || null)]); return { data: { saved: true }, error: null }; } },
      from: chain, rpc: async () => ({ data: null, error: null }), channel() { return { on() { return this; }, subscribe() { return this; } }; }, removeChannel() {},
    };
    window.supabase = { createClient: () => client };
    let cfg;
    Object.defineProperty(window, "SATPREP_CONFIG", { configurable: true, get: () => cfg, set: (v) => { cfg = Object.assign({}, v, { SUPABASE_URL: "http://127.0.0.1:9", SUPABASE_ANON_KEY: "anon-test" }); } });
  }, !!o.dnt, !!o.gpc, !!o.nocount, !!o.minor);
  await page.setViewport({ width: 1280, height: 800 });
  return { ctx, page, log };
}

// Set the address bar's path (and query), then run every Auth call and return the addresses.
async function urlsAt(page, pathAndQuery, mutate) {
  return page.evaluate(async (pq, mutate, Y) => {
    for (const k of Object.keys(window.__calls)) window.__calls[k].length = 0;
    let err = null;
    try { history.replaceState(null, "", pq); } catch (e) { err = "replaceState: " + e.message; }
    const saved = window.EXAM_ROUTER;
    if (mutate === "no-router") window.EXAM_ROUTER = undefined;
    if (mutate === "router-throws") window.EXAM_ROUTER = Object.assign({}, saved, { parse() { throw new Error("x"); } });
    if (mutate === "router-evil") window.EXAM_ROUTER = Object.assign({}, saved, { pathFor: () => "//evil.example/", hasPath: () => true });
    const be = SATPREP_ACCOUNT.backend;
    const out = { href: location.href, err };
    try {
      await be.signUp({ email: "a@example.com", password: "longenough12", birthYear: Y - 25, country: "IN" });
      await be.resendVerification("a@example.com");
      await be.signInWithMagicLink({ email: "a@example.com" });
      await be.signInWithGoogle();
      await be.requestPasswordReset("a@example.com");
    } catch (e) { out.callErr = String(e && (e.code || e.message)); }
    const c = window.__calls;
    out.signUp = c.signUp[0] && c.signUp[0].options.emailRedirectTo;
    out.resend = c.resend[0] && c.resend[0].options.emailRedirectTo;
    out.otp = c.otp[0] && c.otp[0].options.emailRedirectTo;
    out.oauth = c.oauth[0] && c.oauth[0].options.redirectTo;
    out.reset = c.reset[0] && c.reset[0].redirectTo;
    out.meta = c.signUp[0] && c.signUp[0].options.data;
    window.EXAM_ROUTER = saved;
    return out;
  }, pathAndQuery, mutate || null, Y);
}

(async () => {
  const { browser } = await L.launch({ autologin: false, exam: null });
  try {
    const { page, log } = await open(browser, {});
    await page.goto(BASE + "upsc-pre/?" + Q, { waitUntil: "networkidle0" });
    const kind = await page.evaluate(() => SATPREP_ACCOUNT && SATPREP_ACCOUNT.backend && SATPREP_ACCOUNT.backend.kind);
    check(kind === "supabase", "fake supabase client in use", kind);
    const hasReset = await page.evaluate(() => typeof SATPREP_ACCOUNT.backend.requestPasswordReset);
    console.log("  resetPassword method:", hasReset);
    const R = ORIGIN + "/", U = ORIGIN + "/upsc-pre/";
    const cases = [
      // [label, path+query, expected base, mutate]
      ["exam path", "/upsc-pre/?" + Q, U],
      ["exam path index.html", "/upsc-pre/index.html?" + Q, U],
      ["exam deep path", "/upsc-pre/a/b/c.html?" + Q, U],
      ["alias /upsc/", "/upsc/?" + Q, U],
      ["alias /jee/", "/jee/?" + Q, ORIGIN + "/jee-main/"],
      ["alias /mpsc/x", "/mpsc/x?" + Q, ORIGIN + "/mpsc-pre/"],
      ["other exam /neet/", "/neet/?" + Q, ORIGIN + "/neet/"],
      ["jee-adv", "/jee-adv/?" + Q, ORIGIN + "/jee-adv/"],
      ["no-path exam /sat/", "/sat/?" + Q, R],
      ["no-path exam /gre/", "/gre/?" + Q, R],
      ["root", "/?" + Q, R],
      ["root index.html", "/index.html?" + Q, R],
      ["unknown path", "/nope/?" + Q, R],
      ["upper case", "/UPSC-PRE/?" + Q, R],
      ["dot-dot (normalised)", "/upsc-pre/../evil?" + Q, R],
      ["encoded dot-dot", "/upsc-pre%2F..%2Fevil/?" + Q, R],
      ["encoded slashes", "/%2F%2Fevil.com/?" + Q, R],
      ["backslash", "/\\evil.com/?" + Q, R],
      ["double slash path", "//upsc-pre/?" + Q, null],
      ["__proto__", "/__proto__/?" + Q, R],
      ["constructor", "/constructor/?" + Q, R],
      ["hasOwnProperty", "/hasOwnProperty/?" + Q, R],
      ["encoded exam name", "/upsc%2Dpre/?" + Q, R],
      ["lang prefix /hi/upsc-pre/", "/hi/upsc-pre/?" + Q, ORIGIN + "/hi/upsc-pre/"],
      ["lang root /hi/", "/hi/?" + Q, R],
      ["router not loaded", "/upsc-pre/?" + Q, R, "no-router"],
      ["router throws", "/upsc-pre/?" + Q, R, "router-throws"],
    ];
    const results = [];
    for (const [label, pq, base, mut] of cases) {
      const r = await urlsAt(page, pq, mut);
      results.push([label, r]);
      const all = [r.signUp, r.resend, r.otp, r.oauth];
      const sameHost = all.every(u => u && new URL(u).origin === ORIGIN);
      check(sameHost, `${label}: every return address on ${ORIGIN}`, { href: r.href, all, err: r.err || r.callErr });
      if (base) {
        const want = base + TAGS;
        check(all.every(u => u === want), `${label}: confirmation, resend, email link and Google all -> ${want.replace(ORIGIN, "")}`, { href: r.href, all });
      } else {
        console.log("  INFO", label, r.href, all);
      }
      if (r.reset !== undefined) check(r.reset === R, `${label}: password reset -> root`, r.reset);
    }
    // The router is page-controlled; even if its pathFor returned a protocol-relative URL:
    {
      const r = await urlsAt(page, "/upsc-pre/?" + Q, "router-evil");
      console.log("  INFO router-evil (hostile pathFor; not reachable by a visitor):", r.oauth);
    }
    // Hostile tag values: host can't move; what passes through?
    {
      const r = await urlsAt(page, "/upsc-pre/?utm_source=" + encodeURIComponent("https://evil.example/") + "&utm_campaign=" + encodeURIComponent("john.doe@example.com") + "&utm_content=" + encodeURIComponent("#x&y=1"));
      check([r.signUp, r.otp, r.oauth].every(u => new URL(u).origin === ORIGIN && new URL(u).pathname === "/upsc-pre/"), "hostile tag values: host and path unchanged", [r.oauth]);
      const passes = /john\.doe/.test(decodeURIComponent(r.oauth || "")) || /evil\.example/.test(decodeURIComponent(r.oauth || ""));
      check(!passes, "non-whitelisted tag values are dropped before going into the return address (privacy: 'Anything that isn't a recognised source ... is dropped')", { oauth: r.oauth, signUp: r.signUp, meta: r.meta });
    }
    await page.close();

    // Opt-outs on the exam path: exam path, no tags.
    for (const [name, o] of [["dnt", { dnt: true }], ["gpc", { gpc: true }], ["nocount", { nocount: true }]]) {
      const x = await open(browser, o);
      await x.page.goto(BASE + "upsc-pre/?" + Q, { waitUntil: "networkidle0" });
      const r = await urlsAt(x.page, "/upsc-pre/?" + Q);
      const all = [r.signUp, r.resend, r.otp, r.oauth];
      check(all.every(u => u === U), `opt-out ${name}: every return address is ${U} with no tags`, all);
      check(!r.meta || !Object.keys(r.meta).some(k => /^acq_/.test(k)), `opt-out ${name}: no acq_ in sign-up data`, r.meta);
      const a2 = await urlsAt(x.page, "/upsc/?" + Q);
      check([a2.oauth, a2.otp].every(u => u === U), `opt-out ${name}: alias -> ${U} with no tags`, [a2.oauth]);
      await x.ctx.close();
    }
    // Parent sign-up (minor accounts on) -> root.
    {
      const x = await open(browser, { minor: true });
      await x.page.goto(BASE + "upsc-pre/?" + Q, { waitUntil: "networkidle0" });
      const r = await x.page.evaluate(async (Y) => {
        try { await SATPREP_ACCOUNT.backend.signUpParent({ email: "p@example.com", password: "longenough12", birthYear: Y - 40, country: "IN" }); } catch (e) { return { err: String(e && (e.code || e.message)) }; }
        const s = window.__calls.signUp[0]; return { to: s && s.options.emailRedirectTo, data: s && s.options.data };
      }, Y);
      check(r.to === R, "parent sign-up confirmation -> root (not the exam path, no tags)", r);
      check(r.data && !Object.keys(r.data).some(k => /^acq_/.test(k)), "parent sign-up: no acq_ in data", r.data);
      await x.ctx.close();
    }
    check(log.errors.length === 0, "no page errors on the probe page", log.errors);
  } finally {
    await browser.close();
  }
  summary();
})().catch(e => { console.error(e); process.exit(1); });
