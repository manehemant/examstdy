#!/usr/bin/env node
/*
 * The one-screen sign-up (release funnel-2, 2026-12-13; owner, 2026-12-12: Khan
 * Academy's one-screen sign-up, Marathi first, for the parent). On a Render-like
 * build (tests/route-server.js, SIGNUP_ONESCREEN_PORT, default 5767) with the
 * in-browser mock backend, except `realbackend` (a fake supabase-js preset on
 * window: no network, nothing but 127.0.0.1 is requested).
 *
 *   screen      at 360, 390 and 1366 wide, in English and in Marathi: the consent
 *               line (box, Terms and Privacy notice links) first, then "Continue
 *               with Google" and "Continue with Facebook" (no Microsoft, no Apple),
 *               "Or sign up with email", email, password, "Sign up"; nothing about
 *               age, birth year, country or grade; no 18+, adult-only, easy,
 *               downplaying or "official" wording; no sideways scroll; buttons are
 *               44px or taller; terms.html loads and is linked from the line
 *   inapp       Instagram on Android and Facebook on iPhone: Facebook leads and is
 *               on top, no Google button (it would only fail), the short hint
 *               "Open in Chrome to use Google" (Android: an intent:// link back to
 *               this address; iPhone: the three dots) ; in desktop Chrome Google
 *               leads, Facebook under it, no hint
 *   gate        the box not ticked: Google, Facebook and Sign up all stop with the
 *               message, no account is made, nothing is sent; ticking it clears the
 *               message and lets them through
 *   noconfirm   "Confirm email" off (SATPREP_TEST_HOOK.confirmEmail === false, as
 *               Supabase answers with a session): the parent is signed in at once,
 *               no "check your email", no email sent, and the question they were
 *               on opens answered (their choice marked)
 *   confirmon   Auth still answers with no session: a plain message (the account is
 *               made, one last step, look in Spam) with Send it again and the
 *               other-browser button, not a dead end; the link still works
 *   facebook    Facebook through the mock account chooser signs in with provider
 *               facebook and opens the question; the sign-up count says value 3
 *   terms       terms.html: Marathi first (the same examstdy.lang choice as the other
 *               pages), English one tap away, six matching sections, no banned wording,
 *               privacy@examstdy.com, no sideways scroll at 360 and 1366
 *   realbackend the real backend's calls with a fake supabase-js: signInWithOAuth
 *               provider facebook (scopes email) and redirectTo this exam path with
 *               ?q= and qa=; Facebook only when Auth says the provider is on;
 *               a failed provider return (#error=...) puts the message on the
 *               sign-up screen and takes it out of the address, keeping ?q=
 *   node tests/signup-onescreen-test.js [scenario...]
 */
const L = require("./lib");
const RS = require("./route-server");
const { check, info, sleep } = L;
const PORT = Number(process.env.SIGNUP_ONESCREEN_PORT || 5767);
const BASE = "http://127.0.0.1:" + PORT + "/";
const PASS = "onescreen-pass-12";
const QID = "hs8k43xuyy", LINK = "upsc-pre/?q=" + QID + "&utm_source=fb&utm_campaign=upsc-pyq&utm_content=dynasties";
const UA = {
  igAndroid: "Mozilla/5.0 (Linux; Android 13; Redmi Note 12 Build/TKQ1.221114.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.6723.107 Mobile Safari/537.36 Instagram 356.0.0.41.101 Android (33/13; 440dpi; 1080x2400; Xiaomi; Redmi Note 12; tapas; qcom; en_IN; 654321)",
  fbIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/490.0.0.35.109;FBBV/663283962;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/18.1;FBSS/3;FBID/phone;FBLC/en_GB;FBOP/5;FBRV/0]",
};
const BAD_WORDS = /18\+|\b18 (and|or) (over|older)\b|adults? only|for adults|early practice|so far|coming soon|more (are )?being added|not covered|limited coverage|\beasy\b|official|birth year|born in|\bage\b/i;
const VIEWPORTS = [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 1366, height: 768 }];

const waitPanel = (page, name, timeout = 20000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && !!self.WORKSPACE;
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, { timeout }, name).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => {
      el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(v));
  }
};
const tick = (page, on = true) => page.$eval('[data-panel="signup"] [name="agree"]', (el, v) => { if (el.checked !== v) el.click(); }, on);
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email|ERR_FAILED|net::|404/.test(c)));
const outbox = (page) => page.evaluate(() => SATPREP_ACCOUNT.backend.outbox()).catch(() => []);
const activePanel = (page) => page.evaluate(() => ([...document.querySelectorAll("#authScreen [data-panel]")].find(p => !p.hidden) || {}).dataset.panel || null);
const mockUsers = (page) => page.evaluate(() => new Promise((res) => {
  const r = indexedDB.open("satprep-mock", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("db"); t.onsuccess = () => res(Object.keys((t.result || {}).users || {}).length); t.onerror = () => res(-1); };
  r.onerror = () => res(-1);
}));

