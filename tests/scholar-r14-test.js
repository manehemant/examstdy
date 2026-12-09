#!/usr/bin/env node
/*
 * Release 14 (scholar-r14):
 *  1. Directory pages' headers (deploy report scholar-r12 D3: live, /auth/confirm/,
 *     the address the auth emails open, had no Content-Security-Policy, while
 *     /auth/confirm/index.html and /auth/confirm had it). Render was seen
 *     (2026-12-09) to match a rule written "/x/" to /x only, and "/x/*" to /x/,
 *     /x/index.html and /x/?query. tests/csp-server.js matches header paths that
 *     way (route-server.js too), and every page served from a directory index
 *     (the exam paths, /auth/confirm/, /trademarks/) gets the same headers, its
 *     CSP among them, at /x/, /x/index.html and /x, each from one rule.
 *     tests/csp-test.js runs the same check next to the CSP checks.
 *  2. tests/lib.js refuses a loopback :5500 address (an old checkout on the ops
 *     PC, a false finding in r10) unless ALLOW_5500=1: page.goto on pages from
 *     launch() (its browser contexts too) and waitServer(). Only where an address
 *     is used: loading lib.js with BASE_URL at :5500, as self-serving suites do
 *     on the ops PC, is fine.
 *  3. core/pyq.js yearsText (compliance r12 N2): an exam's held-back years in the
 *     "Practise by topic" hint as a range when consecutive (byte for byte as
 *     before), else listed ("2023 and 2026"; Marathi "२०२३ आणि २०२६").
 *
 *   node tests/scholar-r14-test.js        (Node, plus one headless Chrome for 2)
 */
// As the ops PC's shells set it: lib.js must load with it and not use it.
process.env.BASE_URL = "http://127.0.0.1:5500/";
delete process.env.ALLOW_5500;
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;
const CS = require("./csp-server");
const RS = require("./route-server");

const ROOT = L.ROOT;

