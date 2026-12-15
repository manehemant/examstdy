#!/usr/bin/env node
/*
 * r43: the review line of a disputed key, in real Chrome on the committed tree (built as Render does).
 * msse-4 and msse-7, Marathi and English medium: a timed old-format paper with a disputed question is
 * started, submitted, and its review read: "MSCE's key" wording, no "official key", no optionMarks,
 * no raw {body}, no &#39;. UPSC 2017 GS Paper I: "UPSC's key". Console clean; 390px no sideways scroll.
 * Regression for B1: English must say "MSCE's key", never the paper code ("PUP's key", "PSS's key").
 */
const L = require("./lib");
const { check, info } = L;
const PORT = Number(process.env.R43_PORT || 5791), BASE = "http://127.0.0.1:" + PORT + "/";
const BAD = /official|optionMarks|\{body\}|&#39;|&amp;|undefined|\[object/i;
const CODE = /\b(PUP|PSS|PSE|UPS)'s/;

async function startKey(page, key) {
  await page.click(`[data-pyq-start="${key}"]`);
  await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
}
async function submitAndRead(page) {
  await page.click("#mkSubmitBtn");
  await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
  await page.click("#mkDlgSubmit");
  await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden; }, { timeout: 15000 });
  await L.sleep(600);
  return page.evaluate(() => [...document.querySelectorAll(".mk-review-list .pyq-dispute")].map(d => ({ text: d.textContent, html: d.innerHTML })));
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
async function goHome(page, id) {
  await page.click("#mkResHome").catch(() => {});
  await page.evaluate((x) => WORKSPACE.openExam(x), id);
  await page.waitForSelector("[data-pyq-start]", { timeout: 20000 });
}