async function newPage(ctx, { viewport, ua, hook, lang } = {}) {
  const page = await ctx.newPage();
  const log = L.instrument(page);
  log.blocked = [];
  await page.setRequestInterception(true);
  page.on("request", r => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && !/^(data|blob):/.test(u.protocol)) { log.blocked.push(r.url()); return r.abort(); }
    r.continue();
  });
  if (ua) await page.setUserAgent(ua);
  await page.evaluateOnNewDocument((h, lg) => {
    window.__noAutoConsent = true; // this suite tests the consent box itself (tests/lib.js instrument() ticks it for the others)
    window.SATPREP_TEST_HOOK = Object.assign({ backend: "mock", paused: false, features: { firstVisit: true } }, h || {});
    // The sink keeps its list in sessionStorage: a sign-in restarts the page, and the counts sent before it must survive.
    window.SATPREP_TEST_HOOK.track = { sink: (e) => { try { const a = JSON.parse(sessionStorage.getItem("__ev") || "[]"); a.push(e); sessionStorage.setItem("__ev", JSON.stringify(a)); } catch (_) {} } };
    if (lg) { try { localStorage.setItem("examstdy.lang", lg); } catch (_) {} }
  }, hook || null, lang || null);
  await page.setViewport(viewport || { width: 1280, height: 900 });
  return { page, log };
}
async function landed(page, link) {
  await page.goto(BASE + (link || LINK), { waitUntil: "networkidle0" });
  return page.waitForSelector("#lpCard", { timeout: 30000 }).then(() => true).catch(() => false);
}
async function openSignup(page, choice) {
  if (choice !== undefined) await page.$eval(`#lpCard [data-lp-opt="${choice}"]`, b => b.click());
  await page.click('#lpTop [data-guest-act="signup"]');
  return waitPanel(page, "signup");
}
// What the sign-up screen shows, top to bottom.
const look = (page) => page.evaluate(() => {
  const p = document.querySelector('#authScreen [data-panel="signup"]');
  const vis = (el) => !!el && !el.closest("[hidden]") && el.getClientRects().length > 0;
  const box = (el) => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), h: Math.round(r.height), w: Math.round(r.width), left: Math.round(r.left), right: Math.round(r.right) }; };
  const items = {
    consent: p.querySelector(".auth-consent"), google: p.querySelector('[data-act="google"]'), facebook: p.querySelector('[data-act="facebook"]'),
    or: p.querySelector(".auth-or"), email: p.querySelector('[name="email"]'), password: p.querySelector('[name="password"]'), submit: p.querySelector('button[type="submit"]'),
  };
  const out = {};
  for (const [k, el] of Object.entries(items)) out[k] = vis(el) ? box(el) : null;
  return {
    pos: out,
    order: Object.entries(out).filter(([, v]) => v).sort((a, b) => a[1].top - b[1].top).map(([k]) => k),
    fields: [...p.querySelectorAll("input, select")].filter(vis).map(el => el.name),
    googleText: vis(items.google) ? items.google.textContent.trim() : null, facebookText: vis(items.facebook) ? items.facebook.textContent.trim() : null,
    orText: vis(items.or) ? items.or.textContent.trim() : null, submitText: items.submit.textContent.trim(),
    consentText: items.consent.innerText.trim(),
    links: [...items.consent.querySelectorAll("a")].map(a => ({ text: a.textContent.trim(), href: a.getAttribute("href"), target: a.target })),
    help: vis(p.querySelector("[data-inapp-help]")) ? p.querySelector("[data-inapp-help]").innerText.trim() : null,
    android: (() => { const a = p.querySelector("[data-inapp-android]"); return vis(a) ? a.getAttribute("href") : null; })(),
    ios: vis(p.querySelector("[data-inapp-ios]")),
    text: document.getElementById("authScreen").innerText,
    scroll: document.documentElement.scrollWidth <= innerWidth, sw: document.documentElement.scrollWidth, iw: innerWidth,
    inside: [items.consent, items.google, items.facebook, items.email, items.password, items.submit].filter(vis).every(el => el.getBoundingClientRect().right <= innerWidth + 0.5 && el.getBoundingClientRect().left >= -0.5),
    microsoft: /microsoft/i.test(p.innerHTML), apple: /\bapple\b/i.test(p.innerHTML),
    gisScript: !!document.querySelector('script[src*="accounts.google.com"]'),
  };
});

const scenarios = {};

