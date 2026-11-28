// Tester debug: old trial answers (NEET) carried over when the sign-up starts from SAT's card vs NEET's.
const L = require("./lib"); const RS = require("./route-server");
const sleep = (ms) => new Promise(r => setTimeout(r, ms)); const Y = new Date().getFullYear();
(async () => {
  const PUB = RS.build(); const PORT = Number(process.env.PROBE_PORT || 6361);
  const { server } = await RS.start({ port: PORT, dir: PUB }); const BASE = `http://127.0.0.1:${PORT}/`;
  const { browser } = await L.launch({ exam: null, autologin: false });
  for (const from of ["neet", "sat"]) {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage(); const log = L.instrument(page);
    await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true } }; });
    await page.emulateTimezone("Asia/Kolkata");
    await page.goto(BASE + "neet/", { waitUntil: "networkidle0" }); await page.waitForSelector("#pfGuest");
    const ids = await page.evaluate(async () => { const st = LOADER.forPack("neet"); const ds = await Promise.all(st.chunkIds().map(c => st.loadChunk(c)));
      const qs = [].concat(...ds.map(d => d.questions)).filter(q => q._levels && q._levels.neet && VARIETY.servable(q._levels.neet) && q.qtype === "mcq-single" && !q._set).slice(0, 2);
      localStorage.setItem("satprep:guest", JSON.stringify({ v: 1, exam: "neet", answers: qs.map(q => ({ p: "neet", id: q._id, ok: false, h: false })) })); return qs.map(q => [q._id, q._bank]); });
    if (from === "sat") { await page.goto(BASE, { waitUntil: "networkidle0" }); await page.click('.exam-option[data-exam="sat"]'); await page.waitForSelector("#pfGuest"); }
    await page.click('#pfGuest [data-guest-act="signup"]'); await sleep(500);
    await page.$eval('[data-panel="signup"] [name=birthYear]', (e, v) => { e.value = v; e.dispatchEvent(new Event("change", { bubbles: true })); }, String(Y - 30));
    await page.$eval('[data-panel="signup"] [name=country]', e => { e.value = "IN"; e.dispatchEvent(new Event("change", { bubbles: true })); });
    await page.click('[data-panel="signup"] button[type=submit]'); await sleep(500);
    await page.$eval('[data-panel="signup"] [name=email]', (e, v) => { e.value = v; }, from + "-imp@example.com");
    await page.$eval('[data-panel="signup"] [name=password]', e => { e.value = "adult-pass-1"; });
    await page.click('[data-panel="signup"] button[type=submit]'); await sleep(1500);
    const mail = await page.evaluate(async (e) => (await SATPREP_ACCOUNT.backend.outbox()).find(m => m.to === e), from + "-imp@example.com");
    await page.goto(mail.links[0].url, { waitUntil: "networkidle0" }); await sleep(5000);
    const r = await page.evaluate((ids) => ({ path: location.pathname, guest: localStorage.getItem("satprep:guest"), ws: WORKSPACE.current(), guestExam: localStorage.getItem("satprep:guest-exam"),
      seen: ids.map(([id, b]) => (localStorage.getItem("xp." + b + ".seen") || "").includes(id)), keys: Object.keys(localStorage).filter(k => k.startsWith("xp.")).join(",") }), ids);
    console.log(from, JSON.stringify(r), JSON.stringify(log.console.slice(0, 5)));
    await ctx.close();
  }
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