(async () => {
  const pub = L.renderBuild(L.ROOT);
  const { server } = await require("./route-server").start({ port: PORT, dir: pub });
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 800 } });
  const errs = [];
  try {
    const page = await browser.newPage();
    const log = L.instrument(page);
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
    for (const id of ["msse-4", "msse-7"]) {
      await page.evaluate((x) => WORKSPACE.openExam(x), id);
      await page.waitForSelector("[data-medium]", { timeout: 20000 }).catch(() => {});
      for (const medium of ["mr", "en"]) {
        const has = await page.$(`#ehMediumCard [data-medium="${medium}"]`);
        if (has) await page.click(`#ehMediumCard [data-medium="${medium}"]`);
        else if (medium === "en") { await page.click("[data-medium-change]"); await page.waitForSelector('#ehMediumCard [data-medium="en"]'); await page.click('#ehMediumCard [data-medium="en"]'); }
        await page.waitForSelector("[data-pyq-start]", { timeout: 20000 });
        await L.sleep(500);
        const keys = (await page.$$eval("[data-pyq-start]", bs => [...new Set(bs.map(b => b.dataset.pyqStart))])).filter(k => !/\|2026\|/.test(k));
        for (const ui of ["mr", "en"]) {
        let found = 0;
        for (const key of keys) {
          if (found >= 1) break;
          await page.evaluate((l) => I18N.set(l), ui);
          await L.sleep(300);
          await page.waitForSelector("[data-pyq-start]", { timeout: 20000 });
          await startKey(page, key);
          const nd = await page.evaluate(() => MOCK.state().questions.filter(q => q._pyq && q._pyq.disputeNote).length);
          if (!nd) { await page.evaluate(() => { const b = document.getElementById("mkLeave"); if (b) b.click(); }); await L.sleep(300); await page.evaluate(() => { const d = document.getElementById("mkDialog"); if (d && d.open) { const b = [...d.querySelectorAll("button")].find(x => /leave|save|exit|सोड|बाहे/i.test(x.textContent)); if (b) b.click(); } }); await L.sleep(300);
            await page.evaluate((x) => WORKSPACE.openExam(x), id); await page.waitForSelector("[data-pyq-start]", { timeout: 20000 }); continue; }
          found++;
          const lang = await page.evaluate(() => document.documentElement.lang);
          const d = await submitAndRead(page);
          const tag = `${id}/${medium}-medium/ui-${ui}/${key.split("|").slice(0, 3).join("|")}`;
          info(`${tag} lang=${lang} disputes=${d.length}; first: ${d[0] && d[0].text}`);
          check(d.length === nd && d.length > 0, `${tag}: ${nd} disputed question(s) reviewed, ${d.length} notes shown`);
          check(d.every(x => !BAD.test(x.html)), `${tag}: no 'official', optionMarks, {body}, &#39; in the review notes`, d.filter(x => BAD.test(x.html)).map(x => x.text.slice(-120)));
          check(lang === ui, `${tag}: page language is ${ui}`, lang);
          if (ui === "en") {
            check(d.every(x => !CODE.test(x.text)), `${tag}: English note never names a paper code (PUP/PSS/PSE/UPS)`, d.map(x => x.text.slice(-70)));
            check(d.every(x => /Disputed key\./.test(x.text) && /Marked here by (MSCE's key|MSCE's provisional key|our solved key)\.$/.test(x.text.trim())) && d.some(x => /Marked here by MSCE's key\.$/.test(x.text.trim())), `${tag}: English note ends 'Marked here by MSCE's key.'`, d.map(x => x.text.slice(-70)));
          }
          else check(d.every(x => /येथे गुण (परीक्षा परिषदेच्या उत्तरसूचीनुसार|परीक्षा परिषदेच्या तात्पुरत्या उत्तरसूचीनुसार|आम्ही प्रश्न स्वतः सोडवून तयार केलेल्या उत्तरसूचीनुसार) दिले आहेत\.$/.test(x.text.trim())), `${tag}: Marathi line 'येथे गुण परीक्षा परिषदेच्या उत्तरसूचीनुसार दिले आहेत.'`, d.map(x => x.text.slice(-80)));
          await L.shot(page, `r43-${id}-${medium}-ui${ui}-review-1280`, false);
          check(await overflow(page) <= 0, `${tag}: results 1280 no sideways scroll`);
          await page.setViewport({ width: 390, height: 844 });
          await L.sleep(300);
          const el = await page.$(".pyq-dispute"); if (el) await el.evaluate(e => e.scrollIntoView({ block: "center" }));
          await L.shot(page, `r43-${id}-${medium}-ui${ui}-review-390`, false);
          check(await overflow(page) <= 0, `${tag}: results 390 no sideways scroll`, await overflow(page));
          await page.setViewport({ width: 1280, height: 800 });
          await goHome(page, id);
        }
        check(found > 0, `${id}/${medium}/${ui}: an old-format paper with a disputed key found`, found);
        }
      }
    }
    // UPSC 2017 GS I
    await page.evaluate(() => WORKSPACE.openExam("upsc-pre"));
    await page.waitForSelector("[data-pyq-start]", { timeout: 30000 });
    const ukey = await page.evaluate(() => PYQ.sittings(RUNNER.pack()).find(x => x.year === 2017 && x.paper === "gs1").key);
    await startKey(page, ukey);
    const u = await submitAndRead(page);
    info("UPSC 2017: " + u.map(x => x.text.slice(-60)).join(" | "));
    check(u.length === 2 && u.every(x => /UPSC's key\. Many|UPSC's key: option/.test(x.text) && /Marked here by UPSC's key\.$/.test(x.text.trim()) && !BAD.test(x.html)), "UPSC 2017 GS I review: 'Marked here by UPSC's key.' x2, clean", u.map(x => x.text.slice(-80)));
    await L.shot(page, "r43-upsc2017-review-1280", false);
    await page.setViewport({ width: 390, height: 844 });
    await L.sleep(300);
    check(await overflow(page) <= 0, "UPSC review 390 no sideways scroll");
    await L.shot(page, "r43-upsc2017-review-390", false);
    errs.push(...log.errors, ...log.console.filter(c => /^error/i.test(c)), ...log.failed);
    check(errs.length === 0, "no page errors, console errors or failed requests", errs.slice(0, 8));
  } catch (e) { check(false, "suite crashed", String(e && e.stack || e)); } finally { await browser.close(); server.close(); }
  process.exit(L.summary() ? 1 : 0);
})();