scenarios.screen = async (browser) => {
  for (const lang of ["en", "mr"]) {
    for (const vp of VIEWPORTS) {
      const tag = `${vp.width}px ${lang === "mr" ? "Marathi" : "English"}`;
      const ctx = await browser.createBrowserContext();
      const { page, log } = await newPage(ctx, { viewport: vp, lang: lang === "mr" ? "mr" : null });
      check(await landed(page), `${tag}: the question link draws`);
      check(await openSignup(page), `${tag}: Sign up opens the sign-up screen`);
      await sleep(300);
      const s = await look(page);
      check(s.order.join() === "consent,google,facebook,or,email,password,submit", `${tag}: top to bottom: the consent line, Google, Facebook, "or sign up with email", email, password, the button`, s.order);
      check(s.fields.join() === "agree,email,password", `${tag}: the only inputs are the box, email and password (no age, birth year, country or grade)`, s.fields);
      check(s.links.length === 2 && s.links[0].href === "terms.html" && s.links[1].href === "privacy.html" && s.links.every(l => l.target === "_blank"), `${tag}: the consent line links the Terms and the Privacy notice (new tab)`, s.links);
      if (lang === "en") {
        check(s.googleText === "Continue with Google" && s.facebookText === "Continue with Facebook" && s.orText === "Or sign up with email" && s.submitText === "Sign up", `${tag}: the buttons read Continue with Google / Continue with Facebook / Or sign up with email / Sign up`, [s.googleText, s.facebookText, s.orText, s.submitText]);
        check(/I agree to the Terms and the Privacy notice, as the parent or guardian signing up\./.test(s.consentText), `${tag}: the consent line says it is the parent or guardian agreeing`, s.consentText);
      } else {
        const deva = (t) => /[ऀ-ॿ]/.test(t);
        check(deva(s.googleText || "") === false || /Google/.test(s.googleText), `${tag}: Google's button keeps its name`, s.googleText);
        check(deva(s.facebookText) && /Facebook/.test(s.facebookText) && deva(s.orText) && deva(s.submitText) && deva(s.consentText), `${tag}: the Facebook button, the "or" line, the Sign up button and the consent line are in Marathi`, [s.facebookText, s.orText, s.submitText, s.consentText]);
        check(/मी अटी आणि गोपनीयता सूचना यांना, नोंदणी करणारे पालक म्हणून, सहमत आहे\./.test(s.consentText.replace(/\s+/g, " ")), `${tag}: the consent line reads as one Marathi sentence with the links in it`, s.consentText);
      }
      check(!s.microsoft && !s.apple, `${tag}: no Microsoft or Apple button`);
      check(!BAD_WORDS.test(s.text), `${tag}: no 18+, adults-only, easy, downplaying, age or "official" wording`, (BAD_WORDS.exec(s.text) || [])[0]);
      check(s.scroll && s.inside, `${tag}: no sideways scroll; every control inside the screen`, { sw: s.sw, iw: s.iw, pos: s.pos });
      check(["google", "facebook", "submit"].every(k => s.pos[k].h >= 44), `${tag}: the big buttons are 44px or taller`, [s.pos.google.h, s.pos.facebook.h, s.pos.submit.h]);
      info(`${tag}: the Sign up button's bottom is at ${s.pos.submit.top + s.pos.submit.h}px of a ${vp.height}px screen`);
      check(errs(log).length === 0 && log.blocked.length === 0, `${tag}: no page errors, nothing outside 127.0.0.1`, errs(log).concat(log.blocked).slice(0, 3));
      await ctx.close();
    }
  }
  // The Terms page the line links to (its Marathi and English texts: scenario "terms").
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx, { viewport: { width: 360, height: 740 } });
  const res = await page.goto(BASE + "terms.html", { waitUntil: "load" });
  check(res.status() === 200 && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "terms.html: loads (200), no sideways scroll at 360");
  check(errs(log).length === 0, "terms.html: no page errors", errs(log).slice(0, 3));
  await ctx.close();
};

