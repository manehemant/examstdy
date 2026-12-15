#!/usr/bin/env node
/*
 * Tester's Phase 4c round-2 retest: is the mock backend's tx() atomic?
 * tx() reads the whole "server" from IndexedDB, awaits the change, then writes
 * the whole thing back, so two calls that overlap (in one page, or two tabs)
 * can overwrite each other. outbox() is a tx too (it sends due follow-ups),
 * and the mock inbox calls it on a timer and on every email.
 * Fix round 3: the server (and the mock) only store the synced keys (R9), so
 * the writes go to those keys, each from its current rev.
 *   node tests/p4c-r2-mock-atomic-test.js
 */
// Written for the student-consent path (under-18 and non-India accounts of their own): the mock's rules from before the family picker.
process.env.SATPREP_LEGACY_MINOR_RULES = "1";
const L = require("./lib");
const { check, info, BASE } = L;
const YEAR = new Date().getFullYear();
(async () => {
  const { browser } = await L.launch({ autologin: false });
  const p = await browser.newPage();
  await p.goto(BASE + "privacy.html?backend=mock", { waitUntil: "load" });
  await p.evaluate(async () => {
    for (const s of ["config.js", "consent.js", "backend.js"]) await new Promise((res, rej) => { const el = document.createElement("script"); el.src = s; el.onload = res; el.onerror = rej; document.head.appendChild(el); });
    window.B = SATPREP_BACKEND.create(); await B.init();
  });
  await p.evaluate(async (by) => { await B.signInWithGoogle({ email: "atomic@example.com" }); await B.completeProfile({ birthYear: by, country: "US", grade: 9 }); }, YEAR - 30);
  // 1. One page: 20 saveProgress calls each racing an outbox() call.
  const r1 = await p.evaluate(async () => {
    const KEYS = [...SATPREP_BACKEND.PROGRESS_KEYS].filter(k => k !== "_digest");
    const revOf = async (key) => { const r = (await B.loadProgress({ since: null })).rows.find(x => x.key === key); return r ? r.rev : 0; };
    let lost = 0;
    for (let i = 0; i < 20; i++) {
      const key = KEYS[i % KEYS.length];
      const [s] = await Promise.all([B.saveProgress({ key, value: { i }, meta: {}, baseRev: await revOf(key) }), B.outbox()]);
      const row = (await B.loadProgress({ since: null })).rows.find(r => r.key === key);
      if (s.ok && !(row && row.value && row.value.i === i)) lost++;
    }
    return lost;
  });
  info("[one page] acknowledged saveProgress writes missing afterwards: " + r1 + " / 20");
  check(r1 === 0, "[one page] a saveProgress acknowledged as ok is never lost when outbox() runs at the same time", r1);
  // 2. Two saveProgress on different keys at the same time.
  const r2 = await p.evaluate(async () => {
    const KEYS = [...SATPREP_BACKEND.PROGRESS_KEYS].filter(k => k !== "_digest");
    const revs = async () => Object.fromEntries((await B.loadProgress({ since: null })).rows.map(r => [r.key, r.rev]));
    let lost = 0;
    for (let i = 0; i < 20; i++) {
      const a = KEYS[(2 * i) % KEYS.length], b = KEYS[(2 * i + 1) % KEYS.length];
      const rv = await revs();
      await Promise.all([B.saveProgress({ key: a, value: { i, s: "a" }, meta: {}, baseRev: rv[a] || 0 }), B.saveProgress({ key: b, value: { i, s: "b" }, meta: {}, baseRev: rv[b] || 0 })]);
      const rows = (await B.loadProgress({ since: null })).rows;
      const got = (k, s) => rows.some(r => r.key === k && r.value && r.value.i === i && r.value.s === s);
      if (!got(a, "a") || !got(b, "b")) lost++;
    }
    return lost;
  });
  info("[one page] pairs of parallel writes with one lost: " + r2 + " / 20");
  check(r2 === 0, "[one page] two parallel saveProgress calls on different keys both persist", r2);
  // 3. Fix round 3: two tabs writing at the same time (the Web Lock across tabs).
  const p2 = await browser.newPage();
  await p2.goto(BASE + "privacy.html?backend=mock", { waitUntil: "load" });
  await p2.evaluate(async () => {
    for (const s of ["config.js", "consent.js", "backend.js"]) await new Promise((res, rej) => { const el = document.createElement("script"); el.src = s; el.onload = res; el.onerror = rej; document.head.appendChild(el); });
    window.B = SATPREP_BACKEND.create(); await B.init();
  });
  const KEYS = await p.evaluate(() => [...SATPREP_BACKEND.PROGRESS_KEYS].filter(k => k !== "_digest"));
  let lost3 = 0;
  for (let i = 0; i < 10; i++) {
    const a = KEYS[(2 * i) % KEYS.length], b = KEYS[(2 * i + 1) % KEYS.length];
    const revs = await p.evaluate(async () => Object.fromEntries((await B.loadProgress({ since: null })).rows.map(r => [r.key, r.rev])));
    const save = (pg, key, s) => pg.evaluate((k, v, rev) => B.saveProgress({ key: k, value: v, meta: {}, baseRev: rev }), key, { i, s }, revs[key] || 0);
    const [x, y] = await Promise.all([save(p, a, "a"), save(p2, b, "b"), p.evaluate(() => B.outbox()), p2.evaluate(() => B.outbox())]);
    const rows = await p2.evaluate(async () => (await B.loadProgress({ since: null })).rows);
    const got = (k, s) => rows.some(r => r.key === k && r.value && r.value.i === i && r.value.s === s);
    if (!x.ok || !y.ok || !got(a, "a") || !got(b, "b")) lost3++;
  }
  info("[two tabs] rounds with a lost write: " + lost3 + " / 10");
  check(lost3 === 0, "[two tabs] parallel writes from two tabs (with outbox() in both) all persist", lost3);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
