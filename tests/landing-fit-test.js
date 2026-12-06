#!/usr/bin/env node
/*
 * The landing on one screen (owner, 2026-12-02; core/landing.js fit()): at
 * every required viewport, in Chrome's phone emulation for the phones (the
 * Facebook app's browser on an iPhone, Instagram's on Android), every state of
 * the Prelims 5 fits the screen with no page scroll:
 *   - each of the five questions, unanswered and answered, and the score card:
 *     document.scrollingElement.scrollHeight <= innerHeight, nothing sideways;
 *   - every option, the slim bar's Sign up, and once answered Next and the
 *     lock's "Sign up free to see", and on the score card Sign up free and Try
 *     again, lie wholly inside the viewport;
 *   - the stem and options at 15px or more (17px on phones and 19px on
 *     desktops before fit() steps down); the sticky bar and the marketing
 *     section are gone;
 *   - the links of the live and recent ads (every ?q= in
 *     marketing/examstdy/ads/specs/*.json: v3q and v4 today) and the two plain
 *     landing pages; a ?q= question always shows first ("The question from the
 *     ad"), and where one of the five doesn't fit at 360x600 a spare
 *     (landing.spare) stands in;
 *   - no option, statement or stem cut short, and no two visible options or
 *     statements reading the same, in any state (tester, 2026-12-02);
 *   - at 360x600, the v4 ad links for a browser that remembers a signed-out
 *     account ("Sign in" in the slim bar, two buttons under each question);
 *   - a double-tap (or double-click) on Next at 360x600, 390x664 and 1366x768
 *     moves on once and leaves the next question unanswered.
 * Prints the measured fit (type size and step) of each ad question at each
 * viewport. Screenshots of the three states at 390x664: tests/screenshots/
 * landing-fit-*.png. A Render-like build (tests/route-server.js) on
 * LANDING_FIT_PORT (default 5674), the mock backend; nothing but 127.0.0.1.
 *
 *   node tests/landing-fit-test.js [WxH ...]
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const RS = require("./route-server");
const { check, info } = L;
const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.LANDING_FIT_PORT || 5674);
const BASE = "http://127.0.0.1:" + PORT + "/";
const UA = {
  fbIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/490.0.0.35.109;FBBV/663283962;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/18.1;FBSS/3;FBID/phone;FBLC/en_GB;FBOP/5;FBRV/0]",
  igAndroid: "Mozilla/5.0 (Linux; Android 13; Redmi Note 12 Build/TKQ1.221114.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.6723.107 Mobile Safari/537.36 Instagram 356.0.0.41.101 Android (33/13; 440dpi; 1080x2400; Xiaomi; Redmi Note 12; tapas; qcom; en_IN; 654321)",
};
const VIEWPORTS = [
  { w: 390, h: 664, ua: UA.fbIos, phone: true },
  { w: 360, h: 600, ua: UA.igAndroid, phone: true },
  { w: 440, h: 780, ua: UA.igAndroid, phone: true },
  { w: 1366, h: 768 },
  { w: 1440, h: 900 },
];

// The ads' landing links: every ?q= in the ad specs, then the plain landing pages.
function adLinks() {
  const dir = path.join(ROOT, "marketing", "examstdy", "ads", "specs");
  const out = new Map();
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(x => x.endsWith(".json")) : []) {
    const text = fs.readFileSync(path.join(dir, f), "utf8");
    for (const m of text.matchAll(/examstdy\.com\/(upsc-pre|mpsc-pre)\/\?q=([a-z0-9]{4,24})/g)) {
      const k = m[1] + "/?q=" + m[2];
      if (!out.has(k)) out.set(k, { link: k, exam: m[1], q: m[2], specs: [] });
      if (!out.get(k).specs.includes(f)) out.get(k).specs.push(f);
    }
  }
  return [...out.values()];
}

// What a state looks like against the viewport.
const measure = (page, state) => page.evaluate((state) => {
  const ih = innerHeight, iw = innerWidth, el = document.scrollingElement || document.documentElement;
  const sel = ["#lpTop [data-lp-cta]"].concat(state === "score" ? ["#lpScore [data-lp-cta]", "#lpScore [data-lp-again]"]
    : ["#lpCard .lp-opt"].concat(state === "answered" ? ["#lpNext", ".lp-lockmsg [data-lp-cta]"] : []));
  const out = [], seen = {};
  for (const s of sel) {
    const list = [...document.querySelectorAll(s)];
    seen[s] = list.length;
    for (const b of list) {
      const r = b.getBoundingClientRect();
      if (r.top < -0.5 || r.bottom > ih + 0.5 || r.left < -0.5 || r.right > iw + 0.5 || r.height < 1) out.push(s + (b.dataset.lpOpt ? "[" + b.dataset.lpOpt + "]" : "") + " " + Math.round(r.top) + "-" + Math.round(r.bottom));
    }
  }
  // No text cut short, and no two visible options or statements reading the same (a folded
  // option shows its letter only: its text is visually hidden, not cut).
  const seenText = new Map(), cut = [], same = [];
  for (const e of document.querySelectorAll("#lpCard .lp-opt-text, #lpCard .qt-item-text, #lpCard .lp-stem, #lpCard .qt-ask")) {
    const r = e.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1 || !e.getClientRects().length) continue;
    const cs = getComputedStyle(e);
    if (cs.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1) cut.push(e.textContent.slice(0, 40));
    if (cs.webkitLineClamp && cs.webkitLineClamp !== "none" && e.scrollHeight > e.clientHeight + 1) cut.push(e.textContent.slice(0, 40));
    if (cs.overflow === "hidden" && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)) cut.push(e.textContent.slice(0, 40));
    if (!e.matches(".lp-opt-text, .qt-item-text")) continue;
    const text = e.innerText.replace(/\s+/g, " ").trim();
    if (seenText.has(text)) same.push(text.slice(0, 60)); else seenText.set(text, 1);
  }
  const box = document.getElementById("lpFive");
  const stem = document.querySelector("#lpCard .lp-stem"), opt = document.querySelector("#lpCard .lp-opt-text");
  const st = LANDING.state();
  return {
    sh: el.scrollHeight, ih, sw: el.scrollWidth, iw, outside: out, seen, cut, same,
    stemPx: stem ? parseFloat(getComputedStyle(stem).fontSize) : null, optPx: opt ? parseFloat(getComputedStyle(opt).fontSize) : null,
    step: box ? ["is-tight", "is-folded", "is-squeezed"].filter(c => box.classList.contains(c)).join(" ") || "roomy" : null,
    sticky: !!document.getElementById("lpSticky"), mk: !!document.querySelector(".lp-mk"), ids: st && st.ids, i: st && st.i, fromAd: st && st.fromAd,
    hook: (() => { const h = document.getElementById("lpTitle"); return h && !h.classList.contains("sr-only") ? h.textContent : null; })(),
  };
}, state);

async function walk(browser, vp, link, shots, returning) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const log = L.instrument(page);
  await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", paused: false, features: { firstVisit: true }, track: { sink: () => {} } }; });
  await page.setRequestInterception(true);
  page.on("request", r => (new URL(r.url()).hostname === "127.0.0.1" || /^(data|blob):/.test(r.url()) ? r.continue() : r.abort()));
  if (vp.ua) await page.setUserAgent(vp.ua);
  await page.setViewport({ width: vp.w, height: vp.h, isMobile: !!vp.phone, hasTouch: !!vp.phone, deviceScaleFactor: shots ? 2 : 1 });
  const tag = `${link.link} ${vp.w}x${vp.h}${returning ? " returning" : ""}`;
  await page.goto(BASE + link.link, { waitUntil: "networkidle0", timeout: 90000 });
  const ok = await page.waitForSelector("#lpCard", { timeout: 30000 }).then(() => true).catch(() => false);
  check(ok, `${tag}: the landing draws`);
  if (!ok) { await ctx.close(); return null; }
  // A browser that remembers a signed-out account (account.js SATPREP_GUEST.returning): drawn again
  // with "Sign in" in the slim bar and two buttons under each question.
  if (returning) {
    await page.evaluate(async () => { self.SATPREP_GUEST = Object.assign(self.SATPREP_GUEST || {}, { returning: true }); await LANDING.render(EXAM_PACKS.get(WORKSPACE.current()), new URLSearchParams(location.search).get("q")); });
    await page.waitForSelector("#lpCard", { timeout: 30000 });
    check(await page.$eval("#lpTop [data-lp-cta]", b => b.textContent) === "Sign in", `${tag}: the slim bar reads Sign in`);
  }
  const fits = [];
  const judge = (m, what) => {
    const pass = m.sh <= m.ih && m.sw <= m.iw && m.outside.length === 0 && (what.endsWith("score") || (m.stemPx >= 15 && m.optPx >= 15));
    check(pass, `${tag} ${what}: fits with no page scroll, every option and button inside the screen${what.endsWith("score") ? "" : ", type at 15px or more"}`,
      { scroll: m.sh + "/" + m.ih, wide: m.sw + "/" + m.iw, outside: m.outside, stem: m.stemPx, opt: m.optPx, step: m.step, id: m.ids && m.ids[m.i] });
    if (!what.endsWith("score")) check(m.cut.length === 0 && m.same.length === 0, `${tag} ${what}: no option, statement or stem cut short; no two visible options or statements read the same`, { cut: m.cut, same: m.same, step: m.step, id: m.ids && m.ids[m.i] });
    return pass;
  };
  let first = null;
  for (let k = 0; k < 5; k++) {
    const q = await measure(page, "question");
    if (k === 0) {
      first = q;
      if (link.q) check(q.ids[0] === link.q && q.fromAd, `${tag}: the ad's question first, "The question from the ad"`, q.ids);
      check(!q.sticky && !q.mk && /^The (UPSC|MPSC) Prelims 5: how many can you get\?$/.test(q.hook || ""), `${tag}: Q1's one-line hook; no sticky bar, no marketing section`, { hook: q.hook, sticky: q.sticky, mk: q.mk });
      check(q.ids.length === 5 && new Set(q.ids).size === 5, `${tag}: five different questions`, q.ids);
    } else check(q.hook === null, `${tag} Q${k + 1}: no hook`, q.hook);
    judge(q, `Q${k + 1}`);
    fits.push({ k: k + 1, id: q.ids[k], q: { px: q.stemPx, step: q.step } });
    if (shots && k === 0) await page.screenshot({ path: path.join(L.SHOTS, `landing-fit-${link.exam}-${vp.w}x${vp.h}-1-question.png`) });
    // Option A on odd questions, B on even ones (right and wrong result lines both come up).
    const pickK = k % 2 === 0 ? 0 : 1;
    await page.$eval(`#lpCard [data-lp-opt="${pickK}"]`, b => b.click());
    await page.waitForSelector("#lpResult", { timeout: 5000 });
    const a = await measure(page, "answered");
    judge(a, `Q${k + 1} answered`);
    fits[k].a = { px: a.stemPx, step: a.step };
    if (shots && k === 0) await page.screenshot({ path: path.join(L.SHOTS, `landing-fit-${link.exam}-${vp.w}x${vp.h}-2-answered.png`) });
    await page.$eval("#lpNext", b => b.click());
    await page.waitForFunction((k) => LANDING.state().i === k + 1, { timeout: 5000 }, k);
  }
  const s = await measure(page, "score");
  judge(s, "score");
  if (shots) await page.screenshot({ path: path.join(L.SHOTS, `landing-fit-${link.exam}-${vp.w}x${vp.h}-3-score.png`) });
  const errs = log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|ERR_FAILED|net::|404/.test(c)));
  check(errs.length === 0, `${tag}: no page errors`, errs.slice(0, 3));
  await ctx.close();
  return { first, fits };
}

// A double-tap (phones) or double-click (desktop) on Next: the second tap lands where the next
// question's options are drawn, and must not answer it (core/landing.js GUARD_MS). A tap a
// moment later does answer. Q1 to Q4, on the v4 ad links.
async function doubleTap(browser, vp, link) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", paused: false, features: { firstVisit: true }, track: { sink: () => {} } }; });
  if (vp.ua) await page.setUserAgent(vp.ua);
  await page.setViewport({ width: vp.w, height: vp.h, isMobile: !!vp.phone, hasTouch: !!vp.phone });
  await page.goto(BASE + link.link, { waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForSelector("#lpCard", { timeout: 30000 });
  const tag = `${link.link} ${vp.w}x${vp.h} double-${vp.phone ? "tap" : "click"} on Next`;
  const press = async (x, y, n) => {
    if (vp.phone) await page.touchscreen.tap(x, y);
    else { await page.mouse.move(x, y); await page.mouse.down({ clickCount: n }); await page.mouse.up({ clickCount: n }); }
  };
  let overOption = 0;
  for (let k = 0; k < 4; k++) {
    const o = await page.$eval('#lpCard [data-lp-opt="0"]', b => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await press(o.x, o.y, 1);
    await page.waitForSelector("#lpNext", { timeout: 5000 });
    await L.sleep(450);
    const n = await page.$eval("#lpNext", b => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await press(n.x, n.y, 1);
    await press(n.x, n.y, 2);
    await L.sleep(120);
    const hit = await page.evaluate((p) => { const e = document.elementFromPoint(p.x, p.y); return !!(e && e.closest("#lpCard [data-lp-opt]")); }, n);
    if (hit) overOption++;
    await L.sleep(500);
    const st = await page.evaluate(() => LANDING.state());
    check(st.i === k + 1 && !Number.isInteger(st.picks[k + 1]), `${tag} (Q${k + 1} to Q${k + 2}): moves on once and leaves Q${k + 2} unanswered`, { i: st.i, picks: st.picks });
  }
  // A tap after the moment answers as usual.
  const o = await page.$eval('#lpCard [data-lp-opt="1"]', b => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await press(o.x, o.y, 1);
  await L.sleep(200);
  const st = await page.evaluate(() => LANDING.state());
  check(st.picks[4] === 1, `${tag}: a tap after the moment answers Q5`, st.picks);
  info(`${tag}: the second tap fell on one of the next question's options ${overOption} of 4 times`);
  await ctx.close();
}

(async () => {
  const want = process.argv.slice(2);
  const vps = want.length ? VIEWPORTS.filter(v => want.includes(v.w + "x" + v.h)) : VIEWPORTS;
  const ads = adLinks();
  check(ads.some(a => a.q === "1lxle8ppvl") && ads.some(a => a.q === "yw4j5aqht4"), "the ad specs list the v4 questions (UPSC gs:1lxle8ppvl, MPSC mh-gs:yw4j5aqht4)", ads.map(a => a.link));
  const links = ads.concat([{ link: "upsc-pre/", exam: "upsc-pre", q: null }, { link: "mpsc-pre/", exam: "mpsc-pre", q: null }]);
  const PUB = RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  const { browser } = await L.launch({ exam: null, autologin: false });
  const table = [];
  try {
    for (const link of links) {
      for (const vp of vps) {
        let r = null;
        try { r = await walk(browser, vp, link, vp.w === 390 && ["1lxle8ppvl", "yw4j5aqht4"].includes(link.q)); }
        catch (e) { check(false, `${link.link} ${vp.w}x${vp.h} crashed`, String(e && e.stack || e).slice(0, 400)); }
        if (r) table.push({ link: link.link, vp: vp.w + "x" + vp.h, ids: r.first.ids, fits: r.fits });
      }
    }
    for (const link of links.filter(l => ["1lxle8ppvl", "yw4j5aqht4"].includes(l.q))) {
      for (const vp of vps.filter(v => ["360x600", "390x664", "1366x768"].includes(v.w + "x" + v.h))) {
        try { await doubleTap(browser, vp, link); }
        catch (e) { check(false, `${link.link} ${vp.w}x${vp.h} double-tap crashed`, String(e && e.stack || e).slice(0, 400)); }
      }
    }
    // A remembered account's two buttons under each question, on the smallest phone.
    for (const link of links.filter(l => ["1lxle8ppvl", "yw4j5aqht4"].includes(l.q))) {
      for (const vp of vps.filter(v => v.w === 360)) {
        try { await walk(browser, vp, link, false, true); }
        catch (e) { check(false, `${link.link} ${vp.w}x${vp.h} returning crashed`, String(e && e.stack || e).slice(0, 400)); }
      }
    }
  } finally { await browser.close(); server.close(); }
  // The measured fit of each ad question (Q1 of its own link) and the five each screen got.
  for (const t of table) {
    const f = t.fits[0];
    info(`fit ${t.link} ${t.vp}: Q1 ${f.id} ${f.q.px}px ${f.q.step}, answered ${f.a.px}px ${f.a.step}; the five: ${t.ids.join(" ")}`);
  }
  process.exit(L.summary() ? 1 : 0);
})();