// terms.html in Marathi (first, for parents) and English, one tap apart, the same choice (examstdy.lang) as every other page.
scenarios.terms = async (browser) => {
  const shown = (page) => page.evaluate(() => {
    const blocks = [...document.querySelectorAll("div.tx[lang]")];
    const on = blocks.filter((e) => e.getClientRects().length > 0);
    return {
      htmlLang: document.documentElement.lang, stored: (() => { try { return localStorage.getItem("examstdy.lang"); } catch (_) { return null; } })(),
      visibleLangs: on.map((b) => b.lang), h1: on[0] ? on[0].querySelector("h1").textContent : "", text: document.querySelector(".policy").innerText,
      h2s: blocks.map((b) => b.querySelectorAll("h2").length), brand: [...document.querySelectorAll("[data-brand]")].every((e) => !!e.textContent),
      mail: [...document.querySelectorAll("[data-operator]")].every((e) => /^privacy@examstdy\.com$/.test(e.textContent)),
      pressed: [...document.querySelectorAll(".lang-switch [data-lang-set]")].map((b) => b.dataset.langSet + ":" + b.getAttribute("aria-pressed")).join(),
      sw: document.documentElement.scrollWidth, iw: innerWidth,
      switchBox: (() => { const r = document.querySelector(".lang-switch").getBoundingClientRect(); return r.right <= innerWidth + 0.5 && r.left >= -0.5; })(),
      all: document.querySelector(".policy").textContent,
    };
  });
  for (const vp of [{ width: 360, height: 740 }, { width: 1366, height: 768 }]) {
    const tag = vp.width + "px";
    const ctx = await browser.createBrowserContext();
    const { page, log } = await newPage(ctx, { viewport: vp, hook: { paused: true } });
    await page.goto(BASE + "terms.html", { waitUntil: "load" });
    let t = await shown(page);
    check(t.htmlLang === "mr" && t.visibleLangs.join() === "mr" && t.h1 === "अटी" && t.pressed === "mr:true,en:false", tag + ": terms.html opens in Marathi by default (only the Marathi text shows, मराठी is pressed)", t);
    check(/[ऀ-ॿ]/.test(t.text) && !/The law|Who signs up/.test(t.text), tag + ": the Marathi page shows no English body text", t.text.slice(0, 120));
    check(t.h2s.length === 2 && t.h2s[0] === t.h2s[1] && t.h2s[0] === 6, tag + ": Marathi and English have the same six sections", t.h2s);
    check(t.brand && t.mail, tag + ": the brand and privacy@examstdy.com are filled in", { brand: t.brand, mail: t.mail });
    check(t.sw <= t.iw && t.switchBox, tag + ": Marathi: no sideways scroll, the language switch is inside the screen", { sw: t.sw, iw: t.iw });
    await page.click('.lang-switch [data-lang-set="en"]');
    await sleep(200);
    t = await shown(page);
    check(t.htmlLang === "en" && t.visibleLangs.join() === "en" && t.h1 === "Terms" && t.stored === "en" && t.pressed === "mr:false,en:true" && /Who signs up/.test(t.text), tag + ": the English button shows the English text and saves examstdy.lang=en", t);
    check(t.sw <= t.iw && t.switchBox, tag + ": English: no sideways scroll", { sw: t.sw, iw: t.iw });
    await page.reload({ waitUntil: "load" });
    t = await shown(page);
    check(t.htmlLang === "en" && t.h1 === "Terms", tag + ": the choice survives a reload (the site's one language choice)", t);
    await page.click('.lang-switch [data-lang-set="mr"]');
    await sleep(200);
    t = await shown(page);
    check(t.htmlLang === "mr" && t.h1 === "अटी" && t.stored === "mr", tag + ": and back to Marathi", t);
    // Wording rules, on both texts whether shown or not.
    const all = t.all.replace(/Last updated/i, "");
    check(!BAD_WORDS.test(all) && !/\b(rank|ranks|guarantee)\b/i.test(all) && !/१८\s*\+|प्रौढ|अधिकृत|ऑफिशियल|ऑफिशिअल/.test(all), tag + ": both texts: no 18+, adult-only, age, official, rank or guarantee wording", (BAD_WORDS.exec(all) || [])[0]);
    check(/parent or guardian/.test(all) && /पालक/.test(all) && /Privacy notice/.test(all) && /गोपनीयता सूचना/.test(all) && !/founder|संस्थापक/i.test(all), tag + ": both texts address the parent, link the Privacy notice and name no founder");
    check(errs(log).length === 0 && log.blocked.length === 0, tag + ": no page errors, nothing outside 127.0.0.1", errs(log).concat(log.blocked).slice(0, 3));
    await ctx.close();
  }
  // A saved English choice opens English at once.
  const ctx = await browser.createBrowserContext();
  const { page } = await newPage(ctx, { lang: "en", hook: { paused: true } });
  await page.goto(BASE + "terms.html", { waitUntil: "load" });
  const t = await shown(page);
  check(t.htmlLang === "en" && t.h1 === "Terms", "a visitor who chose English sees the English terms first", t);
  await ctx.close();
};

