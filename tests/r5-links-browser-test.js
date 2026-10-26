#!/usr/bin/env node
/*
 * Tester, fix round 5: the parent's link pages in Chrome and Firefox (mock
 * backend, BASE_URL default http://127.0.0.1:5520/ = the repo), edge cases:
 *  - a mail scanner (same profile, runs the script) preloads every link type
 *  - consent link reused in a second tab before confirming; card Thank-you
 *    reload and Back; the second tab pressing after the first confirmed
 *  - manage link opened and closed without pressing, reopened (as from history)
 *  - Approve and Decline on the manage page, then the emailed approve/decline links
 *  - manage -> Withdraw -> Reload / Back / Reload / Forward; Withdraw opened in a new tab
 *  - a timed-out manage page (session older than 30 minutes) and an expired link
 *  - a used link reopened in a new tab; unsubscribe page from a report + resume
 *  - layout (no horizontal scroll) of the new/changed states at 360 and 1280
 *   node tests/r5-links-browser-test.js [chrome] [firefox]
 */
const path = require("path");
const L = require("./lib");
const PW = L.playwright();
const BASE = process.env.R5_BASE_URL || "http://127.0.0.1:5520/"; // not BASE_URL: keeps the shared 5500 server free
const SHOTS = L.SHOTS;
const YEAR = new Date().getFullYear();
const sleep = L.sleep;
const { check, info } = L;
const ENGINES = process.argv.slice(2).filter(a => ["chrome", "firefox"].includes(a));
if (!ENGINES.length) ENGINES.push("chrome", "firefox");

const waitPanel = (page, name, timeout = 15000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden;
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, name, { timeout }).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => { el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, String(v));
};
const outbox = (page) => page.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
async function mail(page, to, re, tries = 40) {
  for (let i = 0; i < tries; i++) { const m = (await outbox(page)).filter(x => x.to === to && re.test(x.subject)); if (m.length) return m; await sleep(200); }
  return [];
}
const title = (p) => p.$eval("#cfTitle", e => e.textContent).catch(() => "");
const text = (p) => p.$eval("#cfText", e => e.textContent).catch(() => "");
const extra = (p) => p.$eval("#cfExtra", e => e.hidden ? "" : e.textContent).catch(() => "");
const goText = (p) => p.$eval("#cfGo", e => e.hidden ? "" : e.textContent).catch(() => "");
const waitTitle = (p, re, timeout = 10000) => p.waitForFunction((src) => new RegExp(src).test(document.getElementById("cfTitle").textContent), re.source, { timeout }).then(() => true).catch(() => false);
const settle = async (p) => { await p.waitForLoadState("load").catch(() => {}); await sleep(900); };
const state = async (p) => ({ title: await title(p), go: await goText(p), extra: (await extra(p)).slice(0, 160), href: p.url() });
const overflow = (p) => p.evaluate(() => ({ vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth }));
async function layout(p, tag, name) {
  for (const w of [360, 1280]) {
    await p.setViewportSize({ width: w, height: w === 360 ? 640 : 800 }); await sleep(250);
    const o = await overflow(p);
    const clip = await p.evaluate(() => [...document.querySelectorAll("#cfTitle, #cfText, #cfGo, #cfExtra a, #cfExtra button")].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.id || e.textContent.slice(0, 30)));
    check(o.sw <= o.vw && clip.length === 0, `${tag} ${name} at ${w}px: no horizontal scroll, nothing clipped`, { o, clip });
    await p.screenshot({ path: path.join(SHOTS, `r5-links-${tag.replace(/\W+/g, "")}-${name}-${w}.png`), fullPage: true });
  }
  await p.setViewportSize({ width: 1280, height: 800 });
}
// Edit the mock server (IndexedDB "satprep-mock") from a page of the same profile.
const mockDb = (p, fn, arg) => p.evaluate(([src, a]) => new Promise((res, rej) => {
  const q = indexedDB.open("satprep-mock");
  q.onerror = () => rej(q.error);
  q.onsuccess = () => {
    const d = q.result;
    const g = d.transaction("kv").objectStore("kv").get("db");
    g.onsuccess = () => {
      const db = g.result;
      const out = (new Function("db", "a", src))(db, a);
      const t = d.transaction("kv", "readwrite"); t.objectStore("kv").put(db, "db");
      t.oncomplete = () => { d.close(); res(out); };
    };
  };
}), [fn, arg]);

