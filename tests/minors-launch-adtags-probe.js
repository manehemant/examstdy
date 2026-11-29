#!/usr/bin/env node
/*
 * Tester probe (2026-11-19, minors-launch 217853c): ad tags when an under-18
 * arrives from an ad with parent accounts ON (config.js as committed). The
 * "ask a parent" panel keeps the ad address in the bar (m0-signup-flow's
 * under-18 check was written for the switch-off path); does anything carry the
 * tags further: storage, the parent's confirmation link, the parent's or the
 * child's profile, visit counts?
 *   node tests/minors-launch-adtags-probe.js
 */
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
const PORT = Number(process.env.MPK_AD_PORT || 5677);
const BASE = `http://127.0.0.1:${PORT}/`;
const AD = "upsc-pre/?utm_source=fb&utm_medium=paid&utm_campaign=in-launch-upsc-2612&utm_content=a-v1&fbclid=abc";
const TAG_RE = /in-launch-upsc-2612|a-v1|utm_|fbclid/;
const year = new Date().getFullYear();
const storage = (page) => page.evaluate(() => JSON.stringify(Object.entries(localStorage)) + JSON.stringify(Object.entries(sessionStorage)));
const fill = (page, panel, values) => page.evaluate((panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    const el = document.querySelector(`[data-panel="${panel}"] [name="${name}"]`);
    if (!el && panel === "signup") continue;   // one-step sign-up (2026-11-29): no birth year, country or grade
    if (el.type === "checkbox") el.checked = v === "true"; else el.value = v;
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
  }
}, panel, Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v)])));
const shown = (page, n, t = 15000) => page.waitForFunction((n) => { const p = document.querySelector(`#authScreen [data-panel="${n}"]`); return p && !p.hidden && !document.getElementById("authScreen").hidden; }, { timeout: t }, n).then(() => true).catch(() => false);
(async () => {
  const { server, requests } = await RS.start({ port: PORT, compat: true });
  const { browser } = await L.launch({ autologin: false, exam: null });
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } }; });
  const sent = [];
  page.on("request", r => sent.push(r.url() + " " + (r.postData() || "")));
  try {
    await page.goto(BASE + AD, { waitUntil: "networkidle0" });
    await page.waitForSelector('[data-guest-act="signup"]', { timeout: 30000 });
    await L.clickVisible(page, '#examPicker [data-guest-act="signup"], #examHome:not([hidden]) [data-guest-act="signup"], #pfGuest [data-guest-act="signup"]');
    await shown(page, "signup");
    await fill(page, "signup", { birthYear: year - 15, country: "IN" });
    await page.click('[data-panel="signup"] button[type=submit]');
    check(await shown(page, "parent-needed"), "under 18 in India from an ad: \"ask a parent\" panel");
    info("address on the panel: " + await page.evaluate(() => location.href));
    check(!TAG_RE.test(await storage(page)), "no tags in localStorage or sessionStorage", await storage(page));
    const t0 = sent.length;
    await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
    await shown(page, "parent-signup");
    await fill(page, "parent-signup", { email: "adparent@example.com", password: "parent-pass-1", birthYear: year - 40, country: "IN", agree: "true" });
    await page.click('[data-panel="parent-signup"] button[type=submit]');
    await shown(page, "check-email");
    const mail = (await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(m => m.to === "adparent@example.com");
    check(!!mail && !TAG_RE.test(JSON.stringify(mail.links || []) + mail.text), "the parent's confirmation link and email carry no tags", mail && mail.links);
    await page.goto(mail.links[0].url, { waitUntil: "networkidle0" });
    await shown(page, "x", 3000);
    await page.waitForFunction(() => !document.getElementById("parentMain").hidden, { timeout: 20000 }).catch(() => {});
    // (A parent with no parent PIN can't export: see the no-PIN probe. Set one first, which unlocks the session.)
    const exp = await page.evaluate(async () => { await SATPREP_ACCOUNT.backend.setParentPin({ pin: "3691" }); return (await SATPREP_ACCOUNT.backend.exportMyData()).profile; });
    check(!exp.acqSource && !exp.acqCampaign && !exp.acqContent, "the parent's profile has no acquisition tags", exp);
    const trackSent = sent.slice(t0).filter(x => /functions\/v1\/track|track/.test(x) && TAG_RE.test(x));
    const leaked = sent.filter(x => /\/(functions|rest|auth)\//.test(x) && TAG_RE.test(x));
    check(trackSent.length === 0 && leaked.length === 0, "no request sends the tags (track, auth, rest)", { trackSent, leaked: leaked.slice(0, 3) });
    check(!TAG_RE.test(await storage(page)), "after the parent signs in: still no tags in storage");
  } catch (e) { check(false, "probe ran to the end", e.stack); }
  await browser.close(); server.close();
  process.exit(summary() ? 1 : 0);
})();