scenarios.inapp = async (browser) => {
  for (const [tag, vp, ua] of [["Instagram, Android, 360", { width: 360, height: 740 }, UA.igAndroid], ["Facebook, iPhone, 390", { width: 390, height: 844 }, UA.fbIos]]) {
    const ctx = await browser.createBrowserContext();
    const { page, log } = await newPage(ctx, { viewport: vp, ua });
    check(await landed(page), `${tag}: the question link draws`);
    check(await openSignup(page), `${tag}: the sign-up screen`);
    const s = await look(page);
    check(s.order[0] === "consent" && s.order[1] === "facebook" && !s.pos.google && s.googleText === null, `${tag}: Facebook leads (right under the consent line), and there is no Google button (Google refuses these browsers)`, s.order);
    check(/Open in Chrome to use Google/.test(s.help || "") === (ua === UA.igAndroid) && (ua === UA.igAndroid ? true : s.ios), `${tag}: the Google hint is the short one for this phone`, s.help);
    if (ua === UA.igAndroid) {
      const want = "intent://127.0.0.1:" + PORT + "/" + LINK + "#Intent;scheme=http;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(BASE + LINK) + ";end";
      check(s.help === "Open in Chrome to use Google" && s.android === want, `${tag}: "Open in Chrome to use Google" is a link to this same address in Chrome (?q= and the ad tags kept)`, { help: s.help, android: s.android });
    } else {
      check(/^To use Google, tap •••/.test(s.help) && /Open in external browser/.test(s.help), `${tag}: "To use Google, tap ••• at the top, then Open in external browser."`, s.help);
    }
    check(!s.gisScript && !log.requests.some(u => /accounts\.google\.com/.test(u)), `${tag}: nothing loaded from Google`);
    check(s.pos.facebook.h >= 44 && s.scroll && s.inside, `${tag}: the Facebook button is big, nothing sideways`, s.pos.facebook);
    const bg = await page.$eval('[data-panel="signup"] [data-act="facebook"]', el => getComputedStyle(el).backgroundColor);
    check(bg === "rgb(24, 119, 242)", `${tag}: Facebook is the one filled button there`, bg);
    check(errs(log).length === 0, `${tag}: no page errors`, errs(log).slice(0, 3));
    await ctx.close();
  }
  // Marathi, in the Instagram browser: the hint is in Marathi too.
  {
    const ctx = await browser.createBrowserContext();
    const { page } = await newPage(ctx, { viewport: { width: 360, height: 740 }, ua: UA.igAndroid, lang: "mr" });
    await landed(page);
    await openSignup(page);
    const s = await look(page);
    check(s.help === "Google वापरण्यासाठी Chrome मध्ये उघडा" && /Facebook/.test(s.facebookText), "inapp (Marathi): the hint reads in Marathi, Facebook still leads", s.help);
    await ctx.close();
  }
  // Desktop Chrome: Google first, Facebook under it, no hint.
  {
    const ctx = await browser.createBrowserContext();
    const { page } = await newPage(ctx);
    await landed(page);
    await openSignup(page);
    const s = await look(page);
    check(s.order.join() === "consent,google,facebook,or,email,password,submit" && s.help === null, "desktop Chrome: Google, then Facebook, no in-app hint", s.order);
    await ctx.close();
  }
};

scenarios.gate = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx, { viewport: { width: 360, height: 740 } });
  await landed(page);
  await openSignup(page, 2);
  await page.evaluate(() => { window.__idt = 0; SATPREP_ACCOUNT.backend.signInWithIdToken = async () => { window.__idt++; }; });
  const msg = () => page.$eval('[data-panel="signup"] [data-error]', el => (el.hidden ? "" : el.textContent));
  for (const act of ["google", "facebook"]) {
    await page.click(`[data-panel="signup"] [data-act="${act}"]`);
    await sleep(250);
    check(await activePanel(page) === "signup" && /Tick the box to agree to the Terms and the Privacy notice\./.test(await msg()), `gate: ${act} with the box not ticked stays on sign-up and says what to do`, { at: await activePanel(page), msg: await msg() });
  }
  await fill(page, "signup", { email: "gate@example.com", password: PASS });
  await page.click('[data-panel="signup"] button[type=submit]');
  await sleep(300);
  check(await activePanel(page) === "signup" && /Tick the box/.test(await msg()) && await mockUsers(page) <= 0 && (await outbox(page)).length === 0, "gate: Sign up with the box not ticked makes no account and sends no email", { users: await mockUsers(page) });
  await page.evaluate(() => SATPREP_ACCOUNT.testGisCredential("header.payload.sig"));
  await sleep(250);
  check(await page.evaluate(() => window.__idt) === 0, "gate: Google's own callback is refused while the box is not ticked (no ID token sent to Auth)");
  await tick(page);
  check(await msg() === "", "gate: ticking the box clears the message");
  await page.click('[data-panel="signup"] [data-act="facebook"]');
  check(await waitPanel(page, "google-mock", 5000), "gate: with the box ticked, Facebook goes on");
  const ev = await page.evaluate(() => JSON.parse(sessionStorage.getItem("__ev") || "[]").map(e => e.type + ":" + (e.value === undefined ? "" : e.value)));
  check(ev.includes("signup_error:4"), "gate: the not-ticked press is counted once as signup_error value 4 (a bare count)", ev);
  check(errs(log).length === 0, "gate: no page errors", errs(log).slice(0, 3));
  await ctx.close();
};

