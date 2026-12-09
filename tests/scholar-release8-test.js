#!/usr/bin/env node
/*
 * Scholarship release 8, round 2 (scholar-passage-8, 2026-12-09): the small additions that ship
 * with the passage-set levels.
 *
 *   node tests/scholar-release8-test.js          Node checks, then the browser
 *   node tests/scholar-release8-test.js node     Node checks only
 *
 * Node:
 *   - task 1 (compliance ruling option d, reports/compliance/2026-12-09-scholar-fixes-7-delta-
 *     35111c60.md): parent.js has ADD_CHILD_OPEN = false, with a comment that says why and points
 *     to the ruling and ops/backlog.md; the add button, the auto-opened form, the click and the
 *     submit all go through it; the form and backend.addChild stay (easy to restore); the
 *     backlog has the "Reopen Add a child" item; privacy.html's "Parents and child profiles"
 *     says parents can't add new child profiles at present and existing ones keep working, with
 *     no promise of a date; "Last updated" (brand.js PRIVACY_UPDATED) is today's;
 *   - task 3: privacy.html and trademarks/ write "Back to&nbsp;<span data-brand>"; the
 *     past-papers column header ties "+2" to "correct" (core/pyq.js, and core/strings.js
 *     mk.noNeg, which the page's translator writes in English too) and the Marathi
 *     "बरोबर उत्तराला +२ गुण" is one unbreakable phrase (mk.noNeg), also through the translator; auth/confirm, confirm.html, checkout.html and admin.html
 *     load config.js and backend.js at index.html's versions; the comments at account.js and
 *     backend.js no longer say the parent page has a birth-year form;
 *   - versions: parent.js, core/strings.js and core/pyq.js bumped in index.html; SHELL 139+.
 * Browser (a Render-like build with family accounts on, tests/route-server.js, port
 * SCHOLAR_RELEASE8_PORT, default 5923; mock backend):
 *   - a parent with no children: the parent page has no "Add a child" button or form, no
 *     13-to-17 box, and says plainly "There are no child profiles on this account."; at 360
 *     no sideways scroll;
 *   - the same parent with a PIN and two children set up before (through the backend): both
 *     cards, still no "Add a child", "Who's practising?" in the header, Rename still works; a
 *     stray "add-open" click or "add" form submit adds nothing;
 *   - privacy.html and trademarks/ at 360 and 1366: a visible gap between "Back to" and
 *     "ExamStdy";
 *   - msse-4 and msse-7 past papers, English and Marathi, at 1024, 1280 and 1366: the marks
 *     phrase in each column header sits on one line;
 *   - no console errors.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;
if (!process.env.SATPREP_MINOR_ACCOUNTS) process.env.SATPREP_MINOR_ACCOUNTS = "on";

const ROOT = L.ROOT;
const PORT = Number(process.env.SCHOLAR_RELEASE8_PORT || 5923);
const NODE_ONLY = process.argv[2] === "node";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const PHONE = { width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const year = new Date().getFullYear();
const NBSP = " ";
const noComments = (s) => s.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "");

function nodeChecks() {
  // ── Task 1: "Add a child" hidden ──
  const parent = read("parent.js"), code = noComments(parent);
  const flag = /\n((?:\s*\/\/.*\n)+)\s*const ADD_CHILD_OPEN = false;/.exec(parent);
  check(!!flag && /2026-12-09-scholar-fixes-7-delta-35111c60\.md/.test(flag[1]) && /ops\/backlog\.md/.test(flag[1]) && /13 and 17/.test(flag[1]) && /May 2027/.test(flag[1]),
    "task 1: parent.js has ADD_CHILD_OPEN = false, with a comment giving the reason, the ruling and the backlog item", flag && flag[1].slice(0, 200));
  check(/if \(!kids\.length && ADD_CHILD_OPEN\) addOpen = true;/.test(code)
    && /\(!ADD_CHILD_OPEN \? "" : addOpen \? addFormHtml\(\) : `<p><button type="button" class="btn btn-primary" data-ph="add-open">Add a child<\/button><\/p>`\)/.test(code)
    && /act === "add-open" && ADD_CHILD_OPEN/.test(code) && /kind === "add"\) \{\s*if \(!ADD_CHILD_OPEN\) return;/.test(code),
    "task 1: the button, the auto-opened form (no children), the click and the submit all go through ADD_CHILD_OPEN");
  check(/function addFormHtml\(\)/.test(code) && /ctx\.backend\.addChild\(/.test(code) && /async addChild\(/.test(read("backend.js")),
    "task 1: the form, its submit and backend.addChild are kept (restoring is one flag)");
  const subBlock = (/const sub = [\s\S]*?;\n/.exec(code) || [""])[0];
  check(/: `There are no child profiles on this account\.`;/.test(subBlock) && !/soon|later|May 2027|being added|not available/i.test(subBlock),
    "task 1: the zero-children text is plain, with no promise or downplaying");
  check(/\*\*Reopen "Add a child"\*\*[\s\S]{0,400}ADD_CHILD_OPEN/.test(read("ops/backlog.md")), "task 1: ops/backlog.md has the \"Reopen Add a child\" item");
  const priv = read("privacy.html").replace(/\s+/g, " ");
  const parents = (/<h2 id="parents">[\s\S]*?<\/p>/.exec(priv) || [""])[0];
  check(parents.includes("Parents can't add new child profiles at present; the profiles already added keep working as described here.") && !/coming soon|from May|in 2027 we/i.test(parents),
    "task 1: privacy.html says parents can't add new child profiles at present and existing ones keep working (no date promised)", parents.slice(-260));
  check(/const PRIVACY_UPDATED = "2026-12-09";/.test(read("supabase/functions/_shared/brand.js")), "task 1: \"Last updated\" (PRIVACY_UPDATED) is the day of the change, 2026-12-09");

  // ── Task 2: stale tests retired ──
  const fin = noComments(read("tests/p4c-final-parent-test.js"));
  check(!/parent-needed|\[data-go="parent-signup"\]|data-panel="parent-signup"|#phAdd button/.test(fin) && /seedFamily\(/.test(fin),
    "task 2: p4c-final-parent's picker path no longer waits for the removed age routing, parent sign-up or add form");
  check(!/change it on the parent page\)\. Your country/.test(noComments(read("tests/msse-polish2-test.js"))), "task 2: msse-polish2 N4 no longer pins the removed parent-page phrase");

  // ── Task 3 ──
  for (const f of ["privacy.html", "trademarks/index.html"]) {
    check(/← Back to&nbsp;<span data-brand><\/span><\/a>/.test(read(f)), `task 3: ${f}: "Back to&nbsp;" before the brand (inline-flex drops a plain space)`);
  }
  const pyq = read("core/pyq.js");
  check(/markingText\(m\)\.replace\(\/\(\[\+−\]\\d\[\\d\.\]\*\) \/g, "\$1\\u00a0"\)/.test(pyq), "task 3: core/pyq.js ties a mark to its word with a no-break space in the column header");
  const store = {};
  const ctx = { console, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("core/strings.js"), ctx, { filename: "core/strings.js" });
  vm.runInContext(read("core/i18n.js"), ctx, { filename: "core/i18n.js" });
  const S = ctx.I18N_STRINGS["mk.noNeg"];
  // The English too: on the scholarship pages the translator writes this entry in English as well.
  check(S && S.en === `{n}${NBSP}correct, no negative marking` && S.mr === `बरोबर${NBSP}उत्तराला${NBSP}{n}${NBSP}गुण, वजा गुण नाहीत`, "task 3: mk.noNeg keeps \"{n} correct\" and \"बरोबर उत्तराला {n} गुण\" together (no-break spaces)", S);
  ctx.I18N.set("mr");
  const sub = ctx.I18N.translate(`75 questions · 1 hour 30 minutes · +2${NBSP}correct, no negative marking`);
  check(typeof sub === "string" && sub.includes(`बरोबर${NBSP}उत्तराला${NBSP}+२${NBSP}गुण`), "task 3: the column header as the page writes it (with the English no-break space) translates, and keeps the Marathi phrase whole", sub);
  ctx.I18N.set("en");
  const idx = read("index.html");
  const ver = (txt, f) => ((new RegExp('src="' + f.replace(".", "\\.") + '\\?v=(\\d+)"').exec(txt)) || [])[1];
  const want = { "config.js": ver(idx, "config.js"), "backend.js": ver(idx, "backend.js") };
  const pages = { "auth/confirm/index.html": ["config.js", "backend.js"], "confirm.html": ["config.js", "backend.js"], "checkout.html": ["config.js", "backend.js"], "admin.html": ["config.js", "backend.js"] };
  const off = [];
  for (const [f, files] of Object.entries(pages)) for (const s of files) { const v = ver(read(f), s); if (v !== want[s]) off.push(`${f} ${s}?v=${v} (index ${want[s]})`); }
  check(want["config.js"] && want["backend.js"] && off.length === 0, `task 3: the other pages load config.js?v=${want["config.js"]} and backend.js?v=${want["backend.js"]}, as index.html does`, off);
  check(!/update_my_birth_year\(\) stays for the parent page/.test(read("account.js")) && !/the parent page only since/.test(read("backend.js")),
    "task 3: account.js and backend.js comments no longer say the parent page has a birth-year form");

  // ── Versions ──
  check(Number(ver(idx, "core/strings.js")) >= 15 && Number(ver(idx, "core/pyq.js")) >= 17 && Number((/data-parent-src="parent\.js\?v=(\d+)"/.exec(idx) || [])[1]) >= 18,
    "versions: index.html loads core/strings.js v15+, core/pyq.js v17+, parent.js v18+");
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(sw && Number(sw[1]) >= 139, "versions: sw.js SHELL_VERSION 139 or later", sw && sw[1]);
}

// ── Browser: the parent page ──
async function parentChecks(browser, base, errors) {
  const HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } };
  const bctx = await browser.createBrowserContext();
  const pp = await bctx.newPage();
  pp.on("pageerror", err => errors.push("parent: " + err.message));
  pp.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::|mock email/.test(m.text())) errors.push("parent: " + m.text()); });
  await pp.setViewport({ width: 1280, height: 900 });
  await pp.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; try { localStorage.setItem("examstdy.lang", "en"); } catch (_) {} }, HOOK);
  await pp.goto(base, { waitUntil: "networkidle0" });
  await L.waitScreen(pp, "examPicker");
  // A parent account made before 2026-11-29 (no screen reaches the parent sign-up).
  const EMAIL = "parent-r8@example.com";
  await pp.evaluate((e, y) => SATPREP_ACCOUNT.backend.signUpParent({ email: e, password: "parent-pass-8", birthYear: y, country: "IN" }), EMAIL, year - 40);
  let mail = null;
  for (let i = 0; i < 40 && !mail; i++) { mail = (await pp.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(x => x.to === EMAIL && /Confirm your ExamStdy email/.test(x.subject)); if (!mail) await L.sleep(150); }
  await pp.goto(mail.links[0].url, { waitUntil: "networkidle0" });
  const onParent = await pp.waitForFunction(() => { const a = document.getElementById("authScreen"), m = document.getElementById("parentMain"); return a && a.hidden && m && !m.hidden && document.querySelector("#parentHome .parent-intro"); }, { timeout: 30000 }).then(() => true).catch(() => false);
  check(onParent, "task 1: a parent with no children opens the parent page");
  const page = () => pp.evaluate(() => {
    const h = document.getElementById("parentHome");
    return { form: !!document.getElementById("phAdd"), button: !!h.querySelector('[data-ph="add-open"]'), age: !!h.querySelector('[name="age1317"]') || /13 and 17|13 to 17/.test(h.textContent),
      addText: /Add a child|Add child|Add each child/.test(h.textContent), sub: (h.querySelector(".picker-sub") || {}).textContent || "", kids: h.querySelectorAll(".ph-kid").length,
      identity: !!h.querySelector("[data-identity-note]"), picker: !document.getElementById("parentPicker").hidden, text: h.textContent };
  });
  const z = await page();
  info("zero children: " + JSON.stringify({ ...z, text: undefined }));
  check(!z.form && !z.button && !z.age && !z.addText, "task 1: no children: no \"Add a child\" button or form, no 13-to-17 box", z);
  check(z.sub === "There are no child profiles on this account." && !/soon|later|May 2027|being added|not available yet/i.test(z.sub) && z.kids === 0 && !z.identity,
    "task 1: no children: the plain line \"There are no child profiles on this account.\" (no promise of a date)", z.sub);
  await pp.setViewport(PHONE);
  await L.sleep(300);
  check(await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, "task 1: no children: the parent page at 360 has no sideways scroll");
  await pp.setViewport({ width: 1280, height: 900 });

  // A family set up before: the parent PIN and two children through the backend.
  let err = null;
  try { await L.seedFamily(pp, { ppin: "1357", kids: [{ name: "Asha", pin: "2580" }, { name: "Ravi", pin: "4826" }] }); } catch (e) { err = String(e && e.message || e); }
  await pp.waitForFunction(() => document.querySelectorAll(".ph-kid").length === 2, { timeout: 15000 }).catch(() => null);
  const two = await page();
  check(!err && two.kids === 2 && !two.form && !two.button && !two.age && !two.addText && two.picker && two.identity && /^Your children practise on a device where you're signed in/.test(two.sub),
    "task 1: existing children: both cards, \"Who's practising?\" in the header, the intro says how they practise, still no \"Add a child\"", { err, ...two, text: undefined });
  // Stray attempts add nothing: an "add-open" click and an "add" form submit.
  const stray = await pp.evaluate(async () => {
    const h = document.getElementById("parentHome");
    const b = document.createElement("button"); b.type = "button"; b.dataset.ph = "add-open"; h.appendChild(b); b.click();
    await new Promise(r => setTimeout(r, 300));
    const opened = !!document.getElementById("phAdd");
    const f = document.createElement("form"); f.dataset.phForm = "add";
    f.innerHTML = '<input name="name" value="Extra"><input name="pin" value="3690"><input name="pin2" value="3690"><input type="checkbox" name="age1317" checked><input type="checkbox" name="agree" checked><select name="report"><option value="weekly" selected></option></select><p data-error hidden></p><button type="submit">x</button>';
    h.appendChild(f); f.querySelector("button").click();
    await new Promise(r => setTimeout(r, 800));
    return { opened, n: (await SATPREP_ACCOUNT.backend.listChildren()).length };
  });
  check(!stray.opened && stray.n === 2, "task 1: a stray \"add-open\" click opens no form and a stray \"add\" submit adds no child", stray);
  await pp.evaluate(() => PARENT_HOME.refresh());
  // Managing an existing child still works: Rename.
  const id = await pp.$eval(".ph-kid", k => k.dataset.kid);
  await pp.click(`[data-ph="rename"][data-id="${id}"]`);
  await pp.waitForSelector(`[data-ph-form="rename"][data-id="${id}"]`);
  await pp.evaluate((id) => { const f = document.querySelector(`[data-ph-form="rename"][data-id="${id}"]`); f.elements.name.value = "Asha R"; f.querySelector("button[type=submit]").click(); }, id);
  const renamed = await pp.waitForFunction(() => /Name saved/.test(document.getElementById("parentHome").textContent), { timeout: 10000 }).then(() => true).catch(() => false);
  const names = await pp.evaluate(async () => (await SATPREP_ACCOUNT.backend.listChildren()).map(k => k.name).sort());
  check(renamed && names.join() === "Asha R,Ravi", "task 1: an existing child can still be renamed", names);
  await pp.setViewport(PHONE);
  await L.sleep(300);
  check(await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, "task 1: with children: the parent page at 360 has no sideways scroll");
  await bctx.close();
}

// ── Browser: "Back to ExamStdy" ──
async function backLinkChecks(browser, base, errors) {
  for (const f of ["privacy.html", "trademarks/"]) for (const vp of [PHONE, { width: 1366, height: 900, deviceScaleFactor: 1 }]) {
    const page = await browser.newPage();
    page.on("pageerror", err => errors.push(f + ": " + err.message));
    await page.setViewport(vp);
    await page.goto(base + f, { waitUntil: "networkidle0" });
    const r = await page.evaluate(() => {
      const a = document.querySelector(".policy .back"), span = a.querySelector("[data-brand]");
      const t = a.firstChild, n = t.nodeValue.replace(/\s+$/, "").length;
      const rg = document.createRange(); rg.setStart(t, 0); rg.setEnd(t, n);
      const tr = rg.getBoundingClientRect(), sr = span.getBoundingClientRect();
      return { text: a.textContent.replace(/\s+/g, " "), gap: Math.round((sr.left - tr.right) * 10) / 10, sameLine: Math.abs(sr.top - tr.top) < 4, brand: span.textContent, page: document.documentElement.scrollWidth - innerWidth };
    });
    info(`${f} ${vp.width}: ` + JSON.stringify(r));
    check(r.text === "← Back to ExamStdy" && r.brand === "ExamStdy" && r.sameLine && r.gap >= 2 && r.page <= 0, `task 3: ${f} at ${vp.width}: "← Back to ExamStdy" with a space before the brand (gap ${r.gap}px)`, r);
    await page.close();
  }
}

// ── Browser: the past-papers column header ──
async function openPack(browser, base, id, lang, errors) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(id + " " + lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(id + " " + lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang) => { try { localStorage.setItem("examstdy.lang", lang); } catch (_) {} }, lang);
  await page.setViewport({ width: 1024, height: 900, deviceScaleFactor: 1 });
  await page.goto(base + id + "/", { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 4000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => document.querySelector("#pyqTable tbody td"), { timeout: 30000 });
  await L.sleep(400);
  return page;
}
async function headerChecks(browser, base, errors) {
  for (const id of ["msse-4", "msse-7"]) for (const lang of ["en", "mr"]) {
    const page = await openPack(browser, base, id, lang, errors);
    for (const w of [1024, 1280, 1366]) {
      await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
      await L.sleep(250);
      const r = await page.evaluate((lang) => {
        const out = [];
        for (const sub of document.querySelectorAll("#pyqTable .pyq-col-sub")) {
          const walker = document.createTreeWalker(sub, NodeFilter.SHOW_TEXT);
          let t, hit = null;
          while ((t = walker.nextNode())) {
            const v = t.nodeValue;
            const m = lang === "mr" ? /बरोबर\s+उत्तराला\s+\+\S+\s+गुण/.exec(v) : /[+−][\d.]+\s+correct/.exec(v);
            if (m) { hit = { t, at: m.index, len: m[0].length, phrase: m[0] }; break; }
          }
          if (!hit) { out.push({ missing: sub.textContent }); continue; }
          const rg = document.createRange(); rg.setStart(hit.t, hit.at); rg.setEnd(hit.t, hit.at + hit.len);
          const tops = new Set([...rg.getClientRects()].filter(x => x.width > 0).map(x => Math.round(x.top)));
          out.push({ phrase: hit.phrase, nbsp: !/ /.test(hit.phrase), lines: tops.size });
        }
        return { lang: document.documentElement.lang, out };
      }, lang);
      const bad = r.out.filter(x => x.missing !== undefined || x.lines !== 1 || !x.nbsp);
      info(`${id} ${lang} ${w}: ` + JSON.stringify(r.out.map(x => x.missing !== undefined ? "missing" : x.lines)));
      check(r.lang === lang && r.out.length > 0 && bad.length === 0, `task 3: ${id} ${lang} ${w}: each column header's marks phrase ("${lang === "mr" ? "बरोबर उत्तराला +२ गुण" : "+2 correct"}") is on one line, joined by no-break spaces`, { lang: r.lang, bad });
    }
    await page.close();
  }
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub, compat: true });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  // The past papers signed in (the mock's test account), as the other scholarship suites; the
  // parent page and the policy pages from a fresh, signed-out browser.
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  const { browser: out } = await L.launch({ autologin: false, exam: null, viewport: { width: 1280, height: 900 } });
  try {
    await headerChecks(browser, base, errors);
    await parentChecks(out, base, errors);
    await backLinkChecks(out, base, errors);
  } catch (e) { check(false, "ran to the end", e.stack); } finally {
    await browser.close();
    await out.close();
    await new Promise(r => server.close(r));
  }
  check(errors.length === 0, "no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  nodeChecks();
  if (!NODE_ONLY) await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
