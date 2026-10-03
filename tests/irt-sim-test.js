#!/usr/bin/env node
/*
 * IRT scoring realism, independently, with the app's own module builder and data:
 * score tables per test/route, monotonicity (single flips, swaps, number-right
 * inversions in simulated students), scale bounds, routing at the cut, pretest
 * exclusion, practice-set estimates.   node tests/irt-sim-test.js
 */
const L = require("./lib");
const { check, info, BASE } = L;

(async () => {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate(() => loadSections(["reading", "writing", "math"]));

  const r = await page.evaluate(() => {
    let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const P = (q) => IRT.itemParams(q);
    const build = (section, n, tier, test) => buildModule({ section, n, tier }, test, new Set(), new Set());
    const resp = (qs, pre, us) => qs.map((q, i) => (pre.includes(i) ? null : { ...P(q), u: us[i] })).filter(Boolean);
    const out = { tables: {}, bounds: {}, flips: {}, inversions: {}, swaps: {}, pretest: {}, routing: {}, practice: {} };
    for (const test of ["sat", "psat", "psat89"]) {
      const scale = IRT.SCALES[test];
      for (const section of ["rw", "math"]) {
        const key = test + "-" + section;
        // a fixed pair of module 1 + module 2 per route
        const m1 = build(section, 1, "standard", test);
        const mods = { harder: build(section, 2, "harder", test), easier: build(section, 2, "easier", test) };
        const all = (route) => { const m2 = mods[route]; const qs = m1.concat(m2); const pre = m1.pretest.concat(m2.pretest.map(i => i + m1.length)); return { qs, pre }; };
        // table: harder route at p% of scored questions right (random which), averaged over 200 draws
        const tab = {};
        for (const route of ["harder", "easier"]) {
          const { qs, pre } = all(route);
          const scored = qs.map((_, i) => i).filter(i => !pre.includes(i));
          for (const pct of [0, 0.25, 0.5, 0.7, 0.9, 1]) {
            let sum = 0, lo = 1e9, hi = -1e9;
            for (let k = 0; k < 200; k++) {
              const right = new Set(scored.slice().sort(() => rnd() - 0.5).slice(0, Math.round(pct * scored.length)));
              const us = qs.map((_, i) => (right.has(i) ? 1 : 0));
              const s = IRT.estimate(resp(qs, pre, us), scale).score;
              sum += s; lo = Math.min(lo, s); hi = Math.max(hi, s);
            }
            tab[route + " " + Math.round(pct * 100) + "%"] = Math.round(sum / 200) + " (" + lo + "–" + hi + ")";
          }
        }
        // easier route best: module 1 just under the cut, module 2 all right
        {
          const { qs, pre } = all("easier");
          // module 1: most right answers while staying under the cut
          const sc1 = m1.map((_, i) => i).filter(i => !m1.pretest.includes(i)).sort((a, b) => P(m1[a]).b - P(m1[b]).b);
          let best = -1;
          for (let k = sc1.length; k >= 0; k--) {
            const us1 = m1.map((_, i) => (sc1.slice(0, k).includes(i) ? 1 : 0));
            const th = IRT.eap(resp(m1, m1.pretest, us1)).theta;
            if (IRT.route(th, section) === "easier") {
              const us = qs.map((_, i) => (i < m1.length ? us1[i] : 1));
              best = Math.max(best, IRT.estimate(resp(qs, pre, us), scale).score);
              break;
            }
          }
          tab["easier best (M1 just under the cut, M2 all right)"] = best;
        }
        out.tables[key] = tab;
        out.bounds[key] = { allWrongHarder: IRT.estimate(resp(all("harder").qs, all("harder").pre, all("harder").qs.map(() => 0)), scale).score,
          allRightHarder: IRT.estimate(resp(all("harder").qs, all("harder").pre, all("harder").qs.map(() => 1)), scale).score,
          allRightEasier: IRT.estimate(resp(all("easier").qs, all("easier").pre, all("easier").qs.map(() => 1)), scale).score,
          theta0: IRT.toScale(IRT.scaleFraction(0), scale) };
        // simulated students: θ ~ N(0,1), responses from the model, route by M1
        const studs = [];
        for (let s = 0; s < 1500; s++) {
          let z = 0; for (let k = 0; k < 12; k++) z += rnd(); const theta = z - 6;
          const us1 = m1.map(q => (rnd() < IRT.prob(theta, P(q)) ? 1 : 0));
          const route = IRT.route(IRT.eap(resp(m1, m1.pretest, us1)).theta, section);
          const m2 = mods[route];
          const us2 = m2.map(q => (rnd() < IRT.prob(theta, P(q)) ? 1 : 0));
          const { qs, pre } = all(route);
          const us = us1.concat(us2);
          const est = IRT.estimate(resp(qs, pre, us), scale);
          const nr = us.filter((u, i) => u && !pre.includes(i)).length;
          studs.push({ theta, route, nr, score: est.score, th: est.theta, us, qs, pre });
        }
        // number-right inversions within the same route (same questions)
        let pairs = 0, inv = 0, invBig = 0, maxGap = 0;
        for (const route of ["harder", "easier"]) {
          const g = studs.filter(x => x.route === route);
          for (let i = 0; i < g.length; i++) for (let j = 0; j < g.length; j++) {
            if (g[i].nr < g[j].nr) { pairs++; if (g[i].score > g[j].score) { inv++; const gap = g[i].score - g[j].score; maxGap = Math.max(maxGap, gap); if (gap >= 30) invBig++; } }
          }
        }
        // across routes: more right answers on the easier route but a lower score than the harder route
        let cross = 0, crossPairs = 0;
        const H = studs.filter(x => x.route === "harder"), E = studs.filter(x => x.route === "easier");
        for (const e of E) for (const h of H) if (e.nr > h.nr) { crossPairs++; if (e.score < h.score) cross++; }
        out.inversions[key] = { students: studs.length, harder: H.length, sameRoutePairsFewerRight: pairs, scoredHigher: inv, pct: (100 * inv / pairs).toFixed(2) + "%", by30plus: invBig, maxGap, crossRoute: (100 * cross / Math.max(1, crossPairs)).toFixed(1) + "% of easier-route students with more right answers score below a harder-route student" };
        // single flips: wrong→right never lowers θ (and score)
        let flips = 0, down = 0, scoreDown = 0;
        for (const st of studs.slice(0, 200)) {
          const base = IRT.eap(resp(st.qs, st.pre, st.us)).theta;
          const baseS = IRT.toScale(IRT.scaleFraction(base), scale);
          st.us.forEach((u, i) => {
            if (u || st.pre.includes(i)) return;
            const us = st.us.slice(); us[i] = 1; flips++;
            const t = IRT.eap(resp(st.qs, st.pre, us)).theta;
            if (t < base - 1e-9) down++;
            if (IRT.toScale(IRT.scaleFraction(t), scale) < baseS) scoreDown++;
          });
        }
        out.flips[key] = { flips, thetaDown: down, scoreDown };
        // swaps: one easy-ish right→wrong and one harder wrong→right (same number right)
        let swaps = 0, swapDown = 0; const drops = [];
        for (const st of studs.slice(0, 300)) {
          const idx = st.qs.map((_, i) => i).filter(i => !st.pre.includes(i));
          const right = idx.filter(i => st.us[i]), wrong = idx.filter(i => !st.us[i]);
          if (!right.length || !wrong.length) continue;
          const easyRight = right.reduce((a, b) => (P(st.qs[a]).b < P(st.qs[b]).b ? a : b));
          const hardWrong = wrong.reduce((a, b) => (P(st.qs[a]).b > P(st.qs[b]).b ? a : b));
          if (P(st.qs[hardWrong]).b <= P(st.qs[easyRight]).b) continue;
          const us = st.us.slice(); us[easyRight] = 0; us[hardWrong] = 1; swaps++;
          const ns = IRT.estimate(resp(st.qs, st.pre, us), scale).score;
          if (ns < st.score) { swapDown++; drops.push(st.score - ns); }
        }
        drops.sort((a, b) => a - b);
        out.swaps[key] = { swaps, hardRightInsteadOfEasyLowersScore: swapDown, pct: (100 * swapDown / Math.max(1, swaps)).toFixed(1) + "%", medianDrop: drops[Math.floor(drops.length / 2)] || 0, maxDrop: drops[drops.length - 1] || 0 };
        // pretest answers don't matter
        let preChanges = 0, preTries = 0;
        for (const st of studs.slice(0, 100)) {
          for (const i of st.pre) { const us = st.us.slice(); us[i] = 1 - us[i]; preTries++; if (IRT.estimate(resp(st.qs, st.pre, us), scale).score !== st.score) preChanges++; }
        }
        out.pretest[key] = { tries: preTries, scoreChanged: preChanges, pretestPositions: [m1.pretest.length, mods.harder.pretest.length, mods.easier.pretest.length] };
        // routing at the cut: share routed harder by module-1 number right
        const byNr = {};
        for (const st of studs) { const nr1 = st.us.slice(0, m1.length).filter((u, i) => u && !m1.pretest.includes(i)).length; (byNr[nr1] = byNr[nr1] || [0, 0])[st.route === "harder" ? 0 : 1]++; }
        out.routing[key] = Object.entries(byNr).sort((a, b) => a[0] - b[0]).map(([k, [h, e]]) => k + ":" + Math.round(100 * h / (h + e)) + "%").join(" ");
      }
    }
    // practice: 10 easy math questions all right (SAT)
    const easy = sectionData.math.questions.filter(q => difficultyFor(q) === "easy" && !q._spr).slice(0, 10);
    out.practice.easy10 = IRT.estimate(easy.map(q => ({ ...P(q), u: 1 })), IRT.SCALES.sat);
    const hard = sectionData.math.questions.filter(q => difficultyFor(q) === "hard" && !q._spr).slice(0, 10);
    out.practice.hard10 = IRT.estimate(hard.map(q => ({ ...P(q), u: 1 })), IRT.SCALES.sat);
    out.practice.easy0of10 = IRT.estimate(easy.map(q => ({ ...P(q), u: 0 })), IRT.SCALES.sat);
    return out;
  });
  for (const [k, t] of Object.entries(r.tables)) info(`${k} table: ${JSON.stringify(t)}`);
  for (const [k, b] of Object.entries(r.bounds)) {
    info(`${k} bounds: ${JSON.stringify(b)}`);
    const t = k.split("-")[0];
    const sc = { sat: [200, 800], psat: [160, 760], psat89: [120, 720] }[t];
    const easierBest = r.tables[k]["easier best (M1 just under the cut, M2 all right)"];
    check(b.allRightHarder === sc[1] && b.allWrongHarder >= sc[0] && easierBest < sc[1] - 100 && b.theta0 === (sc[0] + sc[1]) / 2, `${k}: harder route reaches the top, the easier route's best (${easierBest}) can't, θ=0 is mid-scale`, { ...b, easierBest });
  }
  for (const [k, f] of Object.entries(r.flips)) check(f.thetaDown === 0 && f.scoreDown === 0, `${k}: ${f.flips} single wrong→right flips never lower θ or the score`, f);
  for (const [k, p] of Object.entries(r.pretest)) check(p.scoreChanged === 0 && p.pretestPositions.every(n => n === 2), `${k}: 2 pretest per module; flipping a pretest answer never changes the score (${p.tries} tries)`, p);
  for (const [k, v] of Object.entries(r.inversions)) info(`${k} number-right inversions: ${JSON.stringify(v)}`);
  for (const [k, v] of Object.entries(r.swaps)) info(`${k} swaps: ${JSON.stringify(v)}`);
  for (const [k, v] of Object.entries(r.routing)) info(`${k} % routed harder by Module-1 number right (of 25 or 20): ${v}`);
  info("practice (SAT): 10/10 easy math " + JSON.stringify(r.practice.easy10) + " | 10/10 hard " + JSON.stringify(r.practice.hard10) + " | 0/10 easy " + JSON.stringify(r.practice.easy0of10));
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