const quiz = (page) => page.evaluate(() => {
  const s = window.RUNNER && RUNNER.state();
  const fb = document.getElementById("pfFeedback");
  return { link: !!(s && s.spec.link), ids: s ? s.questions.map(q => q._id) : [],
    opts: [...document.querySelectorAll("#pfOptions .option")].map(b => (b.classList.contains("correct") ? "right" : b.classList.contains("wrong") ? "wrong" : "")),
    feedback: fb && !fb.hidden ? fb.innerText : "" };
});
const answered = (page) => page.waitForFunction(() => window.RUNNER && RUNNER.state() && RUNNER.state().spec.link && !document.getElementById("pfFeedback").hidden, { timeout: 30000 }).then(() => true).catch(() => false);

scenarios.noconfirm = async (browser) => {
  for (const [tag, vp, ua] of [["360 Instagram", { width: 360, height: 740 }, UA.igAndroid], ["1366 desktop", { width: 1366, height: 768 }, null]]) {
    const ctx = await browser.createBrowserContext();
    const { page, log } = await newPage(ctx, { viewport: vp, ua, hook: { confirmEmail: false } });
    await landed(page);
    await openSignup(page, 2);
    await tick(page);
    await fill(page, "signup", { email: "noconfirm-" + tag.slice(0, 3) + "@example.com", password: PASS });
    await page.click('[data-panel="signup"] button[type=submit]');
    check(await waitPanel(page, "app", 30000), `noconfirm (${tag}): signed in at once, no "check your email"`);
    check(await answered(page), `noconfirm (${tag}): the question they were on opens answered`);
    const q = await quiz(page);
    check(q.link && q.ids[0] === "gs:" + QID && q.opts[2] === "wrong" && q.opts[3] === "right", `noconfirm (${tag}): their choice C marked wrong, D (the key) right`, q.opts);
    check((await outbox(page)).length === 0, `noconfirm (${tag}): no email was sent`, await outbox(page));
    const ev = await page.evaluate(() => JSON.parse(sessionStorage.getItem("__ev") || "[]").map(e => e.type + (e.value === undefined ? "" : ":" + e.value)));
    check(ev.includes("signup_created:1") || ev.includes("signup_created"), `noconfirm (${tag}): the sign-up is counted as created`, ev);
    check(errs(log).length === 0 && log.blocked.length === 0, `noconfirm (${tag}): no page errors`, errs(log).concat(log.blocked).slice(0, 3));
    await ctx.close();
  }
};

scenarios.confirmon = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx, { viewport: { width: 360, height: 740 }, ua: UA.igAndroid });
  await landed(page);
  await openSignup(page, 1);
  await tick(page);
  await fill(page, "signup", { email: "confirmon@example.com", password: PASS });
  await page.click('[data-panel="signup"] button[type=submit]');
  check(await waitPanel(page, "check-email"), "confirmon: Auth gave no session: the check-your-email screen");
  const c = await page.evaluate(() => {
    const p = document.querySelector('[data-panel="check-email"]');
    const vis = (el) => !!el && !el.closest("[hidden]") && el.getClientRects().length > 0;
    return { text: p.querySelector("[data-check-text]").textContent, resend: vis(p.querySelector('[data-act="resend-verify"]')), elsewhere: vis(p.querySelector('[data-act="confirmed-elsewhere"]')), back: vis(p.querySelector('[data-go="signin"]')) };
  });
  check(/^Your account is made\. One last step: open the link we sent to confirmon@example\.com, then you're in\. No email\? Look in Spam, or tap “Send it again”\.$/.test(c.text), "confirmon: it says plainly what happened and what to do", c.text);
  check(c.resend && c.elsewhere && c.back, "confirmon: Send it again, the other-browser button and a way back are all there (not a dead end)", c);
  const m = (await outbox(page)).find(x => x.to === "confirmon@example.com" && /Confirm your/.test(x.subject));
  check(!!m && /[?&]q=hs8k43xuyy/.test(m.links[0].url) && /[?&]qa=1/.test(m.links[0].url), "confirmon: the confirmation link still carries the question and the choice back", m && m.links[0].url);
  check(errs(log).length === 0, "confirmon: no page errors", errs(log).slice(0, 3));
  await ctx.close();
};