async function scanner(ctx, url) {
  const s = await ctx.newPage();
  await s.goto(url, { waitUntil: "load" });
  await s.waitForSelector("#cfGo:not([hidden]), #cfExtra:not([hidden])", { timeout: 10000 }).catch(() => {});
  await sleep(400);
  const t = await title(s);
  await s.close();
  return t;
}

async function run(engine) {
  const tag = `[${engine}]`;
  const browser = engine === "chrome" ? await PW.chromium.launch({ channel: "chrome", headless: true }) : await PW.firefox.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  ctx.on("page", (pg) => pg.on("pageerror", (e) => errors.push(String(e && e.message || e))));
  const kid = `r5kid-${engine}@example.com`, mum = `r5mum-${engine}@example.com`, t1 = `r5t1-${engine}@example.com`, t2 = `r5t2-${engine}@example.com`;
  // Student signs up (US, 12), names the parent.
  const sp = await ctx.newPage();
  await sp.goto(BASE + "?backend=mock", { waitUntil: "load" });
  check(await waitPanel(sp, "signin", 20000), `${tag} sign-in screen`);
  await sp.click('[data-panel="signin"] [data-go="signup"]');
  await fill(sp, "signup", { email: kid, password: "correct-horse-1", grade: "8", birthYear: YEAR - 12, country: "US" });
  await sp.click('[data-panel="signup"] .auth-submit');
  await waitPanel(sp, "check-email");
  const conf = (await mail(sp, kid, /Confirm/))[0];
  await sp.goto(conf.links[0].url, { waitUntil: "load" });
  await waitPanel(sp, "consent", 20000);
  await fill(sp, "consent", { parentEmail: mum });
  await sp.click('[data-panel="consent"] .auth-submit');
  await waitPanel(sp, "consent-sent");
  await sp.click('[data-panel="consent-sent"] [data-act="enter"]');
  check(await waitPanel(sp, "app", 20000), `${tag} student in the app while waiting`);
  if (await sp.evaluate(() => !document.getElementById("onboarding").hidden)) await sp.click("#onboardSkip");
  const cLink = (await mail(sp, mum, /confirm your child/i))[0].links[0].url;

  // ── Consent: scanner, tab A, tab B, card, Thank-you reload / Back ──
  info(`${tag} scanner on consent link: ${await scanner(ctx, cLink)}`);
  const pa = await ctx.newPage();
  await pa.goto(cLink, { waitUntil: "load" }); await pa.waitForSelector("#cfGo:not([hidden])", { timeout: 15000 });
  await pa.reload({ waitUntil: "load" }); await settle(pa);
  check(/card check/.test(await goText(pa)), `${tag} consent page reload before pressing: consent step again`, await state(pa));
  const pb = await ctx.newPage();
  await pb.goto(cLink, { waitUntil: "load" }); await pb.waitForSelector("#cfGo:not([hidden])", { timeout: 15000 });
  check(/card check/.test(await goText(pb)), `${tag} consent link in a second tab: consent step`);
  await pa.click("#cfShareRow"); // sharing on (tutors need it)
  await Promise.all([pa.waitForURL(/a=card-checkout/, { timeout: 15000 }), pa.click("#cfGo")]);
  await pa.waitForSelector("#cfGo:not([hidden])");
  await Promise.all([pa.waitForURL(/a=card-return/, { timeout: 15000 }), pa.click("#cfGo")]);
  check(await waitTitle(pa, /Thank you/), `${tag} tab A pays: Thank you`);
  for (let i = 0; i < 2; i++) { await pa.reload({ waitUntil: "load" }); await settle(pa); }
  check(/Thank you/.test(await title(pa)), `${tag} Thank-you page reloaded twice: still Thank you`, await state(pa));
  await layout(pa, tag, "thanks-reloaded");
  await pa.goBack({ waitUntil: "load" }).catch(() => {}); await settle(pa);
  const backPaid = await state(pa);
  info(`${tag} Back after paying: ${JSON.stringify(backPaid)}`);
  if (/card-checkout/.test(backPaid.href)) {
    // The mock stand-in for Stripe Checkout (production: Stripe's own page). Pressing Pay again:
    await Promise.all([pa.waitForURL(/a=card-return/, { timeout: 15000 }).catch(() => {}), pa.click("#cfGo")]); await settle(pa);
    const again = await state(pa);
    info(`${tag} Pay pressed again on the (mock) checkout after Back: ${JSON.stringify(again)}`);
    // Mock-only page (production shows Stripe's own page there): recorded, not judged.
  } else check(!/^Pay /.test(backPaid.go), `${tag} Back after paying: no second payment offered`, backPaid);
  // Tab B was still showing the consent step; the parent presses Continue there.
  await pb.click("#cfGo"); await settle(pb);
  const bState = await state(pb);
  check(/Already confirmed/.test(bState.title), `${tag} tab B (opened before) pressing Continue after tab A confirmed: Already confirmed`, bState);
  // ── Confirmation email, tutors ──
  const cm = (await mail(sp, mum, /./)).find(m => m.links.some(l => /a=manage/.test(l.url)));
  const manageUrl = cm.links.find(l => /a=manage/.test(l.url)).url, revokeUrl = cm.links.find(l => /a=revoke/.test(l.url)).url;
  await sp.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await sp.waitForFunction(() => document.getElementById("accountBanner").hidden, null, { timeout: 20000 }).catch(() => {});
  if (!(await sp.waitForSelector("#settingsBtn", { state: "visible", timeout: 15000 }).then(() => true).catch(() => false))) {
    // Diagnostics for an intermittent Firefox stall here (student side, before any link step).
    const diag = await sp.evaluate(() => ({ url: location.href, screens: [...document.querySelectorAll("main > section, [id$=Screen], #appMain, #authScreen")].filter(e => !e.hidden && e.offsetParent !== null).map(e => e.id || e.className), panel: [...document.querySelectorAll("#authScreen [data-panel]")].filter(e => !e.hidden).map(e => e.dataset.panel), banner: (document.getElementById("accountBanner") || {}).textContent }));
    info(`${tag} Settings button not visible: ${JSON.stringify(diag).slice(0, 400)}`);
    await sp.screenshot({ path: path.join(SHOTS, `r5-links-${engine}-settings-hidden.png`), fullPage: true });
  }
  await sp.click("#settingsBtn"); await sleep(400);
  for (const t of [t1, t2]) { await sp.fill("#acctAddEmail", t); await sp.press("#acctAddEmail", "Enter"); await sleep(1000); }
  await sp.keyboard.press("Escape");
  const aps = await mail(sp, mum, /Approve a tutor/);
  const apFor = (t) => aps.find(m => m.text.includes(t));
  check(apFor(t1) && apFor(t2), `${tag} approval emails for both tutors`, aps.map(m => m.subject));
  const ap1 = apFor(t1).links.find(l => /a=approve/.test(l.url)).url, de1 = apFor(t1).links.find(l => /a=decline/.test(l.url)).url;
  const ap2 = apFor(t2).links.find(l => /a=approve/.test(l.url)).url, de2 = apFor(t2).links.find(l => /a=decline/.test(l.url)).url;
  // ── Scanner preloads every link type ──
  const scanned = {};
  for (const [k, u] of Object.entries({ manage: manageUrl, revoke: revokeUrl, ap1, de1, ap2, de2 })) scanned[k] = [await scanner(ctx, u), await scanner(ctx, u)];
  info(`${tag} scanner saw: ${JSON.stringify(scanned)}`);
  check(Object.values(scanned).every(([a, b]) => a === b && !/used|doesn't work|expired/.test(a)), `${tag} scanner loading each link twice: every page shows its question, none used up`, scanned);
  // ── Manage link: opened, closed without pressing, reopened ──
  let mp = await ctx.newPage();
  await mp.goto(manageUrl, { waitUntil: "load" });
  check(await waitTitle(mp, /Your consent settings/), `${tag} manage link: Open my settings step`);
  await layout(mp, tag, "manage-landing");
  await mp.close();
  mp = await ctx.newPage();
  await mp.goto(manageUrl, { waitUntil: "load" });
  const reopened = await waitTitle(mp, /Your consent settings/);
  info(`${tag} manage link opened, closed without pressing, opened again in a new tab (as from history): ${await title(mp)}`);
  check(reopened, `${tag} decision (a) as designed: an unpressed manage link still opens from history (the H1 exposure while unpressed)`);
  await mp.click("#cfGo");
  check(await waitTitle(mp, /Manage your consent/), `${tag} manage page`);
  let ex = await extra(mp);
  check(ex.includes(t1) && ex.includes(t2) && /Waiting for your approval/.test(ex), `${tag} manage page lists both tutors waiting for approval`, ex.slice(0, 300));
  await layout(mp, tag, "manage-two-waiting");
  await mp.click(`button[aria-label="Approve ${t1}"]`); await sleep(900);
  check(/Approved/.test(await mp.$eval("#cfSaved", e => e.textContent)), `${tag} Approve on the manage page`, await mp.$eval("#cfSaved", e => e.textContent));
  await mp.click(`button[aria-label="Decline ${t2}"]`); await sleep(900);
  ex = await extra(mp);
  check(/Declined/.test(await mp.$eval("#cfSaved", e => e.textContent)) && !ex.includes(t2) && ex.includes(t1), `${tag} Decline on the manage page removes tutor 2, keeps tutor 1`, ex.slice(0, 300));
  check(((await mail(sp, t1, /./)).length >= 1) && (await mail(sp, t2, /./, 3)).length === 0, `${tag} tutor 1 got the invite, tutor 2 nothing`);
  {
    // R5-1: the approval on the manage page is emailed to the parent at once.
    const yes = (await mail(sp, mum, /You approved/)).filter(m => m.subject.includes(t1));
    check(yes.length === 1 && yes[0].links.some(l => /a=manage/.test(l.url)) && (await mail(sp, mum, /You approved/, 3)).every(m => !m.subject.includes(t2)), `${tag} R5-1: the parent gets "You approved ${t1}" with a manage link (and nothing about the declined tutor)`, (await mail(sp, mum, /./, 3)).map(m => m.subject));
  }
  // The emailed links afterwards.
  const after = {};
  for (const [k, u] of Object.entries({ ap1, de1, ap2, de2 })) { const pg = await ctx.newPage(); await pg.goto(u, { waitUntil: "load" }); await settle(pg); after[k] = await state(pg); await pg.close(); }
  info(`${tag} emailed approve/decline links after deciding on the manage page: ${JSON.stringify(Object.fromEntries(Object.entries(after).map(([k, v]) => [k, v.title + " | go=" + v.go])))}`);
  check(/Already decided/.test(after.ap1.title) && !after.ap1.go, `${tag} approve link of the approved tutor: Already decided, no button`, after.ap1);
  check(/Nothing to decline|Already/.test(after.de1.title) && !after.de1.go, `${tag} decline link of the approved tutor: nothing to decline, no button`, after.de1);
  check(/Nothing to decline/.test(after.de2.title) && !after.de2.go, `${tag} decline link of the declined tutor: Nothing to decline`, after.de2);
  check(!after.ap2.go, `${tag} approve link of the declined tutor: no Approve button`, after.ap2);
  // ── R5-1 (fix round 6): the approve page decides either way in one visit ──
  {
    const t3 = `r5t3-${engine}@example.com`, t4 = `r5t4-${engine}@example.com`;
    const askFor = async (list, t) => { await sp.evaluate((l) => SATPREP_ACCOUNT.backend.setParentContacts(l), list); return (await mail(sp, mum, /Approve a tutor/)).find(m => m.text.includes(t)); };
    const m3 = await askFor([t1, t3], t3);
    const ap3 = m3 && m3.links.find(l => /a=approve/.test(l.url)).url;
    const pg = await ctx.newPage();
    await pg.goto(ap3, { waitUntil: "load" }); await pg.waitForSelector("#cfAlt:not([hidden])", { timeout: 10000 }).catch(() => {});
    const both = { title: await title(pg), go: await goText(pg), alt: await pg.$eval("#cfAlt", e => e.hidden ? "" : e.textContent) };
    check(/^Approve /.test(both.title) && both.go === "Approve" && both.alt === "Decline", `${tag} R5-1: the approve page shows Approve and Decline together`, both);
    await layout(pg, tag, "approve-both");
    await pg.reload({ waitUntil: "load" }); await settle(pg);
    check(await pg.$eval("#cfAlt", e => !e.hidden && e.textContent === "Decline"), `${tag} approve page reloaded before pressing: Approve and Decline still there`, await state(pg));
    await pg.click("#cfAlt");
    check(await waitTitle(pg, /^Declined$/), `${tag} R5-1: Decline on the approve page declines`, await state(pg));
    check(!(await sp.evaluate(() => SATPREP_ACCOUNT.backend.currentUser())).contacts.some(c => c.email === t3) && (await mail(sp, t3, /./, 3)).length === 0 && !(await mail(sp, mum, /You approved/, 3)).some(m => m.subject.includes(t3)),
      `${tag} R5-1: the declined request is deleted; nobody emails the tutor; no approval notice`);
    await pg.reload({ waitUntil: "load" }); await settle(pg);
    const rl = await state(pg);
    check(/Already decided/.test(rl.title) && !rl.go, `${tag} bug 3: reloading after Decline says Already decided (not "doesn't work"), no button`, rl);
    await pg.goto(ap3, { waitUntil: "load" }); await settle(pg);
    check(!(await goText(pg)), `${tag} the approve link after Decline on its page: no Approve button`, await state(pg));
    await pg.close();
    const m4 = await askFor([t1, t4], t4);
    const pg4 = await ctx.newPage();
    await pg4.goto(m4.links.find(l => /a=approve/.test(l.url)).url, { waitUntil: "load" }); await pg4.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
    await pg4.click("#cfGo");
    check(await waitTitle(pg4, /^Approved$/) && /emailed you about it/.test(await text(pg4)), `${tag} R5-1: Approve on the approve page, which says the parent was emailed too`, await state(pg4));
    const yes4 = (await mail(sp, mum, /You approved/)).filter(m => m.subject.includes(t4));
    check(yes4.length === 1 && /If this wasn't you/.test(yes4[0].text), `${tag} R5-1: "You approved ${t4}" email to the parent`, yes4.map(m => m.subject));
    // The notice's manage link removes the adult (the "it wasn't me" path).
    const rmUrl = yes4.length && yes4[0].links.find(l => /a=manage/.test(l.url)).url;
    await pg4.goto(rmUrl, { waitUntil: "load" }); await waitTitle(pg4, /Your consent settings/); await pg4.click("#cfGo");
    check(await waitTitle(pg4, /Manage your consent/), `${tag} R5-1: the notice's link opens the manage page`);
    await pg4.click(`button[aria-label="Remove ${t4}"]`); await sleep(900);
    check(/Removed/.test(await pg4.$eval("#cfSaved", e => e.textContent)) && !(await sp.evaluate(() => SATPREP_ACCOUNT.backend.currentUser())).contacts.some(c => c.email === t4), `${tag} R5-1: ... and removes the approved adult`);
    await pg4.close();
  }
  // ── Manage → Withdraw → Reload / Back / Reload / Forward ──
  await mp.click("text=Withdraw consent and delete the account");
  await mp.waitForURL(/a=revoke/, { timeout: 10000 });
  check(await waitTitle(mp, /Withdraw consent/), `${tag} manage → withdraw page`);
  await mp.reload({ waitUntil: "load" }); await settle(mp);
  check(/Withdraw consent/.test(await title(mp)) && /Withdraw consent and delete/.test(await goText(mp)), `${tag} withdraw page reload: still the withdraw page`, await state(mp));
  await mp.goBack({ waitUntil: "load" }); await settle(mp);
  check(/Manage your consent/.test(await title(mp)), `${tag} Back from withdraw: manage page`, await state(mp));
  await mp.reload({ waitUntil: "load" }); await settle(mp);
  check(/Manage your consent/.test(await title(mp)) && (await extra(mp)).includes(t1), `${tag} manage page reload after Back: still the manage page`, await state(mp));
  await mp.goForward({ waitUntil: "load" }); await settle(mp);
  check(/Withdraw consent/.test(await title(mp)), `${tag} Forward: withdraw page`, await state(mp));
  await mp.goBack({ waitUntil: "load" }); await settle(mp);
  // Bug 4 (fix round 6): Withdraw is a button (it needs this tab's session),
  // so Ctrl+click or middle-click can't open it in a new tab where it would
  // fail; it opens the withdraw page in this tab.
  check(await mp.$eval("#cfExtra .btn-danger", e => e.tagName === "BUTTON" && !e.closest("a")), `${tag} bug 4: the manage page's Withdraw control is a button, not a link`);
  const pagesBefore = ctx.pages().length;
  await mp.click("text=Withdraw consent and delete the account", { modifiers: ["Control"] });
  await mp.waitForURL(/a=revoke/, { timeout: 10000 }).catch(() => {}); await settle(mp);
  check(ctx.pages().length === pagesBefore && await waitTitle(mp, /Withdraw consent/), `${tag} bug 4: Ctrl+click on Withdraw opens no new tab, and opens the withdraw page in this tab`, { pages: ctx.pages().length, before: pagesBefore, st: await state(mp) });
  await mp.goBack({ waitUntil: "load" }); await settle(mp);
  // The withdraw page's address typed or pasted into a new tab: a clear, working path.
  const nt = await ctx.newPage();
  await nt.goto(BASE + "confirm.html?a=revoke&backend=mock", { waitUntil: "load" }); await settle(nt);
  const ntState = await state(nt);
  check(/Open this page from your email or your settings/.test(ntState.title) && /Get new links/.test(ntState.extra) && !ntState.go, `${tag} bug 4: the withdraw page in a new tab (no session) says how to open it, with a way to new links, and no delete button`, ntState);
  await layout(nt, tag, "withdraw-new-tab");
  await nt.close();
  // ── Timed-out manage page ──
  const sess = await mp.evaluate(() => sessionStorage.getItem("satprep:link:manage"));
  await mockDb(mp, "db.links[a].exp = Date.now() - 1000; return !!db.links[a];", sess);
  await mp.click("text=Stop my daily reports"); await settle(mp);
  const to = await state(mp);
  check(/timed out/.test(to.title) && /Get a new link/.test(to.extra), `${tag} manage page after 30 minutes: "This page has timed out" with a way to new links`, to);
  await layout(mp, tag, "timed-out");
  await mp.reload({ waitUntil: "load" }); await settle(mp);
  check(/timed out/.test(await title(mp)), `${tag} timed-out page reloaded: still timed out`, await state(mp));
  // ── Used link in a new tab; expired link ──
  const used = await ctx.newPage(); await used.goto(manageUrl, { waitUntil: "load" }); await settle(used);
  check(/been used/.test(await title(used)) && /Get a new link/.test(await extra(used)), `${tag} used manage link in a new tab: used, with get-links`, await state(used));
  await layout(used, tag, "used");
  for (let i = 0; i < 2; i++) { await used.reload({ waitUntil: "load" }); await settle(used); }
  check(/been used/.test(await title(used)) && /Get a new link/.test(await extra(used)) && !(await used.url()).includes("#"), `${tag} bug 3: the used page reloaded twice: still "This link has been used", with get-links`, await state(used));
  await used.close();
  const gl = await ctx.newPage();
  await gl.goto(BASE + "confirm.html?a=parent&backend=mock", { waitUntil: "load" });
  await gl.fill("#cfExtra input[type=email]", mum); await gl.click("#cfExtra button[type=submit]"); await waitTitle(gl, /Check your email/);
  const fresh = (await mail(sp, mum, /links/i)).pop();
  const fm = fresh.links.find(l => /a=manage/.test(l.url)).url;
  await mockDb(gl, "const t = a.split('#t=')[1]; db.links[t].exp = Date.now() - 1000; return true;", fm);
  await gl.goto(fm, { waitUntil: "load" }); await settle(gl);
  check(/expired/.test(await title(gl)) && /Get a new link/.test(await extra(gl)), `${tag} expired manage link: "This link has expired" with get-links`, await state(gl));
  await layout(gl, tag, "expired");
  await gl.reload({ waitUntil: "load" }); await settle(gl);
  check(/expired/.test(await title(gl)), `${tag} bug 3: the expired page reloaded: still expired`, await state(gl));
  // ── Unsubscribe from a report + resume ──
  // The student practises a set first (a report needs practice in the last week).
  await sp.bringToFront();
  await sp.evaluate(() => showScreen("landing")).catch(() => {});
  await sp.click(".section-card[data-section=math]");
  await sp.waitForFunction(() => !document.getElementById("quiz").hidden, null, { timeout: 60000 });
  for (let i = 0; i < 12; i++) {
    if (await sp.evaluate(() => !document.getElementById("results").hidden)) break;
    await sp.evaluate((i) => { const q = currentQuestions[currentIndex];
      if (q._spr) { const inp = document.getElementById("sprInput"); inp.value = q.answers[0]; inp.dispatchEvent(new Event("input", { bubbles: true })); }
      else selectOption(i % 3 ? q.correct : (q.correct + 1) % 4);
      document.getElementById("submitBtn").click(); }, i);
    await sleep(200);
    await sp.evaluate(() => document.getElementById("nextBtn").click());
    await sleep(120);
  }
  await sp.evaluate(async () => { await SATPREP_ACCOUNT.engine.syncNow(); await SATPREP_ACCOUNT.backend.clearOutbox(); await SATPREP_ACCOUNT.backend.runDailyReport({ force: true, now: new Date(Date.now() + 86400000) }); });
  const rep = (await outbox(sp)).find(m => m.to === mum);
  const un = rep && rep.links.find(l => /a=unsubscribe/.test(l.url));
  if (un) {
    info(`${tag} scanner on the unsubscribe link: ${await scanner(ctx, un.url)}`);
    const up = await ctx.newPage(); await up.goto(un.url, { waitUntil: "load" }); await up.waitForSelector("#cfGo:not([hidden])");
    await up.click("#cfGo"); check(await waitTitle(up, /Done/), `${tag} Stop these emails`);
    await up.click("text=Turn the reports back on"); check(await waitTitle(up, /back on/), `${tag} reports back on`);
    await up.close();
  } else check(false, `${tag} report with an unsubscribe link`, (await outbox(sp)).map(m => m.to + " " + m.subject));
  // ── Withdraw with the fresh withdraw link ──
  const fr = fresh.links.find(l => /a=revoke/.test(l.url)).url;
  await gl.goto(fr, { waitUntil: "load" }); await gl.waitForSelector("#cfGo:not([hidden])");
  await gl.click("#cfSureRow"); await gl.click("#cfGo");
  check(await waitTitle(gl, /Account deleted/), `${tag} withdraw: Account deleted`);
  await gl.goBack({ waitUntil: "load" }).catch(() => {}); await settle(gl);
  info(`${tag} Back after deleting: ${JSON.stringify(await state(gl))}`);
  await gl.goForward({ waitUntil: "load" }).catch(() => {}); await settle(gl);
  const fwd = await state(gl);
  check(!/Withdraw consent and delete/.test(fwd.go), `${tag} Forward to the withdraw page after deleting: no delete button`, fwd);
  check(errors.length === 0, `${tag} no page errors`, errors.slice(0, 5));
  await browser.close();
}

(async () => {
  for (const e of ENGINES) { console.log(`\n=== ${e} ===`); try { await run(e); } catch (err) { check(false, `${e} crashed`, String(err && err.stack || err)); } }
  process.exit(L.summary() ? 1 : 0);
})();
