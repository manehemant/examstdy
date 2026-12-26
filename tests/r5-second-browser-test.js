#!/usr/bin/env node
/*
 * Tester, fix round 5, decision (b): the consent request link opened in two
 * different browsers (Chrome and Firefox, separate profiles) before the parent
 * confirms. Real Supabase client (fake-project copy on SB_BASE_URL, default
 * http://127.0.0.1:5510/) with one fake links function shared by both browsers
 * (Playwright routes), modelled on links/index.ts + open_link()/link_state().
 *  email plus: Chrome opens and waits; Firefox opens and agrees; Chrome then
 *              presses / reloads: "Already confirmed".
 *  card:       Chrome starts the card check and cancels; Firefox opens the link,
 *              pays: Thank you; Chrome retries from its page: "Already confirmed".
 * With FAKE_CONFIG=1 any server of the plain repo works: config.js is then
 * answered with the fake project by a route (the repo's config.js is unchanged).
 *   node tests/r5-second-browser-test.js
 *   node tests/r5-env.js FAKE_CONFIG=1 SB_BASE_URL=http://127.0.0.1:5500/ -- r5-second-browser-test
 */
const L = require("./lib");
const PW = L.playwright();
const { check, info, sleep } = L;
const SB = process.env.SB_BASE_URL || "http://127.0.0.1:5510/";
const FAKE = "https://fakeproj.supabase.co";
const FAKE_CONFIG = process.env.FAKE_CONFIG === "1";
const CONFIG_JS = `self.SATPREP_CONFIG = { SUPABASE_URL: "${FAKE}", SUPABASE_ANON_KEY: "anon-test-key", SITE_URL: "", STRIPE_PUBLISHABLE_KEY: "" };`;
const srv = { consents: {}, sessions: {}, n: 0, calls: [] };
const tok = () => (++srv.n).toString(16).padStart(4, "0").repeat(12);
function mkConsent(method) { const t = tok(); srv.consents[t] = { method, confirmed: false }; return t; }
function links(b, who) {
  srv.calls.push(who + " " + b.action + (b.purpose ? "/" + b.purpose : ""));
  if (b.action === "check" || b.action === "open") {
    const c = b.purpose === "consent" && srv.consents[b.token];
    if (!c) return { ok: false, state: "invalid" };
    if (c.confirmed) return { ok: true, state: "done" };
    if (b.action === "check") return { ok: true, state: "ready", studentEmail: "k•••@example.com", method: c.method, sharing: c.method === "card", notice: [{ title: "Notice", text: "x" }], noticeVersion: "2026-10-c" };
    const s = tok(); srv.sessions[s] = b.token; return { ok: true, state: "ready", session: s };
  }
  if (b.action === "card-return") {
    const [, t, paid] = /^cs_(\w+)_(paid|cancel)$/.exec(b.session || "") || [];
    const c = srv.consents[t];
    if (!c || paid !== "paid") return { ok: false, state: "card-failed" };
    if (c.confirmed) return { ok: true, state: "done", method: "card", shared: false };
    c.confirmed = true; return { ok: true, state: "confirmed", method: "card", shared: false };
  }
  const t = srv.sessions[b.token], c = t && srv.consents[t];
  if (!c) return { ok: false, state: "invalid" };
  if (c.confirmed) return { ok: true, state: "done", method: c.method };
  if (b.preview) return { ok: true, state: "ready", studentEmail: "k•••@example.com", method: c.method, sharing: c.method === "card", notice: [{ title: "Notice", text: "x" }] };
  if (b.action === "consent") { if (c.method !== "email_plus") return { ok: false, state: "card-required" }; c.confirmed = true; return { ok: true, state: "confirmed", method: "email_plus", shared: false }; }
  if (b.action === "consent-card") return { ok: true, state: "redirect", url: SB + "confirm.html?a=card-return&session=" + "cs_" + t + "_" + (who === "chrome" ? "cancel" : "paid") + (who === "chrome" ? "&card=cancel" : "") };
  return { ok: false, state: "invalid" };
}
async function ctxFor(browser, who) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  if (FAKE_CONFIG) await ctx.route((u) => u.href.startsWith(SB) && u.pathname.endsWith("/config.js"), (route) => route.fulfill({ status: 200, contentType: "application/javascript", body: CONFIG_JS }));
  await ctx.route(FAKE + "/**", async (route) => {
    const r = route.request();
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
    if (r.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    if (new URL(r.url()).pathname === "/functions/v1/links") return route.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(links(JSON.parse(r.postData() || "{}"), who)) });
    return route.fulfill({ status: 401, contentType: "application/json", headers: cors, body: "{}" });
  });
  return ctx;
}
const title = (p) => p.$eval("#cfTitle", e => e.textContent).catch(() => "");
const go = (p) => p.$eval("#cfGo", e => e.hidden ? "" : e.textContent).catch(() => "");
const waitTitle = (p, re, timeout = 10000) => p.waitForFunction((src) => new RegExp(src).test(document.getElementById("cfTitle").textContent), re.source, { timeout }).then(() => true).catch(() => false);