scenarios.facebook = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx, { viewport: { width: 360, height: 740 }, ua: UA.igAndroid });
  await landed(page);
  await openSignup(page, 0);
  await tick(page);
  await page.click('[data-panel="signup"] [data-act="facebook"]');
  check(await waitPanel(page, "google-mock"), "facebook: the mock account chooser opens");
  check(await page.$eval('[data-panel="google-mock"] [data-mock-provider]', el => el.textContent) === "Facebook (mock)", "facebook: it says Facebook");
  await fill(page, "google-mock", { email: "fb-parent@example.com" });
  await page.click('[data-panel="google-mock"] button[type=submit]');
  check(await waitPanel(page, "app", 30000), "facebook: signed in");
  check(await answered(page), "facebook: the question they were on opens answered");
  const u = await page.evaluate(() => SATPREP_ACCOUNT.backend.currentUser().then(x => ({ provider: x.provider, email: x.email })));
  check(u.provider === "facebook" && u.email === "fb-parent@example.com", "facebook: the account's provider is facebook", u);
  const ev = await page.evaluate(() => JSON.parse(sessionStorage.getItem("__ev") || "[]").map(e => e.type + (e.value === undefined ? "" : ":" + e.value)));
  check(ev.includes("signup_created:3"), "facebook: counted as a sign-up by Facebook (signup_created value 3)", ev);
  check(errs(log).length === 0, "facebook: no page errors", errs(log).slice(0, 3));
  await ctx.close();
};

// The real backend (backend.js createSupabase) with a fake supabase-js, as tests/m0-r3-return.js does.
async function realPage(browser, { ua, providers, hook } = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const log = L.instrument(page); log.blocked = [];
  await page.setRequestInterception(true);
  page.on("request", r => {
    const u = new URL(r.url());
    // Auth's public settings (which providers are on); the page asks with an apikey header, so a preflight comes first.
    // (The fake project URL is on this server's own origin, under /sb, so the page's CSP lets it ask.)
    if (u.pathname === "/sb/auth/v1/settings") return r.respond({ status: 200, contentType: "application/json", body: JSON.stringify({ external: providers }) });
    if (u.hostname !== "127.0.0.1" && !/^(data|blob):/.test(u.protocol)) { log.blocked.push(r.url()); return r.abort(); }
    r.continue();
  });
  if (ua) await page.setUserAgent(ua);
  await page.evaluateOnNewDocument((projectUrl) => {
    window.__noAutoConsent = true;
    window.SATPREP_TEST_HOOK = { features: { firstVisit: true }, paused: false };
    const calls = window.__calls = { signUp: [], oauth: [] };
    const cp = (a) => JSON.parse(JSON.stringify(a));
    const chain = () => { const c = { select() { return c; }, eq() { return c; }, order() { return c; }, limit() { return c; }, in() { return c; }, gte() { return c; }, lte() { return c; },
      maybeSingle: () => Promise.resolve({ data: null, error: null }), single: () => Promise.resolve({ data: null, error: null }), then(ok, bad) { return Promise.resolve({ data: [], error: null }).then(ok, bad); } }; return c; };
    const client = {
      auth: { onAuthStateChange() { return { data: { subscription: { unsubscribe() {} } } }; },
        getSession: async () => ({ data: { session: null }, error: null }), getUser: async () => ({ data: { user: null }, error: null }),
        signUp: async (a) => { calls.signUp.push(cp(a)); return { data: { session: null, user: { id: "u1", identities: [{}] } }, error: null }; },
        signInWithOAuth: async (a) => { calls.oauth.push(cp(a)); return { data: {}, error: null }; },
        signOut: async () => ({ error: null }), startAutoRefresh() {}, stopAutoRefresh() {} },
      functions: { invoke: async () => ({ data: { saved: true }, error: null }) },
      from: chain, rpc: async () => ({ data: null, error: null }), channel() { return { on() { return this; }, subscribe() { return this; } }; }, removeChannel() {},
    };
    window.supabase = { createClient: () => client };
    let cfg;
    Object.defineProperty(window, "SATPREP_CONFIG", { configurable: true, get: () => cfg, set: (v) => { cfg = Object.assign({}, v, { SUPABASE_URL: projectUrl, SUPABASE_ANON_KEY: "anon-test" }); } });
  }, BASE + "sb");
  await page.setViewport({ width: 360, height: 740 });
  return { ctx, page, log };
}