(async () => {
  // ── 1. Directory pages' headers ──
  {
    const m = CS.matches;
    // What examstdy.com answered on 2026-12-09 (render.yaml at b909e76a):
    const seen = [
      ["/auth/confirm/", "/auth/confirm/", false],          // the D3 gap: no header at all
      ["/auth/confirm/", "/auth/confirm", true],            // the slashless URL got them
      ["/auth/confirm/index.html", "/auth/confirm/index.html", true],
      ["/trademarks/", "/trademarks/", false],
      ["/trademarks/", "/trademarks", true],
      ["/msse-4/*", "/msse-4/", true],                      // the exam paths' wildcard covers the directory URL
      ["/msse-4/*", "/msse-4/index.html", true],
      ["/msse-4/*", "/msse-4", false],                      // and not the slashless URL (it got none)
      ["/", "/", true],
      ["/index.html", "/index.html", true],
    ];
    const bad = seen.filter(([pat, url, want]) => m(pat, url) !== want);
    check(bad.length === 0, "1: tests/csp-server.js matches header paths as Render was seen to (\"/x/\" serves /x only; \"/x/*\" serves /x/ and /x/index.html)", bad);
    check(RS.matches === CS.matches, "1: route-server.js uses the same matcher (one definition)");
    const dirs = CS.dirPages();
    check(["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre", "msse-4", "msse-7", "auth/confirm", "trademarks"].every(d => dirs.includes(d)) && dirs.length === 9,
      "1: render.yaml's build publishes 9 directory pages (7 exam paths, auth/confirm, trademarks)", dirs);
    const probs = CS.dirHeaderProblems();
    check(probs.length === 0, "1: every directory page (and the root) gets the same headers at /x/, /x/index.html and /x, a CSP among them, each from one rule", probs);
    const H = CS.renderHeaders();
    const cspAt = (url) => H.filter(h => h.name === "Content-Security-Policy" && m(h.path, url)).map(h => h.value);
    const authCsp = cspAt("/auth/confirm/index.html");
    check(authCsp.length === 1 && cspAt("/auth/confirm/").length === 1 && cspAt("/auth/confirm/")[0] === authCsp[0] && /frame-ancestors 'none'/.test(authCsp[0]),
      "1: /auth/confirm/ (the email links' address) gets the same CSP as /auth/confirm/index.html", { dir: cspAt("/auth/confirm/"), index: authCsp });
    const want = { "Cache-Control": "no-cache", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" };
    const authOther = Object.entries(want).filter(([n, v]) => H.filter(h => h.name === n && m(h.path, "/auth/confirm/")).map(h => h.value).join("|") !== v);
    check(authOther.length === 0, "1: /auth/confirm/ is never cached, sends no referrer and isn't indexed", authOther);
    check(cspAt("/trademarks/").length === 1 && cspAt("/msse-7").length === 1 && cspAt("/msse-7")[0] === cspAt("/msse-7/")[0],
      "1: /trademarks/ gets its CSP, and an exam path without its slash (/msse-7) gets the app's");
    // The checker catches the gap it was written for: render.yaml as it was (literal "/x/" rules only).
    const old = H.map(h => (h.path === "/auth/confirm/*" ? { ...h, path: "/auth/confirm/index.html" } : h)).filter(h => !/^\/(msse-4)\/$/.test(h.path));
    const oldProbs = CS.dirHeaderProblems(old);
    check(oldProbs.some(p => p.startsWith("/auth/confirm/: no Content-Security-Policy")) && oldProbs.some(p => p.startsWith("/msse-4 ")), "1: the check fails on the earlier rules (/auth/confirm/ without its headers, /msse-4 without the app's)", oldProbs);
    // A Render-like build served by route-server.js: the directory URL answers with its CSP.
    const port = Number(process.env.SCHOLAR_R14_PORT || 5961);
    const { server } = await RS.start({ port });
    try {
      const got = {};
      for (const p of ["auth/confirm/", "auth/confirm/?token_hash=x&type=signup", "auth/confirm/index.html", "trademarks/", "msse-4/"]) {
        const r = await fetch("http://127.0.0.1:" + port + "/" + p);
        got[p] = { status: r.status, csp: !!r.headers.get("content-security-policy"), cache: r.headers.get("cache-control") };
      }
      check(Object.values(got).every(g => g.status === 200 && g.csp), "1: route-server build: /auth/confirm/ (with a query too), its index.html, /trademarks/ and /msse-4/ answer with a CSP", got);
    } finally { server.close(); }
  }

  // ── 2. The :5500 guard in tests/lib.js ──
  {
    check(L.BASE === "http://127.0.0.1:5500/", "2: lib.js loads with BASE_URL at :5500 (self-serving suites never use it) and reading L.BASE doesn't throw");
    const refused = (url) => { try { L.guard5500(url); return false; } catch (e) { return /ALLOW_5500=1/.test(e.message) && /5500/.test(e.message); } };
    check(["http://127.0.0.1:5500/", "http://localhost:5500/neet/", "http://[::1]:5500/x"].every(refused), "2: a loopback :5500 address is refused, with a message naming ALLOW_5500=1");
    check(!refused("http://127.0.0.1:5520/") && !refused("https://examstdy.com/") && !refused("http://10.0.0.5:5500/") && !refused("about:blank"), "2: other ports, hosts and about:blank pass");
    process.env.ALLOW_5500 = "1";
    const allowed = !refused("http://127.0.0.1:5500/");
    delete process.env.ALLOW_5500;
    check(allowed, "2: ALLOW_5500=1 lets :5500 through (5500 really serves this tree)");
    const ws = await L.waitServer("http://127.0.0.1:5500/", 50).then(() => "resolved", (e) => (/ALLOW_5500/.test(e.message) ? "refused" : e.message));
    check(ws === "refused", "2: waitServer refuses :5500 (before any request)", ws);
    const errs = [];
    const realErr = console.error;
    console.error = (...a) => errs.push(a.join(" "));
    const { browser } = await L.launch();
    try {
      const page = await browser.newPage();
      const g1 = await page.goto("http://127.0.0.1:5500/", { timeout: 5000 }).then(() => "loaded", (e) => (/ALLOW_5500/.test(e.message) ? "refused" : e.message));
      const ctx = await (browser.createBrowserContext || browser.createIncognitoBrowserContext).call(browser);
      const p2 = await ctx.newPage();
      const g2 = await p2.goto("http://localhost:5500/neet/", { timeout: 5000 }).then(() => "loaded", (e) => (/ALLOW_5500/.test(e.message) ? "refused" : e.message));
      const g3 = await page.goto("about:blank").then(() => "loaded", (e) => e.message);
      check(g1 === "refused" && g2 === "refused" && g3 === "loaded" && page.url() === "about:blank", "2: launch(): page.goto refuses :5500 (a page of another browser context too) and nothing was loaded", { g1, g2, g3, url: page.url() });
      check(errs.some(e => /ALLOW_5500=1/.test(e)), "2: the refusal is also printed (loud even where a suite swallows goto's error)", errs.slice(0, 2));
    } finally { console.error = realErr; await browser.close(); }
    const lib = fs.readFileSync(path.join(ROOT, "tests", "lib.js"), "utf8");
    check(/const BASE = process\.env\.BASE_URL \|\| "http:\/\/127\.0\.0\.1:5500\/";/.test(lib), "2: L.BASE itself is unchanged (suites that read it at load keep working)");
  }

  // ── 3. Held-back years in the hint (core/pyq.js) ──
  {
    global.self = globalThis;
    require(path.join(ROOT, "core", "strings.js"));
    const PYQ = require(path.join(ROOT, "core", "pyq.js"));
    const deva = (v) => String(v).replace(/[0-9]/g, d => "०१२३४५६७८९"[d]);
    // Before r14 (core/pyq.js at 2e43b1c4): first year, "–", last year.
    const before = (ys, l) => { const y = ys.slice().sort((a, b) => a - b), d = l === "mr" ? deva : String; return d(y[0]) + (y.length > 1 ? "–" + d(y[y.length - 1]) : ""); };
    const runs = [[2026], [2025, 2026], [2024, 2025, 2026], [2026, 2025], [2016, 2017, 2018, 2019]];
    const same = runs.flatMap(r => ["en", "mr"].map(l => [r, l, PYQ.yearsText(r, l), before(r, l)])).filter(x => x[2] !== x[3]);
    check(same.length === 0, "3: consecutive years: the same text as before, byte for byte (en and mr)", same);
    const cases = [
      [[2023, 2026], "en", "2023 and 2026"],
      [[2026, 2023], "en", "2023 and 2026"],
      [[2021, 2023, 2026], "en", "2021, 2023 and 2026"],
      [[2021, 2022, 2026], "en", "2021, 2022 and 2026"],
      [[2023, 2026], "mr", "२०२३ आणि २०२६"],
      [[2021, 2023, 2026], "mr", "२०२१, २०२३ आणि २०२६"],
      [[2025, 2026], "mr", "२०२५–२०२६"],
      [[2026], "mr", "२०२६"],
    ];
    const wrong = cases.map(([ys, l, w]) => [ys, l, PYQ.yearsText(ys, l), w]).filter(x => x[2] !== x[3]);
    check(wrong.length === 0, "3: years with a gap are listed, not shown as a range (\"2023 and 2026\"; Marathi with core/strings.js q.and and Devanagari digits)", wrong);
    const S = global.I18N_STRINGS["q.and"];
    check(S && S.en === "and" && S.mr === "आणि", "3: the joining word is core/strings.js q.and (no new string)", S);
    const src = fs.readFileSync(path.join(ROOT, "core", "pyq.js"), "utf8");
    check(/yearsText\(\[\.\.\.ys\]\) \+ " " \+ examShort\(cfg, exam\)/.test(src), "3: the hint's held-back list uses yearsText (in the page's language)");
    info("hint list e.g. en \"" + PYQ.yearsText([2023, 2026], "en") + " UPSC Prelims, 2026 PSE 4\"");
    const sw = /const SHELL_VERSION = "(\d+)"/.exec(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"));
    check(/data-app-src="core\/pyq\.js\?v=19"/.test(fs.readFileSync(path.join(ROOT, "index.html"), "utf8")) && sw && Number(sw[1]) >= 148, "versions: index.html loads core/pyq.js?v=19; sw.js SHELL_VERSION 148 or later", sw && sw[1]);
  }

  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