(async () => {
  const chrome = await PW.chromium.launch({ channel: "chrome", headless: true });
  const firefox = await PW.firefox.launch({ headless: true });
  const C = await (await ctxFor(chrome, "chrome")).newPage();
  const F = await (await ctxFor(firefox, "firefox")).newPage();
  const errs = [];
  for (const p of [C, F]) p.on("pageerror", e => errs.push(String(e)));
  // email plus
  let t = mkConsent("email_plus");
  await C.goto(SB + "confirm.html?a=consent#t=" + t, { waitUntil: "load" }); await C.waitForSelector("#cfGo:not([hidden])");
  await F.goto(SB + "confirm.html?a=consent#t=" + t, { waitUntil: "load" }); await F.waitForSelector("#cfGo:not([hidden])");
  check(/agree/.test(await go(C)) && /agree/.test(await go(F)), "[plus] the consent link shows the agree step in Chrome and in Firefox");
  await F.click("#cfGo");
  check(await waitTitle(F, /Thank you/), "[plus] Firefox agrees: Thank you", await title(F));
  await C.click("#cfGo");
  check(await waitTitle(C, /Already confirmed/), "[plus] Chrome (opened earlier) presses agree afterwards: Already confirmed", await title(C));
  await C.reload({ waitUntil: "load" }); await sleep(800);
  check(/Already confirmed/.test(await title(C)), "[plus] Chrome reload: Already confirmed", await title(C));
  await F.goto(SB + "confirm.html?a=consent#t=" + t, { waitUntil: "load" }); await sleep(800);
  check(/Already confirmed/.test(await title(F)), "[plus] the link opened again in Firefox: Already confirmed", await title(F));
  // card
  t = mkConsent("card");
  await C.goto(SB + "confirm.html?a=consent#t=" + t, { waitUntil: "load" }); await C.waitForSelector("#cfGo:not([hidden])");
  await Promise.all([C.waitForURL(/card-return/), C.click("#cfGo")]); await sleep(1000);
  const cc = { title: await title(C), err: await C.$eval("#cfError", e => e.hidden ? "" : e.textContent), go: await go(C) };
  info("[card] Chrome after cancelling the card check: " + JSON.stringify(cc));
  check(/cancelled/.test(cc.err) && /card check/.test(cc.go), "[card] Chrome cancelled: nothing confirmed, can retry from the same page", cc);
  await F.goto(SB + "confirm.html?a=consent#t=" + t, { waitUntil: "load" }); await F.waitForSelector("#cfGo:not([hidden])");
  await Promise.all([F.waitForURL(/card-return/), F.click("#cfGo")]);
  check(await waitTitle(F, /Thank you/), "[card] Firefox opens the same link and pays: Thank you", await title(F));
  await C.click("#cfGo"); await sleep(1200);
  check(/Already confirmed/.test(await title(C)), "[card] Chrome retries afterwards: Already confirmed (no second checkout)", { title: await title(C), url: C.url() });
  await F.reload({ waitUntil: "load" }); await sleep(1000);
  check(/Thank you/.test(await title(F)), "[card] Firefox reloads Thank you: still Thank you", await title(F));
  check(errs.length === 0, "no page errors", errs);
  info("calls: " + srv.calls.join(", "));
  await chrome.close(); await firefox.close();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