scenarios.realbackend = async (browser) => {
  // Facebook on in Auth, in the Instagram browser: Facebook leads; the redirect is the exam path and question.
  {
    const { ctx, page, log } = await realPage(browser, { ua: UA.igAndroid, providers: { google: true, facebook: true, email: true } });
    check(await landed(page), "realbackend: the question link draws");
    const kind = await page.evaluate(() => SATPREP_ACCOUNT.backend.kind);
    check(kind === "supabase", "realbackend: the Supabase backend is in use (fake client)", kind);
    await openSignup(page, 2);
    await sleep(400);
    const s = await look(page);
    check(s.order[1] === "facebook" && !s.pos.google && /Open in Chrome to use Google/.test(s.help || ""), "realbackend (Facebook on): in the Instagram browser Facebook leads, Google is only the hint", { order: s.order, help: s.help });
    await page.click('[data-panel="signup"] [data-act="facebook"]');
    await sleep(300);
    check(await page.evaluate(() => window.__calls.oauth.length) === 0 && /Tick the box/.test(await page.$eval('[data-panel="signup"] [data-error]', e => e.textContent)), "realbackend: Facebook with the box not ticked calls nothing");
    await tick(page);
    await page.click('[data-panel="signup"] [data-act="facebook"]');
    await sleep(300);
    const o = await page.evaluate(() => window.__calls.oauth);
    const to = o[0] && new URL(o[0].options.redirectTo);
    check(o.length === 1 && o[0].provider === "facebook" && o[0].options.scopes === "email" && to && to.pathname === "/upsc-pre/" && to.searchParams.get("q") === QID && to.searchParams.get("qa") === "2" && to.origin === new URL(BASE).origin,
      "realbackend: signInWithOAuth provider facebook (email permission), redirectTo this exam path with ?q= and the choice (qa=2)", o);
    // The email form, with Auth answering no session: the clear message.
    await tick(page, true);
    await fill(page, "signup", { email: "real@example.com", password: PASS });
    await page.click('[data-panel="signup"] button[type=submit]');
    check(await waitPanel(page, "check-email", 5000), "realbackend: sign-up with no session from Auth: the plain next-step screen");
    const su = await page.evaluate(() => window.__calls.signUp[0]);
    check(su && !("birth_year" in su.options.data && su.options.data.birth_year) && !su.options.data.country, "realbackend: the sign-up sends no birth year and no country (one step)", su && su.options.data);
    check(errs(log).length === 0 && log.blocked.length === 0, "realbackend: no page errors, nothing outside 127.0.0.1", errs(log).concat(log.blocked).slice(0, 3));
    await ctx.close();
  }
  // Facebook off in Auth: no Facebook button (it would only lead to "provider is not enabled").
  {
    const { ctx, page } = await realPage(browser, { providers: { google: true, facebook: false } });
    await landed(page);
    await openSignup(page);
    await sleep(400);
    const s = await look(page);
    check(!s.pos.facebook && s.orText !== null, "realbackend (Facebook off): no Facebook button; the email form stays", s.order);
    await ctx.close();
  }
  // No provider on at all: only the email form, no dangling "or".
  {
    const { ctx, page } = await realPage(browser, { providers: {} });
    await landed(page);
    await openSignup(page);
    await sleep(400);
    const s = await look(page);
    check(!s.pos.facebook && !s.pos.google && s.orText === null && s.order.join() === "consent,email,password,submit", "realbackend (no provider on): the consent line and the email form only, no 'or' line", s.order);
    await ctx.close();
  }
  // A failed return from Facebook (no email from the account): said on the sign-up screen, out of the address.
  for (const [desc, code, want] of [
    ["Error getting user email from external provider", "server_error", /We couldn't get an email address from that account\. Sign up with your email below, or use Google\./],
    ["The user denied access", "access_denied", /That sign-in was cancelled\./],
    ["Something else", "server_error", /That sign-in didn't finish\./],
  ]) {
    const { ctx, page } = await realPage(browser, { providers: { google: true, facebook: true } });
    const url = BASE + LINK + "#error=" + code + "&error_code=unexpected_failure&error_description=" + encodeURIComponent(desc).replace(/%20/g, "+");
    await page.goto(url, { waitUntil: "networkidle0" });
    check(await waitPanel(page, "signup", 20000), `realbackend (return error "${desc}"): the sign-up screen opens`);
    const r = await page.evaluate(() => ({ err: (() => { const e = document.querySelector('[data-panel="signup"] [data-error]'); return e.hidden ? "" : e.textContent; })(), href: location.pathname + location.search + location.hash }));
    check(want.test(r.err) && !/error/.test(r.href) && /[?&]q=hs8k43xuyy/.test(r.href), `realbackend (return error "${desc}"): the message is plain, the error leaves the address, ?q= stays`, r);
    await ctx.close();
  }
};

(async () => {
  const want = process.argv.slice(2);
  const run = want.length ? want : Object.keys(scenarios);
  const PUB = RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  try {
    for (const name of run) {
      if (!scenarios[name]) { check(false, "unknown scenario " + name); continue; }
      console.log("\n== " + name);
      const { browser } = await L.launch({ exam: null, autologin: false });
      try { await scenarios[name](browser); } catch (e) { check(false, name + " crashed", String(e && e.stack || e).slice(0, 600)); }
      finally { await browser.close(); }
    }
  } finally { server.close(); }
  process.exit(L.summary() ? 1 : 0);
})();
