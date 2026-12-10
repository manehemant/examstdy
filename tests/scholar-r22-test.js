#!/usr/bin/env node
/*
 * Release 22 (scholar-r22): tap to enlarge for question figures (core/qtypes.js figZoom).
 * The scholarship papers' wide strips shrink to 5-8 px digits on a 360 px phone (tester B4 of
 * combined-r17, crop review 2026-12-10). Every figure carries an "Enlarge figure" button over
 * its corner; it, or a click on the picture, opens the same image in a modal dialog at no less
 * than its own size. Closes with its button, Escape, a tap beside the picture and Back.
 *
 * Node: the strings (en, mr), figHtml's button and its name, the landing's and the ?q= card's
 * figures carry it, nothing stops pinch zoom, the versions.
 * Browser (real Chrome, a Render-like build; 360x740, 390x844, 1366x768; mr and en), with the
 * real wide strip of the 2017 PSS Paper 2 Marathi Q64 (msse-intel:aov3apmu3a, msse-7):
 *   - signed out: the landing's five (?q= leads with it; still one screen), the plain ?q= card;
 *   - signed in: practice (a one-question set), the full past paper (the timed mock screen)
 *     and its review after submitting;
 * each time: the button is on the picture and named; the dialog shows the same image (same
 * src and alt, rendered at least at its natural width), focus moves in and stays in (Tab), and
 * the dialog closes with the button, Escape, a tap beside the picture and Back; focus returns
 * to the figure's button; the address is unchanged; nothing is chosen, saved or submitted and
 * the screen stays (the paper's timer keeps running); no sideways scroll behind; no console
 * errors.
 * Fix round 1 (tester on 0cfe591e): the button sits in a lane beside the picture, never over it
 * (each place above, and every image figure of msse-4 and msse-7 at 360 and 1366, drawn as
 * practice draws it); the paper's time running out with the view open closes it and drops its
 * history entry; a close followed at once by a reopen leaves the reopened view open.
 * Release 24 (tester Lows 1 and 2 of r22): up to 480 px wide the button is in a row above the
 * figure, right-aligned, and the picture has the full column (the lane stays wider); after that
 * time-up, focus is on the results heading.
 * Release 25 (tester Low 1 of r24): after that time-up the results are scrolled to the top, with
 * the focused heading on screen.
 * Release 28 (tester Info 1 of r25): after a reload with the view open, the first Back leaves the
 * page (the entry under the old view's, the same page, is passed over), and Back still closes a
 * view opened again without ending the set.
 * Release 28 round 2 (tester Low 1 of r27): a figure isn't stretched to the column any more. Above
 * 480 px every msse figure is drawn at min(column, 36rem, 1.75x its own width, 60% of the screen's
 * height in its shape), so never wider than that cap nor taller than 60% of the screen (1366x768);
 * at 360 and 390 every figure still fills the column; the enlarge view is never smaller than the
 * picture on the page (the Q64 strip everywhere above, and each pack's most stretched and tallest
 * figures at each size).
 * Release 29 (tester Lows 1 and 2 of r28): that reload-then-Back also leaves the page when the tab
 * came from another site (the site's first entry: canGoBack false), and still stays put in a
 * fresh tab with nothing under it; on landscape phones (740x360, 640x360, every figure) the
 * height cap has a 440 px floor, so a tall figure isn't shrunk to a third of its portrait size.
 * Release 31 (tester Low 1 and Info 2 of r29): that reload-then-Back skip also runs when the
 * reloaded page comes back from the back/forward cache (out by a link, then Back), from another
 * site, in-site and with the timed paper; the results after a time-up say so in Marathi too.
 *
 *   node tests/scholar-r22-test.js         Node, then the browser
 *   node tests/scholar-r22-test.js node    without the browser
 *
 * Ports: SCHOLAR_R22_UI_PORT (default 5992); the other site on SCHOLAR_R22_EXT_PORT (default the next one).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const PACK = "msse-7";
const QID = "aov3apmu3a";
const FULL_ID = "msse-intel:" + QID;
const WORDS = {
  en: { enlarge: "Enlarge figure", dialog: "Figure, full size", close: "Close" },
  mr: { enlarge: "आकृती मोठी करा", dialog: "आकृती, पूर्ण आकारात", close: "बंद करा" },
};
const SIZES = [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 1366, height: 768 }];
// r29: landscape phones (every figure only).
const SHORT = [{ width: 740, height: 360 }, { width: 640, height: 360 }];
const TALL_ID = "msse-math:xbkpalfmel";
// r31: the results' time-up line (mk.res.auto).
const AUTO = { en: "Submitted automatically when time ran out", mr: "वेळ संपल्यावर प्रश्नपत्रिका आपोआप जमा झाली" };

// ── Node ──
function nodeChecks() {
  const S = (require(path.join(ROOT, "core", "strings.js")), globalThis.I18N_STRINGS);
  for (const k of ["enlarge", "dialog", "close"]) {
    const e = S["fig." + k];
    check(!!e && e.en === WORDS.en[k] && e.mr === WORDS.mr[k] && e.dom === false, `strings: fig.${k} is "${WORDS.en[k]}" / "${WORDS.mr[k]}" (code only)`, e);
  }
  const Q = require(path.join(ROOT, "core", "qtypes.js"));
  const html = Q.stemHtml({ _bank: "msse-intel", question: "Q", fig: { kind: "img", url: "content-dist/x.png", alt: "A \"strip\"" } });
  check(/<span class="qt-fig"><img src="content-dist\/x\.png" alt="A &quot;strip&quot;"[^>]*><button type="button" class="qt-fig-zoom" aria-label="Enlarge figure"><svg[^>]*aria-hidden="true"/.test(html),
    "figHtml: the image keeps its alt; the button after it is named \"Enlarge figure\" and its icon is hidden", html);
  check(typeof Q.figZoomBtn === "function" && Q.stemHtml({ _bank: "b", question: "Q" }).indexOf("qt-fig") < 0, "QTYPES.figZoomBtn is exported; no figure, no button");
  const drawn = /<span class="qt-fig ql-fig"><img src="\$\{esc\(q\.fig\.url\)\}" alt="\$\{esc\(q\.fig\.alt\)\}".*decoding="async">\$\{Q\.figZoomBtn \? Q\.figZoomBtn\(\) : ""\}<\/span>/;
  check(drawn.test(read("core/landing.js")) && drawn.test(read("core/qlink.js")),
    "the landing's five and the ?q= card draw the same button in their figures");
  const css = read("styles.css");
  const zoomCss = css.slice(css.indexOf("/* Tap to enlarge"), css.indexOf(".figzoom-img"));
  check(zoomCss.length > 100 && !/touch-action/.test(zoomCss) && !/user-scalable\s*=\s*no|maximum-scale/.test(read("index.html")),
    "nothing stops the browser's pinch zoom (no touch-action on the dialog, no user-scalable=no)");
  // Fix round 1: in a lane of its own beside the picture (never over it), in the first paint.
  check(/\.qt-fig \{ position: relative; padding-right: 2\.25rem; min-height: 1\.75rem; \}/.test(css) && /\.qt-fig-zoom \{ position: absolute; top: 0; right: 0;[^}]*width: 1\.75rem; height: 1\.75rem;/.test(css) &&
    /left: calc\(anchor\(right\) \+ 0\.5rem\)/.test(css), "the button sits in the figure's 2.25rem lane beside the picture (absolute in the padding; anchored just right of the picture where supported)");
  // r24: up to 480 px, a row above the figure instead of the lane (the picture gets the full column).
  const F = "\\.qt-fig:not\\(\\.lp-stem \\.qt-fig\\)";
  check(new RegExp(`@media \\(max-width: 480px\\) \\{\\s*${F} \\{ padding-right: 0; padding-top: 2rem; \\}\\s*${F} > \\.qt-fig-zoom \\{ top: 0; right: 0; left: auto; \\}\\s*@supports \\(anchor-scope: all\\) \\{\\s*${F} > \\.qt-fig-zoom \\{ top: 0; left: auto; right: anchor\\(right\\); \\}`).test(css) &&
    css.indexOf("@media (max-width: 480px) {\n  .qt-fig:not(") > css.indexOf("left: calc(anchor(right) + 0.5rem)"),
    "phones (480 px and below): the button in a 2rem row above the figure, right-aligned (to the picture where anchored), no lane, except the landing's height-fitted five; after the lane rules");
  const mk = read("core/mock.js");
  check(/const zoom = document\.getElementById\("figZoom"\);\s*if \(zoom && zoom\.open\) \{\s*zoom\.addEventListener\("close", \(\) => \{\s*if \(!h\.isConnected \|\| !h\.getClientRects\(\)\.length\) return;\s*root\.scrollTo\(\{ top: 0, behavior: "instant" \}\);[^}]*h\.focus\(\{ preventScroll: true \}\);\s*\}, \{ once: true \}\);/.test(mk),
    "mock results: with the figure view open (time-up), once the view closes the page goes to the top at once (r25) and the results heading takes focus");
  const lp = read("core/landing.js");
  check(/col = Math\.max\(1, \(\(img\.closest\("\.lp-stem"\) \|\| box\)\.clientWidth \|\| d\[0\]\) - pad\)/.test(lp), "the landing's fit sizes the figure to the column less the button's lane");
  const qt = read("core/qtypes.js");
  check(/new root\.MutationObserver\(\(\) => \{\s*if \(dlg && dlg\.open && from && \(!from\.isConnected \|\| !from\.getClientRects\(\)\.length\)\) close\(\);/.test(qt),
    "the view closes itself when its figure is gone or hidden (a paper's time running out)");
  check(/function close\(\) \{ if \(dlg && dlg\.open\) \{ dlg\.close\(\); closed\(\); \} \}/.test(qt) && /if \(eat > 0\) \{ eat--;[^\n]*push\(\); return; \}\s*if \(dlg && dlg\.open\)/.test(qt),
    "close then reopen: closing drops the history entry at once, and the old Back is eaten before it can close the reopened view");
  // r25: the view's own Back put back the page's scroll from when it opened (undoing the results'
  // move to the top after a time-up); the entry under the view's is "manual" until that Back is past.
  check(/h\.scrollRestoration = "manual";\s*h\.pushState\(/.test(qt) && /if \(mode !== null\) unhold\(\);\s*else if \(!eat && !\(dlg && dlg\.open\)\) setTimeout\([^\n]*settle\(false\)[^\n]*\n\s*if \(eat > 0\)/.test(qt) &&
    /function unhold\(\) \{\s*setTimeout\(\(\) => \{\s*if \(mode === null \|\| \(root\.history\.state && root\.history\.state\.figZoom\)\) return;\s*try \{ root\.history\.scrollRestoration = mode; \}/.test(qt),
    "the view's history entry: the entry under it has scroll restoration off, so its Back leaves the page's scroll alone; the page's own setting comes back after");
  // r25 fix round 1 (tester Low 1 of r25): a reload with the view open left "manual" and {figZoom:true}.
  // (r28: own() drops the flag, and the entry is marked figBelow; checked just below.)
  check(/function settle\(strip\) \{[\s\S]{0,400}const rest = own\(st\);[\s\S]{0,120}h\.replaceState\(rest, "", root\.location\.href\);[\s\S]{0,80}if \(h\.scrollRestoration === "manual"\) h\.scrollRestoration = "auto";[\s\S]{0,40}\}\s*settle\(true\);/.test(qt) &&
    /function own\(st\) \{[\s\S]{0,120}delete o\.figZoom;\s*delete o\.figBelow;/.test(qt),
    "on load a stale view entry loses its figZoom flag (the rest of the state kept) and \"manual\" goes back to \"auto\"; a Back or Forward onto a \"manual\" entry gets \"auto\" back too");
  // r28 (tester Info 1 of r25): after that reload the first Back went to the same page under the
  // old view's entry (nothing visible). The entry is marked with what is under it, and that Back
  // goes on past it, before the workspace and the runner see it.
  check(/rest\.figBelow = \{ href: root\.location\.href, st: JSON\.stringify\(own\(st\)\) \};/.test(qt) &&
    /h\.pushState\(Object\.assign\(own\(h\.state\), \{ figZoom: true \}\)/.test(qt) &&
    /const was = below;\s*below = mark\(\);\s*if \(mode !== null\) unhold\(\);/.test(qt) &&
    /if \(e\.state && e\.state\.figZoom\) \{ e\.stopImmediatePropagation\(\); return; \}\s*if \(skip\(was\)\) e\.stopImmediatePropagation\(\);\s*\}, true\);/.test(qt) &&
    /if \(!was \|\| h\.length !== was\.n \|\| root\.location\.href !== was\.href \|\| JSON\.stringify\(own\(h\.state\)\) !== was\.st\) return false;\s*if \(nav && nav\.canGoBack === false[^\n]*\) return false;\s*h\.back\(\);/.test(qt),
    "r28: a reloaded view entry is marked figBelow (the entry under it, same address and state); a Back from it onto that entry goes one further, unless something was pushed since or nothing is further back; the view's own push doesn't copy the mark");
  // r29 (tester Low 1 of r28): canGoBack is false on the site's first entry even with another
  // site's page under it; a history longer than the Navigation API's entries means there is one.
  check(/if \(nav && nav\.canGoBack === false && !\(typeof nav\.entries === "function" && h\.length > nav\.entries\(\)\.length\)\) return false;/.test(qt),
    "r29: where canGoBack is false, the skip still goes on when the history holds an entry outside the site's (another site before it), and stops only when it doesn't (a fresh tab)");
  const idx = read("index.html");
  const v = (re) => Number((re.exec(idx) || [])[1]);
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(v(/core\/strings\.js\?v=(\d+)/) >= 34 && v(/core\/qtypes\.js\?v=(\d+)/) >= 18 && v(/core\/qlink\.js\?v=(\d+)/) >= 12 && v(/core\/landing\.js\?v=(\d+)/) >= 11 &&
    v(/styles\.css\?v=(\d+)/) >= 86 && v(/core\/mock\.js\?v=(\d+)/) >= 28 && Number(sw && sw[1]) >= 168,
    "versions: strings v34, qtypes v18, qlink v12, landing v11, styles v86, mock v28, SHELL_VERSION 168 (or later)", sw && sw[1]);
  check(v(/core\/strings\.js\?v=(\d+)/) >= 35 && v(/core\/qtypes\.js\?v=(\d+)/) >= 19 && v(/core\/mock\.js\?v=(\d+)/) >= 29 && v(/core\/pyq\.js\?v=(\d+)/) >= 24 && Number(sw && sw[1]) >= 169,
    "r25 versions: strings v35, qtypes v19, mock v29, pyq v24, SHELL_VERSION 169 (or later)", sw && sw[1]);
  check(v(/core\/qtypes\.js\?v=(\d+)/) >= 20 && Number(sw && sw[1]) >= 171,
    "r25 fix round 1 versions: qtypes v20, SHELL_VERSION 171 (or later)", sw && sw[1]);
  check(v(/core\/qtypes\.js\?v=(\d+)/) >= 21 && Number(sw && sw[1]) >= 172,
    "r28 versions: qtypes v21, SHELL_VERSION 172 (or later)", sw && sw[1]);
  // r28 round 2 (tester Low 1 of r27): the growth cap, above 480 px only and not the landing's five.
  check(/@media \(min-width: 481px\) \{\s*body\[data-workspace\^="msse-"\] \.qt-fig:not\(\.lp-stem \.qt-fig\) > img,\s*body\[data-workspace\^="msse-"\] #pfQuiz \.qt-fig > img \{ width: min\(100%, 36rem, calc\(var\(--fig-w, 36rem\) \* 1\.75\), calc\(max\(60vh, 440px\) \* var\(--fig-r, 100\)\)\); \}/.test(css) &&
    css.indexOf("@media (min-width: 481px) {\n  body[data-workspace^=\"msse-\"] .qt-fig") > css.indexOf("body[data-workspace^=\"msse-\"] #pfQuiz .qt-fig img { width: min(100%, 36rem); }"),
    "r28: above 480 px a scholarship figure grows to at most 1.75x its own width and 60% of the screen's height, r29: that height never under 440 px (not the landing's five; after the column-wide rule)");  check(/doc\.addEventListener\("load", \(e\) => \{[\s\S]{0,400}figDims\[img\.getAttribute\("src"\)\] = d;\s*img\.style\.setProperty\("--fig-w", d\[0\] \+ "px"\);\s*img\.style\.setProperty\("--fig-r", \(d\[0\] \/ d\[1\]\)\.toFixed\(4\)\);\s*\}, true\);/.test(qt) &&
    /const d = figDims\[f\.url\];\s*return `<span class="qt-fig"><img src="\$\{esc\(f\.url\)\}" alt="\$\{esc\(f\.alt \|\| ""\)\}"\$\{d \? ` style="\$\{figVars\(d\)\}"` : ""\}/.test(qt),
    "r28: a figure's natural size goes to --fig-w/--fig-r when it loads (capture listener), and from the first paint when it is drawn again");
  check(/const inline = pic \? Math\.ceil\(pic\.getBoundingClientRect\(\)\.width\) : 0;\s*img\.style\.width = Math\.max\(nw, inline, Math\.floor\(Math\.min\(aw, ah \* nw \/ nh, nw \* UP\)\)\) \+ "px";/.test(qt),
    "r28: the enlarge view is never narrower than the picture on the page");
  check(v(/styles\.css\?v=(\d+)/) >= 87 && v(/core\/qtypes\.js\?v=(\d+)/) >= 22 && Number(sw && sw[1]) >= 173,
    "r28 round 2 versions: styles v87, qtypes v22, SHELL_VERSION 173 (or later)", sw && sw[1]);
  const pages = ["index.html", "admin.html", "checkout.html", "confirm.html", "privacy.html", "auth/confirm/index.html", "trademarks/index.html"];
  const stale = pages.filter(f => !(Number((/styles\.css\?v=(\d+)/.exec(read(f)) || [])[1]) >= 88));
  check(stale.length === 0 && v(/core\/qtypes\.js\?v=(\d+)/) >= 23 && Number(sw && sw[1]) >= 174,
    "r29 versions: styles v88 on every page that links it, qtypes v23, SHELL_VERSION 174 (or later)", { stale, sw: sw && sw[1] });
  // r31 (tester Low 1 of r29): a back/forward-cache restore runs no load, so below is taken again
  // on pageshow (it kept the length from before the student left, and the skip failed).
  check(/root\.addEventListener\("pageshow", \(e\) => \{ if \(e\.persisted\) below = mark\(\); \}\);/.test(qt),
    "r31: a page restored from the back/forward cache takes the reloaded entry's mark again (pageshow, persisted)");
  // r31 (tester I2 of r29): the time-up part of the results' meta line, in Marathi too.
  const auto = S["mk.res.auto"];
  check(!!auto && auto.en === AUTO.en && auto.mr === AUTO.mr && auto.dom !== false && read("core/mock.js").includes(`bits.push("${AUTO.en}")`),
    `r31: strings: mk.res.auto is "${AUTO.en}" / "${AUTO.mr}", matched on the page (core/mock.js writes that English part)`, auto);
  check(v(/core\/strings\.js\?v=(\d+)/) >= 37 && v(/core\/qtypes\.js\?v=(\d+)/) >= 24 && Number(sw && sw[1]) >= 175,
    "r31 versions: strings v37, qtypes v24, SHELL_VERSION 175 (or later)", sw && sw[1]);
}

// ── Browser ──
const noise = /favicon|Failed to load resource|net::/;
function watch(page, tag, errors) {
  page.on("pageerror", err => errors.push(tag + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !noise.test(m.text())) errors.push(tag + ": " + m.text()); });
}
const dlgOpen = (page) => page.waitForFunction(() => { const d = document.getElementById("figZoom"); return d && d.open; }, { timeout: 5000 }).then(() => true).catch(() => false);
const dlgShut = (page) => page.waitForFunction(() => { const d = document.getElementById("figZoom"); return !d || !d.open; }, { timeout: 5000 }).then(() => true).catch(() => false);

// The whole open/close round on one figure. scope: the selector of the figure's container;
// snap: a function (page side) giving the answer state, which must never change; stay: the
// screen that must still be showing.
async function zoomRound(page, tag, lang, scope, snap, stay) {
  const W = WORDS[lang];
  const fig = `${scope} .qt-fig`;
  await page.waitForFunction((s) => { const i = document.querySelector(s + " > img"); return i && i.complete && i.naturalWidth > 0; }, { timeout: 15000 }, fig).catch(() => {});
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "center" }), fig);
  await L.sleep(150);
  const s0 = await page.evaluate(snap);
  const before = await page.evaluate((s) => {
    const f = document.querySelector(s), img = f.querySelector(":scope > img"), b = f.querySelector(".qt-fig-zoom");
    const ir = img.getBoundingClientRect(), br = b ? b.getBoundingClientRect() : null, fr = f.getBoundingClientRect();
    const el = document.documentElement;
    // r24: up to 480 px wide, a row above the picture (the landing's five keep the lane: their
    // figure is fitted to the screen's height).
    const row = innerWidth <= 480 && !f.closest(".lp-stem"), pad = parseFloat(getComputedStyle(f).paddingRight) || 0;
    return { href: location.href, alt: img.alt, src: img.currentSrc || img.src, nat: img.naturalWidth, shown: Math.round(ir.width), label: b && b.getAttribute("aria-label"),
      // Beside the picture's top right corner, never on it, and inside the figure (fix round 1);
      // in the row: above it, right-aligned with it, the picture the column's full width.
      beside: !!br && !(br.left < ir.right && br.right > ir.left && br.top < ir.bottom && br.bottom > ir.top) &&
        (row ? br.bottom <= ir.top + 0.5 && br.top >= fr.top - 0.5 && Math.abs(br.right - ir.right) <= 1.5 && pad === 0 && Math.abs(ir.width - fr.width) <= 1
          : br.left >= ir.right - 0.5 && Math.abs(br.top - ir.top) <= 1.5 && pad > 30) &&
        br.right <= fr.right + 0.5 && br.bottom <= fr.bottom + 0.5 && br.right <= innerWidth,
      where: row ? "above" : "beside", col: Math.round(fr.width),
      btn: br ? Math.round(Math.min(br.width, br.height)) : 0,
      hscroll: el.scrollWidth - el.clientWidth };
  }, fig);
  check(before.label === W.enlarge && before.beside && before.btn >= 33 && before.alt.length > 20 && before.hscroll <= 0,
    `${tag}: the figure (shown ${before.shown} of ${before.nat} px, in a ${before.col} px figure box) has the "${W.enlarge}" button (${before.btn} px) ${before.where} its top right corner, off the picture; its alt stays; no sideways scroll`, before);

  // How the dialog looks while open.
  const inside = async (how) => {
    const ok = await dlgOpen(page);
    await page.waitForFunction(() => { const i = document.querySelector("#figZoom .figzoom-img"); return i && i.complete && i.naturalWidth > 0; }, { timeout: 5000 }).catch(() => {});
    const d = await page.evaluate(() => {
      const g = document.getElementById("figZoom"), img = g.querySelector(".figzoom-img"), el = document.documentElement, a = document.activeElement;
      return { label: g.getAttribute("aria-label"), alt: img.alt, src: img.currentSrc || img.src, nat: img.naturalWidth, w: Math.round(img.getBoundingClientRect().width),
        close: g.querySelector(".figzoom-close").textContent.replace(/\s+/g, " ").trim(), focusIn: g.contains(a), hscroll: el.scrollWidth - el.clientWidth,
        text: g.innerText.replace(/\s+/g, " ").trim(), state: history.state && history.state.figZoom === true };
    });
    // r28 round 2: never smaller than the picture on the page either.
    check(ok && d.label === W.dialog && d.alt === before.alt && d.src === before.src && d.nat > 0 && d.w >= d.nat - 1 && d.w >= before.shown - 1 && d.focusIn && d.hscroll <= 0 && d.close === "✕ " + W.close && d.state &&
      d.text === d.close, `${tag}: ${how} opens it: the same image and alt only, ${d.w} px for its ${d.nat} px (${before.shown} px on the page); focus inside; no sideways scroll behind`, d);
    return d;
  };
  const after = async (how) => {
    const ok = await dlgShut(page);
    await L.sleep(400);   // its own Back has come and gone
    const r = await page.evaluate((s, snapSrc) => {
      const b = document.querySelector(s + " .qt-fig-zoom");
      return { focus: !!b && document.activeElement === b, href: location.href, state: !!(history.state && history.state.figZoom) };
    }, fig);
    const s1 = await page.evaluate(snap), still = await page.evaluate(stay);
    check(ok && r.focus && r.href === before.href && !r.state && JSON.stringify(s1) === JSON.stringify(s0) && still,
      `${tag}: ${how} closes it; focus back on the figure's button; the address, the answer state and the screen unchanged`, { ok, r, s0, s1, still });
  };

  // 1. A click (tap) on the picture; the close button.
  if (/ (360|1366) /.test(tag)) { const el = await page.$(scope); if (el) await el.screenshot({ path: path.join(L.SHOTS, `scholar-r22-${tag.replace(/[^a-z0-9]+/gi, "-")}-page.png`) }).catch(() => {}); }
  await page.click(`${fig} > img`);
  await inside("a click on the picture");
  if (tag.includes("360") && /landing|paper/.test(tag)) await page.screenshot({ path: path.join(L.SHOTS, `scholar-r22-${tag.replace(/[^a-z0-9]+/gi, "-")}.png`) }).catch(() => {});
  await page.click("#figZoom .figzoom-close");
  await after("the close button");

  // 2. The keyboard: Enter on the button, Tab stays inside, Escape.
  await page.focus(`${fig} .qt-fig-zoom`);
  await page.keyboard.press("Enter");
  await inside("Enter on the button");
  const trapped = [];
  for (let k = 0; k < 4; k++) { await page.keyboard.press("Tab"); trapped.push(await page.evaluate(() => document.getElementById("figZoom").contains(document.activeElement))); }
  await page.keyboard.down("Shift"); await page.keyboard.press("Tab"); await page.keyboard.up("Shift");
  trapped.push(await page.evaluate(() => document.getElementById("figZoom").contains(document.activeElement)));
  check(trapped.every(Boolean), `${tag}: Tab and Shift+Tab keep the focus inside the dialog`, trapped);
  await page.keyboard.press("Escape");
  await after("Escape");

  // 3. Space on the button; a tap beside the picture (the dark backdrop).
  await page.focus(`${fig} .qt-fig-zoom`);
  await page.keyboard.press("Space");
  await inside("Space on the button");
  const pt = await page.evaluate(() => {
    const g = document.getElementById("figZoom"), view = g.querySelector(".figzoom-view").getBoundingClientRect(), img = g.querySelector(".figzoom-img").getBoundingClientRect();
    const bar = g.querySelector(".figzoom-bar").getBoundingClientRect();
    if (img.bottom < view.bottom - 20) return { x: 12, y: Math.round(view.bottom - 10), where: "below the picture" };
    return { x: 12, y: Math.round(bar.top + bar.height / 2), where: "the bar beside the close button" };
  });
  await page.mouse.click(pt.x, pt.y);
  await after(`a tap beside the picture (${pt.where})`);

  // 4. Back.
  await page.click(`${fig} .qt-fig-zoom`);
  await inside("a click on the button");
  await page.evaluate(() => history.back());
  await after("the browser's Back");

  // 5. Close, then the button again at once (fix round 1): the first close's Back must not close
  // the reopened view, which then has its own entry, so Back closes it and nothing else.
  const n0 = await page.evaluate(() => history.length);
  await page.evaluate((s) => { document.querySelector("#figZoom .figzoom-close").click(); document.querySelector(s + " .qt-fig-zoom").click(); }, fig);
  await L.sleep(500);
  const re = await page.evaluate(() => ({ open: document.getElementById("figZoom").open, state: !!(history.state && history.state.figZoom), n: history.length }));
  check(re.open && re.state && re.n === n0, `${tag}: close then reopen at once: the view stays open with one history entry of its own`, { re, n0 });
  await page.evaluate(() => history.back());
  await after("Back after a close and reopen");
}

// A fresh profile. signedIn: the mock backend's test account; noLanding: the plain ?q= card.
async function fresh(browser, errors, tag, lang, size, o) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  watch(page, tag, errors);
  page.on("dialog", d => d.accept().catch(() => {}));
  await page.evaluateOnNewDocument((lg, signedIn, noLanding) => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, signedIn ? { paused: false, backend: "mock", autologin: "9" } : {}, noLanding ? { noLanding: true } : {});
    try { if (!sessionStorage.getItem("s")) { sessionStorage.setItem("s", "1"); localStorage.setItem("examstdy.lang", lg); } } catch (_) {}
  }, lang, !!o.signedIn, !!o.noLanding);
  await page.setBypassServiceWorker(true);
  await page.setViewport(size);
  return { ctx, page };
}

async function signedOut(browser, base, errors, lang, size) {
  const w = size.width;
  {
    const tag = `landing ${w} ${lang}`;
    const { ctx, page } = await fresh(browser, errors, tag, lang, size, {});
    await page.goto(base + PACK + "/?q=" + QID, { waitUntil: "networkidle0", timeout: 90000 });
    await page.waitForFunction(() => window.LANDING && LANDING.state() && document.querySelector("#lpCard .qt-fig img"), { timeout: 30000 }).catch(() => {});
    await L.sleep(400);
    const st = await page.evaluate(() => {
      const s = LANDING.state(), el = document.scrollingElement || document.documentElement, box = document.getElementById("lpFive");
      return s ? { first: s.ids[0], over: el.scrollHeight - innerHeight, hs: el.scrollWidth - el.clientWidth, cls: box.className, fig: box.style.getPropertyValue("--lp-fig"), fs: box.style.getPropertyValue("--lp-fs") } : null;
    });
    // The button takes no room of its own (its lane is the figure's padding, there with or
    // without it): the same fit with it hidden (the landing fits again on resize).
    const bare = await page.evaluate(async () => {
      const el = document.scrollingElement || document.documentElement, css = document.createElement("style");
      const fitNow = async () => { dispatchEvent(new Event("resize")); await new Promise(r => setTimeout(r, 300)); return el.scrollHeight - innerHeight; };
      css.textContent = ".qt-fig-zoom { display: none !important; }";
      document.head.appendChild(css);
      const without = await fitNow();
      css.remove();
      return { without, withAgain: await fitNow() };
    });
    check(st && st.first === QID && st.hs <= 0 && bare.without === st.over && bare.withAgain === st.over,
      `${tag}: ?q=${QID} leads the five with its strip; the button changes nothing in the one-screen fit (over by ${st && st.over} px with it, ${bare.without} without); no sideways scroll`, { st, bare });
    // 360 en, this item: 11 px over before r22 too (its Marathi-only stem in the English page at the last fit step).
    if (st && st.over > 0) info(`${tag}: the page is ${st.over} px taller than the screen with or without the button (not from r22)`);
    if (st && st.first === QID) {
      await zoomRound(page, tag, lang, "#lpCard",
        () => { const s = LANDING.state(); return { i: s.i, picks: s.picks, chosen: document.querySelectorAll("#lpCard .lp-opt.is-right, #lpCard .lp-opt.is-wrong, #lpCard .lp-opt[disabled]").length, after: !!document.querySelector("#lpCard .lp-after") }; },
        () => !!document.querySelector("#lpCard") && !document.querySelector("#lpScore"));
      const fit = await page.evaluate(() => {
        const el = document.scrollingElement || document.documentElement, box = document.getElementById("lpFive");
        return { over: el.scrollHeight - innerHeight, cls: box.className, fig: box.style.getPropertyValue("--lp-fig"), fs: box.style.getPropertyValue("--lp-fs"), y: scrollY };
      });
      check(fit.over === st.over, `${tag}: the fit is as before after closing`, fit);
    }
    await ctx.close();
  }
  {
    const tag = `?q= card ${w} ${lang}`;
    const { ctx, page } = await fresh(browser, errors, tag, lang, size, { noLanding: true });
    await page.goto(base + PACK + "/?q=" + QID, { waitUntil: "networkidle0", timeout: 90000 });
    const card = await page.waitForSelector("#qlCard .qt-fig img", { timeout: 30000 }).then(() => true).catch(() => false);
    check(card, `${tag}: the plain card shows the strip`);
    if (card) {
      await zoomRound(page, tag, lang, "#qlCard",
        () => ({ pressed: [...document.querySelectorAll("#qlCard [data-ql-opt]")].map(b => b.getAttribute("aria-pressed")), picked: (document.getElementById("qlPicked") || {}).textContent || "" }),
        () => !!document.getElementById("qlCard"));
    }
    await ctx.close();
  }
}

async function signedIn(browser, base, errors, lang, size) {
  const w = size.width;
  const tag0 = `${w} ${lang}`;
  const { ctx, page } = await fresh(browser, errors, "signed in " + tag0, lang, size, { signedIn: true });
  try {
    await page.goto(base + PACK + "/", { waitUntil: "load", timeout: 90000 });
    await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
    if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { visible: true, timeout: 8000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });

    // Practice: a one-question set with the strip.
    {
      const tag = `practice ${tag0}`;
      await page.evaluate(async (id) => { await RUNNER.start({ ids: [id], label: "Figure" }); }, FULL_ID);
      const ok = await page.waitForFunction((id) => { const r = RUNNER.state(); return r && r.questions && r.questions[0] && r.questions[0]._id === id && document.querySelector("#pfQText .qt-fig img"); }, { timeout: 20000 }, FULL_ID).then(() => true).catch(() => false);
      check(ok, `${tag}: the set opens with the strip`);
      if (ok) {
        await zoomRound(page, tag, lang, "#pfQText",
          () => { const r = RUNNER.state(); return r ? { i: r.index, st: r.states.map(s => ({ sel: s.selected, ans: !!s.answer, resp: s.response })), sel: document.querySelectorAll("#pfOptions .option.selected, #pfOptions .option[aria-pressed=\"true\"]").length, fb: !!(document.getElementById("pfFeedback") && !document.getElementById("pfFeedback").hidden) } : null; },
          () => !!window.RUNNER.state() && !document.getElementById("pfQuiz").hidden);
        // Leave the set (it isn't recorded): the home again.
        await page.evaluate(() => { const b = document.getElementById("pfBack"); if (b) b.click(); });
        await page.waitForFunction(() => document.querySelector("[data-pyq-start]") && document.getElementById("pfQuiz").hidden, { timeout: 15000 }).catch(() => {});
      }
    }

    // The full past paper (the timed mock screen), then its review.
    {
      const tag = `paper ${tag0}`;
      await page.waitForSelector("[data-pyq-start]", { timeout: 20000 }).catch(() => {});
      const key = await page.evaluate(() => { const s = PYQ.sittings(RUNNER.pack()).find(x => x.exam === "MSCE PSS Class 8" && x.year === 2017 && x.paper === "Paper 2"); return s ? s.key : null; });
      check(!!key, `${tag}: the 2017 PSS Paper 2 sitting is listed`, key);
      if (!key) return;
      await page.click(`[data-pyq-start="${key}"]`);
      await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
      const idx = await page.evaluate((id) => MOCK.state().questions.findIndex(q => q._id === id), FULL_ID);
      check(idx >= 0, `${tag}: Q64 (${FULL_ID}) is question ${idx + 1} of the paper`);
      if (idx < 0) return;
      await page.evaluate((i) => { const s = document.querySelector(`[data-mk-sec="${MOCK.state().live.sec[i]}"]`); if (s) s.click(); }, idx);
      await L.sleep(200);
      await page.evaluate((i) => { const b = document.querySelector(`#mkPalette [data-mk-q="${i}"]`); if (b) b.click(); }, idx);
      const moved = await page.waitForFunction((i) => MOCK.state().live.cur === i && document.querySelector(".mk-qarea .qt-fig img, #mkQText .qt-fig img"), { timeout: 8000 }, idx).then(() => true).catch(() => false);
      check(moved, `${tag}: the palette opens Q64 with its strip`);
      if (!moved) return;
      const scope = await page.evaluate(() => (document.querySelector("#mkQText .qt-fig") ? "#mkQText" : ".mk-qarea"));
      const t0 = await page.evaluate(() => ({ left: document.getElementById("mkTimer").textContent, timer: !!MOCK.state().timer }));
      await zoomRound(page, tag, lang, scope,
        () => { const r = MOCK.state(); return r ? { cur: r.live.cur, ans: r.live.ans, mark: r.live.mark, sel: document.querySelectorAll("#mkOptions .option.selected, #mkOptions .option[aria-pressed=\"true\"]").length } : null; },
        () => !!window.MOCK.state() && !document.getElementById("mkTest").hidden && !document.getElementById("mkDialog").open);
      const t1 = await page.evaluate(() => ({ left: document.getElementById("mkTimer").textContent, timer: !!MOCK.state().timer }));
      check(t0.timer && t1.timer && t1.left !== t0.left, `${tag}: the paper's timer kept running through it (${t0.left} → ${t1.left})`, { t0, t1 });

      // The time runs out with the view open (fix round 1: it stayed over the results with its
      // history entry): the paper submits itself, the view closes and its entry goes, and the
      // page stays on the results. Then the review item of Q64.
      const href0 = await page.evaluate(() => location.href);
      await page.click(`${scope} .qt-fig-zoom`);
      const openNow = await dlgOpen(page);
      await page.evaluate(() => { MOCK.state().live.endsAt = Date.now() - 1; });
      await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden; }, { timeout: 15000 });
      const shut = await dlgShut(page);
      await L.sleep(600);
      const tu = await page.evaluate(() => ({ href: location.href, state: !!(history.state && history.state.figZoom), results: !document.getElementById("mkResults").hidden && !MOCK.state(),
        open: [...document.querySelectorAll("dialog[open]")].map(d => d.id), focus: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : null,
        meta: document.getElementById("mkResMeta").textContent }));
      check(openNow && shut && tu.href === href0 && !tu.state && tu.results && tu.open.length === 0,
        `${tag}: the time runs out with the view open: the paper submits, the view closes and drops its history entry, the results stay`, { openNow, shut, tu });
      // r24 (tester Low 2 of r22): focus on the results heading, as after Submit, not on <body>.
      check(tu.focus === "mkResTitle", `${tag}: after the time-up with the view open, focus is on the results heading`, tu.focus);
      // r31 (tester I2 of r29): the meta line's time-up part in the page's language.
      const other = lang === "mr" ? AUTO.en : AUTO.mr;
      check(tu.meta.split(" · ").includes(AUTO[lang]) && !tu.meta.includes(other),
        `${tag}: the results say "${AUTO[lang]}" (the time-up part of the meta line, in the page's language)`, tu.meta);
      // r25 (tester Low 1 of r24): the results start at the top, the focused heading on screen, as
      // after Submit (they stayed at the figure's scroll, the heading hundreds of px above the
      // screen). Measured again a little later: nothing scrolls them back down.
      const view = () => page.evaluate(() => { const r = document.getElementById("mkResTitle").getBoundingClientRect(); return { y: Math.round(scrollY), top: Math.round(r.top), bottom: Math.round(r.bottom), h: innerHeight, sr: history.scrollRestoration }; });
      const v1 = await view();
      await L.sleep(1200);
      const v2 = await view();
      const seen = (v) => v.top >= 0 && v.bottom <= v.h;
      check(seen(v1) && seen(v2) && v2.y === v1.y, `${tag}: after that time-up the results are scrolled to the top: the heading is on screen (top ${v1.top} px, scrollY ${v1.y}; ${v2.top} px a second later)`, { v1, v2 });
      check(v2.sr === "auto", `${tag}: the page's scroll restoration is back to "auto" once the view's entry is gone`, v2.sr);
      await L.sleep(300);
      const rtag = `paper review ${tag0}`;
      const item = `.mk-review-list .pf-review-item[data-mk-item="${idx}"]`;
      const has = await page.evaluate((s) => { const it = document.querySelector(s); const d = it && it.querySelector("details"); if (d) d.open = true; return !!(it && it.querySelector(".qt-fig img")); }, item);
      check(has, `${rtag}: the review item shows the strip`);
      if (has) {
        await zoomRound(page, rtag, lang, item,
          () => ({ open: document.querySelector(".mk-review-list details[open]") ? 1 : 0, results: !document.getElementById("mkResults").hidden }),
          () => !document.getElementById("mkResults").hidden);
      }
    }
  } catch (e) { check(false, `signed in ${tag0}: ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await ctx.close(); }
}

// r25 fix round 1 (tester Low 1 of r25): a reload (pull to refresh) with the view open left the
// tab "manual" ({figZoom:true} kept), and every entry pushed from it inherited "manual". After
// the reload: "auto", the flag gone and the rest of the state kept; a new push "auto"; Back onto
// the entry under the old view's "auto" too.
// r28 (tester Info 1 of r25): the first Back after that reload went to the same page under the
// old view's entry and showed nothing. Now (msse-4's home, then msse-7 chosen from it, so the
// entry under msse-7's is the app's own): a push since the reload still stops on the page (the
// skip is off once something was pushed); the view opened again closes on Back, the set still
// running; the next Back leaves the page for msse-4 in one step, the set ended, "auto"; Forward
// comes back to msse-7's entry under the old view's, "auto".
async function reloadOpen(browser, base, errors, lang, size) {
  const tag = `reload with the view open ${size.width} ${lang}`;
  const { ctx, page } = await fresh(browser, errors, tag, lang, size, { signedIn: true });
  const medium = async () => {
    if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { visible: true, timeout: 8000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
    await page.waitForFunction((p) => window.RUNNER && RUNNER.pack && RUNNER.pack() && RUNNER.pack().id === p && document.querySelector("[data-pf-auto]"), { timeout: 30000 }, PACK);
  };
  const figSet = async () => {
    await page.evaluate(async (id) => { await RUNNER.start({ ids: [id], label: "Figure" }); }, FULL_ID);
    await page.waitForSelector("#pfQText .qt-fig .qt-fig-zoom", { timeout: 20000 });
  };
  const where = () => page.evaluate(() => ({ path: location.pathname, sr: history.scrollRestoration, st: history.state, run: !!(window.RUNNER && RUNNER.state()), quiz: !!document.getElementById("pfQuiz") && !document.getElementById("pfQuiz").hidden,
    exam: window.WORKSPACE ? WORKSPACE.current() : null, home: !!document.getElementById("examHome") && !document.getElementById("examHome").hidden, open: !!(document.getElementById("figZoom") && document.getElementById("figZoom").open) }));
  try {
    await page.goto(base + "msse-4/", { waitUntil: "load", timeout: 90000 });
    await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden && window.WORKSPACE; }, { timeout: 30000 });
    await page.evaluate((p) => WORKSPACE.choose(p), PACK);
    await page.waitForFunction((p) => location.pathname === "/" + p + "/", { timeout: 15000 }, PACK);
    await medium();
    await figSet();
    await page.click("#pfQText .qt-fig .qt-fig-zoom");
    const opened = await dlgOpen(page);
    const before = await page.evaluate(() => ({ sr: history.scrollRestoration, st: history.state, n: history.length }));
    check(opened && before.sr === "manual" && before.st && before.st.figZoom === true, `${tag}: the view is open on its own "manual" history entry (the setup)`, before);
    await page.reload({ waitUntil: "load", timeout: 90000 });
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack(), { timeout: 30000 }).catch(() => {});
    await L.sleep(500);
    const after = await page.evaluate(() => ({ sr: history.scrollRestoration, st: history.state, open: !!(document.getElementById("figZoom") && document.getElementById("figZoom").open) }));
    const rest = Object.assign({}, before.st);
    delete rest.figZoom;
    const kept = Object.keys(rest).every(k => after.st && JSON.stringify(after.st[k]) === JSON.stringify(rest[k]));
    check(after.sr === "auto" && !(after.st && after.st.figZoom) && !after.open && kept,
      `${tag}: after the reload the setting is "auto", the figZoom flag is gone and the rest of the state is kept`, { before, after });
    const fb = after.st && after.st.figBelow;
    check(!!fb && fb.st === JSON.stringify(rest) && fb.href === base + PACK + "/",
      `${tag}: the reloaded entry is marked as one over the same page (figBelow: its address and the state under it)`, fb);
    // A push since the reload: Back from it stops on the reloaded entry (msse-7 still), not past it.
    const pushed = await page.evaluate(() => { history.pushState({ probe: 1 }, "", location.href); return history.scrollRestoration; });
    check(pushed === "auto", `${tag}: a new entry pushed after the reload is "auto"`, pushed);
    await page.evaluate(() => history.back());
    await L.sleep(800);
    const onIt = await where();
    check(onIt.path === "/" + PACK + "/" && onIt.st && onIt.st.figBelow && onIt.sr === "auto", `${tag}: Back from that pushed entry stops on the reloaded entry (msse-7, "auto")`, onIt);
    // The view again on the reloaded entry: Back closes it, the set still on.
    await medium();
    await figSet();
    await page.click("#pfQText .qt-fig .qt-fig-zoom");
    const again = await dlgOpen(page);
    const pre = await page.evaluate(() => ({ st: history.state }));
    check(again && pre.st && pre.st.figZoom === true && !("figBelow" in pre.st), `${tag}: the view opens again on its own entry, which doesn't carry the mark`, { again, pre });
    await page.evaluate(() => history.back());
    const shut = await dlgShut(page);
    await L.sleep(600);
    const closedBy = await where();
    check(shut && closedBy.path === "/" + PACK + "/" && closedBy.run && closedBy.quiz && closedBy.sr === "auto" && closedBy.st && !closedBy.st.figZoom,
      `${tag}: Back closes that view and only it: msse-7, the set still running, "auto"`, closedBy);
    // The first Back from the page now: msse-4, in one step, the set ended.
    await page.evaluate(() => history.back());
    const left = await page.waitForFunction(() => location.pathname === "/msse-4/", { timeout: 8000 }).then(() => true).catch(() => false);
    await L.sleep(1200);
    const out = await where();
    check(left && out.path === "/msse-4/" && out.exam === "msse-4" && out.home && !out.run && !out.quiz && out.sr === "auto" && !(out.st && (out.st.figZoom || out.st.figBelow)),
      `${tag}: the next Back goes straight to msse-4 (the page under the old view's entry is passed over), the set ended, "auto"`, out);
    // Forward: msse-7's own entry (the one under the old view's), "auto".
    await page.evaluate(() => history.forward());
    const fwd = await page.waitForFunction((p) => location.pathname === "/" + p + "/", { timeout: 8000 }, PACK).then(() => true).catch(() => false);
    await L.sleep(1200);
    const under = await where();
    check(fwd && under.path === "/" + PACK + "/" && under.sr === "auto" && !(under.st && (under.st.figZoom || under.st.figBelow)),
      `${tag}: Forward comes back to msse-7's entry under the old view's, "auto"`, under);
  } catch (e) { check(false, `${tag}: ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await ctx.close(); }
}

// r29 (tester Low 1 of r28): the same reload, in a tab whose first entry on the site is msse-7.
// The Navigation API's canGoBack counts only the site's entries, so it is false there, and r28
// didn't skip. how "ext": another site's page first (a data: page; the ad, a search, a shared
// link): the first Back now leaves for it, and Forward comes back to msse-7, "auto". how
// "fresh": a tab opened on the site, nothing under it (the ad's in-app browser): the Back stays
// on msse-7 as before (nothing to leave for), the home shown, nothing broken.
async function enteredFrom(browser, base, errors, lang, size, how) {
  const tag = `reload with the view open, entered from ${how === "ext" ? "another site" : "a fresh tab"} ${size.width} ${lang}`;
  const ctx = await browser.createBrowserContext();
  let page;
  if (how === "fresh") {
    // Created with the site's address, so no about:blank entry sits under it (newPage leaves one).
    const s = await browser.target().createCDPSession();
    await s.send("Target.createTarget", { url: base + "privacy.html", browserContextId: ctx.id });
    page = await (await ctx.waitForTarget(t => t.url().startsWith(base))).page();
    await s.detach().catch(() => {});
  } else page = await ctx.newPage();
  watch(page, tag, errors);
  page.on("dialog", d => d.accept().catch(() => {}));
  await page.evaluateOnNewDocument((lg) => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false, backend: "mock", autologin: "9" });
    try { if (!sessionStorage.getItem("s")) { sessionStorage.setItem("s", "1"); localStorage.setItem("examstdy.lang", lg); } } catch (_) {}
  }, lang);
  await page.setBypassServiceWorker(true);
  await page.setViewport(size);
  const outside = () => page.url().startsWith("data:");
  const where = () => page.evaluate(() => ({ path: location.pathname, sr: history.scrollRestoration, st: history.state, n: history.length, canGoBack: window.navigation ? navigation.canGoBack : null,
    exam: window.WORKSPACE ? WORKSPACE.current() : null, home: !!document.getElementById("examHome") && !document.getElementById("examHome").hidden, run: !!(window.RUNNER && RUNNER.state()) }));
  try {
    if (how === "ext") {
      await page.goto("data:text/html,<title>before</title>another site", { waitUntil: "load" });
      await page.goto(base + PACK + "/", { waitUntil: "load", timeout: 90000 });
    } else {
      // replace: the site's first entry stays the tab's only one.
      await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 90000 }), page.evaluate((p) => location.replace("/" + p + "/"), PACK)]);
    }
    const n0 = await page.evaluate(() => history.length);
    if (how === "fresh") check(n0 === 1, `${tag}: the tab has one entry, msse-7 (the setup)`, n0);
    await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden && window.WORKSPACE; }, { timeout: 30000 });
    if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { visible: true, timeout: 8000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
    await page.evaluate(async (id) => { await RUNNER.start({ ids: [id], label: "Figure" }); }, FULL_ID);
    await page.waitForSelector("#pfQText .qt-fig .qt-fig-zoom", { timeout: 20000 });
    await page.click("#pfQText .qt-fig .qt-fig-zoom");
    const opened = await dlgOpen(page);
    await page.reload({ waitUntil: "load", timeout: 90000 });
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack(), { timeout: 30000 }).catch(() => {});
    await L.sleep(800);
    const after = await where();
    check(opened && after.path === "/" + PACK + "/" && after.st && after.st.figBelow && !after.st.figZoom && after.sr === "auto",
      `${tag}: after the reload the entry is marked figBelow, "auto", no view (the setup)`, after);
    await page.evaluate(() => history.back());
    if (how === "ext") {
      const left = await page.waitForFunction(() => location.protocol === "data:", { timeout: 8000 }).then(() => true).catch(() => false);
      await L.sleep(800);
      check(left && outside(), `${tag}: the first Back leaves for the site before (the same page under the old view's entry is passed over)`, page.url().slice(0, 60));
      await page.goForward({ waitUntil: "load", timeout: 90000 }).catch(() => {});
      await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden && window.WORKSPACE; }, { timeout: 30000 }).catch(() => {});
      await L.sleep(800);
      const back = await where();
      check(back.path === "/" + PACK + "/" && back.exam === PACK && back.home && back.sr === "auto" && !(back.st && (back.st.figZoom || back.st.figBelow)),
        `${tag}: Forward comes back to msse-7's own entry, its home shown, "auto"`, back);
    } else {
      await L.sleep(1500);
      const stay = await where();
      check(!outside() && stay.path === "/" + PACK + "/" && stay.exam === PACK && stay.home && !stay.run && stay.n === 2 && stay.canGoBack === false && stay.sr === "auto" && !(stay.st && (stay.st.figZoom || stay.st.figBelow)),
        `${tag}: nothing is under the site's first entry, so the Back stays on msse-7 (as in r28): its home shown, "auto"`, stay);
    }
  } catch (e) { check(false, `${tag}: ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await ctx.close(); }
}

// r31 (tester Low 1 of r29, from the tester's probe-bfc.js): the same reload, then the student
// leaves by a link and comes Back, so the reloaded page is restored from the back/forward cache
// (no load: pageshow, persisted). The next Back must still pass over the same page under it:
// "ext" (another origin's page clicked through to msse-7) leaves for that origin; "insite"
// (msse-4, then msse-7 chosen) goes to msse-4; "paper" is "ext" with the timed paper on Q64.
// The other origin is a real one (localhost, while the app is on 127.0.0.1), reached by a link.
async function outAndBack(browser, base, ext, errors, lang, size, how) {
  const tag = `reload with the view open, out and Back (back/forward cache), ${how} ${size.width} ${lang}`;
  const { ctx, page } = await fresh(browser, errors, tag, lang, size, { signedIn: true });
  await page.evaluateOnNewDocument(() => { addEventListener("pageshow", (e) => { window.__ps = (window.__ps || "") + (e.persisted ? "P" : "N"); }); });
  const site = new URL(base).origin;
  const where = () => page.evaluate((o) => (location.origin !== o ? { outside: location.origin } :
    { path: location.pathname, st: history.state, n: history.length, ps: window.__ps || "", sr: history.scrollRestoration, exam: window.WORKSPACE ? WORKSPACE.current() : null,
      home: !!document.getElementById("examHome") && !document.getElementById("examHome").hidden }), site).catch(e => ({ err: String(e).slice(0, 100) }));
  const back = async () => { await page.evaluate(() => history.back()).catch(() => {}); await L.sleep(2000); return where(); };
  try {
    await page.goto(ext + "?to=" + encodeURIComponent(base + (how === "insite" ? "msse-4/" : PACK + "/")), { waitUntil: "load" });
    await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 90000 }), page.click("#go")]);
    await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden && window.WORKSPACE; }, { timeout: 30000 });
    if (how === "insite") {
      await page.evaluate((p) => WORKSPACE.choose(p), PACK);
      await page.waitForFunction((p) => location.pathname === "/" + p + "/", { timeout: 15000 }, PACK);
    }
    if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { visible: true, timeout: 8000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
    let scope = "#pfQText";
    if (how === "paper") {
      const key = await page.evaluate(() => { const s = PYQ.sittings(RUNNER.pack()).find(x => x.exam === "MSCE PSS Class 8" && x.year === 2017 && x.paper === "Paper 2"); return s ? s.key : null; });
      await page.click(`[data-pyq-start="${key}"]`);
      await page.waitForFunction(() => MOCK.state(), { timeout: 30000 });
      const idx = await page.evaluate((id) => MOCK.state().questions.findIndex(q => q._id === id), FULL_ID);
      await page.evaluate((i) => { const s = document.querySelector(`[data-mk-sec="${MOCK.state().live.sec[i]}"]`); if (s) s.click(); }, idx);
      await L.sleep(200);
      await page.evaluate((i) => document.querySelector(`#mkPalette [data-mk-q="${i}"]`).click(), idx);
      scope = "#mkQText";
    } else {
      await page.evaluate(async (id) => { await RUNNER.start({ ids: [id], label: "Figure" }); }, FULL_ID);
    }
    await page.waitForSelector(scope + " .qt-fig .qt-fig-zoom", { timeout: 20000 });
    await page.evaluate((s) => document.querySelector(s + " .qt-fig .qt-fig-zoom").click(), scope);
    const opened = await dlgOpen(page);
    await page.reload({ waitUntil: "load", timeout: 90000 });
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack(), { timeout: 30000 }).catch(() => {});
    await L.sleep(1000);
    const after = await where();
    check(opened && after.path === "/" + PACK + "/" && after.st && after.st.figBelow && !after.st.figZoom,
      `${tag}: after the reload the entry is marked figBelow, no view (the setup)`, after);
    // Out by a link on the page, then Back onto the reloaded entry.
    await page.evaluate((u) => { const a = document.createElement("a"); a.href = u; a.id = "r31out"; a.textContent = "out"; a.style.cssText = "position:fixed;top:0;left:0;z-index:99999;background:#fff;padding:20px"; document.body.appendChild(a); }, ext + "?to=x");
    await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 30000 }), page.click("#r31out")]);
    const onIt = await back();
    check(onIt.path === "/" + PACK + "/" && onIt.st && onIt.st.figBelow && /P$/.test(onIt.ps),
      `${tag}: Back from the other site restores the reloaded entry from the back/forward cache (the setup; pageshow ${onIt.ps})`, onIt);
    const b1 = await back();
    if (how === "insite") {
      check(b1.path === "/msse-4/" && b1.exam === "msse-4" && b1.home && b1.sr === "auto" && !(b1.st && (b1.st.figZoom || b1.st.figBelow)),
        `${tag}: the next Back goes straight to msse-4 (the same page under the reloaded entry is passed over), "auto"`, b1);
    } else {
      check(b1.outside === new URL(ext).origin, `${tag}: the next Back leaves for the site before (the same page under the reloaded entry is passed over)`, b1);
    }
  } catch (e) { check(false, `${tag}: ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await ctx.close(); }
}

// Every image figure of msse-4 and msse-7 (content-dist, by the packs in each item's levels),
// one entry per picture: { pack: [{ id, src, alt }] }.
function packFigures() {
  const out = { "msse-4": new Map(), "msse-7": new Map() };
  const dist = path.join(ROOT, "content-dist");
  for (const bank of fs.readdirSync(dist).filter(d => /^msse-/.test(d))) {
    for (const f of fs.readdirSync(path.join(dist, bank)).filter(f => f.endsWith(".json") && !/^ids\./.test(f))) {
      const j = JSON.parse(fs.readFileSync(path.join(dist, bank, f), "utf8"));
      for (const q of j.questions || []) {
        if (!q.fig || q.fig.kind !== "img" || typeof q.fig.src !== "string") continue;
        for (const p of Object.keys(q.lv || {})) if (out[p] && !out[p].has(q.fig.src)) out[p].set(q.fig.src, { id: q.id, src: q.fig.src, alt: q.fig.alt || "" });
      }
    }
  }
  return Object.fromEntries(Object.entries(out).map(([p, m]) => [p, [...m.values()]]));
}

// Fix round 1: the button never covers the picture. Every figure of the pack, drawn the way
// practice draws it (QTYPES.stemHtml in #pfQText, the scholarship page's large type), 30 at a
// time: the button's box must not meet the picture's, and must stay inside the figure.
// r28 round 2: and above 480 px each picture is drawn at its growth cap; the enlarge view of the
// most grown and the tallest is no smaller than the picture on the page.
async function everyFigure(browser, base, errors, pack, figs, size) {
  const tag = `every figure ${pack} ${size.width}`;
  const { ctx, page } = await fresh(browser, errors, tag, "mr", size, { signedIn: true });
  try {
    await page.goto(base + pack + "/", { waitUntil: "load", timeout: 90000 });
    await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
    if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { visible: true, timeout: 8000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
    // A one-question set opens the practice screen; its figure gives the address of content-dist.
    // (Not every item opens alone in this medium: the first few candidates are tried.)
    const cands = [figs.find(f => f.id === FULL_ID), ...figs.filter(f => /^msse-(intel|math)\//.test(f.src) && /-(both|mr)-/.test(f.src))].filter(Boolean).slice(0, 8);
    let first = cands[0] || figs[0], shown = "";
    for (const c of cands) {
      first = c;
      await page.evaluate(async (id) => { await RUNNER.start({ ids: [id], label: "Figure" }); }, c.id);
      shown = await page.waitForFunction(() => { const i = document.querySelector("#pfQText .qt-fig img"); return i && i.src ? i.src : false; }, { timeout: 6000 }).then(h => h.jsonValue()).catch(() => "");
      if (shown) break;
    }
    const dir = shown && shown.endsWith(first.src) ? shown.slice(0, shown.length - first.src.length) : "";
    const why = dir ? null : await page.evaluate(() => { const r = RUNNER.state(); return { pack: RUNNER.pack() && RUNNER.pack().id, ids: r && r.questions ? r.questions.map(q => q._id) : null, quiz: !document.getElementById("pfQuiz").hidden, text: (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " ").slice(0, 300) }; }).catch(e => String(e));
    check(!!dir, `${tag}: the practice screen opens with ${first.id}'s figure`, { shown, why });
    if (!dir) return;
    const bad = [], unloaded = [];
    let measured = 0, minBtn = Infinity, widest = { iw: 0, fw: 0 };
    const all = [];
    for (let k = 0; k < figs.length; k += 30) {
      const batch = figs.slice(k, k + 30).map(f => ({ id: f.id, url: dir + f.src, alt: f.alt }));
      const res = await page.evaluate(async (batch) => {
        const box = document.getElementById("pfQText");
        box.innerHTML = batch.map(f => `<div data-fig-id="${f.id}" data-fig-url="${f.url}">${QTYPES.stemHtml({ _bank: "msse-intel", question: "", fig: { kind: "img", url: f.url, alt: f.alt } })}</div>`).join("");
        const imgs = [...box.querySelectorAll(".qt-fig > img")];
        await Promise.all(imgs.map(i => { i.loading = "eager"; return i.complete && i.naturalWidth ? null : new Promise(r => { i.addEventListener("load", r, { once: true }); i.addEventListener("error", r, { once: true }); setTimeout(r, 8000); }); }));
        await new Promise(r => setTimeout(r, 50));   // a load event still queued (a cached picture) has run
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
        return [...box.querySelectorAll("[data-fig-id]")].map(w => {
          const f = w.querySelector(".qt-fig"), img = f.querySelector(":scope > img"), b = f.querySelector(".qt-fig-zoom");
          const ir = img.getBoundingClientRect(), br = b.getBoundingClientRect(), fr = f.getBoundingClientRect();
          const hit = br.left < ir.right && br.right > ir.left && br.top < ir.bottom && br.bottom > ir.top;
          const inFig = br.left >= fr.left - 0.5 && br.right <= fr.right + 0.5 && br.top >= fr.top - 0.5 && br.bottom <= fr.bottom + 0.5;
          // r24: up to 480 px, the button in a row above the picture, right-aligned with it, and the
          // picture the figure's full width (no lane); wider, the lane: the button right of the
          // picture, level with its top, and the picture short of the figure's right edge by the lane.
          const pad = parseFloat(getComputedStyle(f).paddingRight) || 0;
          const place = innerWidth <= 480
            ? br.bottom <= ir.top + 0.5 && Math.abs(br.right - ir.right) <= 1.5 && pad === 0 && Math.abs(ir.width - fr.width) <= 1
            : br.left >= ir.right - 0.5 && Math.abs(br.top - ir.top) <= 1.5 && pad > 30 && ir.right <= fr.right - pad + 0.5;
          // r28 round 2: above 480 px the picture is drawn at its cap, min(the column, 36rem, 1.75x
          // its own width, 60% of the screen's height in its shape); --fig-w is on it.
          // r29: that height is never under 440 px (a landscape phone).
          const nw = img.naturalWidth, nh = img.naturalHeight;
          const col = f.clientWidth - (parseFloat(getComputedStyle(f).paddingLeft) || 0) - pad;
          const capH = Math.max(0.6 * innerHeight, 440);
          const cap = nw && nh ? Math.min(col, 36 * rem, 1.75 * nw, capH * nw / nh) : 0;
          return { id: w.dataset.figId, url: w.dataset.figUrl, loaded: img.naturalWidth > 0, hit, inFig, place, pad, btn: Math.min(br.width, br.height), iw: ir.width, ih: ir.height, fw: fr.width,
            nw, nh, cap, capH, vh: innerHeight, vars: !!img.style.getPropertyValue("--fig-w"),
            img: [Math.round(ir.left), Math.round(ir.top), Math.round(ir.right), Math.round(ir.bottom)], b: [Math.round(br.left), Math.round(br.top), Math.round(br.right), Math.round(br.bottom)] };
        });
      }, batch);
      for (const r of res) {
        measured++;
        if (!r.loaded) unloaded.push(r.id);
        minBtn = Math.min(minBtn, r.btn);
        if (r.hit || !r.inFig || !r.loaded || !r.place) bad.push(r);
        if (r.iw > widest.iw) widest = r;
        all.push(r);
      }
    }
    const hs = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const where = size.width <= 480 ? "above the picture (right-aligned), the picture the column's full width" : "beside the picture in its lane";
    check(measured === figs.length && bad.length === 0 && minBtn >= 33 && hs <= 0,
      `${tag}: all ${measured} figures loaded, and on every one the button (${Math.floor(minBtn)} px) is ${where}, inside the figure, never over the picture; no sideways scroll (widest picture ${Math.round(widest.iw)} of a ${Math.round(widest.fw)} px figure)`,
      { bad: bad.slice(0, 6), unloaded: unloaded.slice(0, 6), minBtn, hs });

    // r28 round 2 (tester Low 1 of r27: 134 msse figures stretched past 1.5x, 83 taller than 3/4 of
    // the screen at 1366x768).
    const loaded = all.filter(r => r.loaded && r.nw && r.nh);
    const scale = (r) => r.iw / r.nw;
    const most = loaded.reduce((a, r) => (!a || scale(r) > scale(a) ? r : a), null);
    const tallest = loaded.reduce((a, r) => (!a || r.ih > a.ih ? r : a), null);
    const over15 = loaded.filter(r => scale(r) > 1.5).length, over34 = loaded.filter(r => r.ih > 0.75 * r.vh).length;
    info(`${tag}: ${over15} figures drawn past 1.5x their own width, ${over34} taller than 3/4 of the screen; most grown ${most ? scale(most).toFixed(2) : "-"}x (${most && most.id}), tallest ${tallest ? Math.round(tallest.ih) : "-"} of ${size.height} px (${tallest && tallest.id})`);
    if (size.width > 480) {
      // r29: a short screen (a landscape phone) has the 440 px floor, so there a figure may be
      // taller than 3/4 of it (it scrolls past); from 734 px high the 60% cap is unchanged.
      const capH = Math.max(0.6 * size.height, 440), short = capH > 0.6 * size.height;
      const off = loaded.filter(r => !r.vars || r.iw > r.cap + 1 || r.iw < r.cap - 1.5 || r.ih > r.capH + 2.5);
      check(off.length === 0 && (short || over34 === 0) && (!most || scale(most) <= 1.76),
        `${tag}: every figure is drawn at its cap (the column, 36rem, 1.75x its own width, ${short ? "440 px high (the floor on a short screen)" : "60% of the screen's height"}): none wider, none taller than ${Math.round(capH)} px, none past 1.75x`,
        off.slice(0, 6).map(r => ({ id: r.id, nat: [r.nw, r.nh], drawn: [Math.round(r.iw), Math.round(r.ih)], cap: Math.round(r.cap), vars: r.vars })));
      // r29 (tester Low 2 of r28): msse-math:xbkpalfmel (510x1012, printed labels (1)-(4)) was
      // drawn 109x214 at 740x360. On a short screen it now keeps the floor's height.
      const tall = short && loaded.find(r => r.id === TALL_ID);
      if (tall) check(tall.ih >= 430 && tall.iw >= 215,
        `${tag}: ${TALL_ID} (${tall.nw}x${tall.nh}) is drawn ${Math.round(tall.iw)}x${Math.round(tall.ih)}, readable (it was 109x214 at 740x360 in r28)`, { drawn: [tall.iw, tall.ih], cap: tall.cap });
    }
    // The enlarge view is never smaller than the picture on the page: the most grown and the
    // tallest figure, each alone in the practice screen.
    for (const r of [most, tallest].filter((x, i, a) => x && a.findIndex(y => y && y.url === x.url) === i)) {
      const z = await page.evaluate(async (fr) => {
        const box = document.getElementById("pfQText");
        box.innerHTML = QTYPES.stemHtml({ _bank: "msse-intel", question: "", fig: { kind: "img", url: fr.url, alt: "x" } });
        const pic = box.querySelector(".qt-fig > img");
        if (!(pic.complete && pic.naturalWidth)) await new Promise(res => { pic.addEventListener("load", res, { once: true }); pic.addEventListener("error", res, { once: true }); setTimeout(res, 8000); });
        await new Promise(res => setTimeout(res, 50));
        pic.scrollIntoView({ block: "center" });
        const inl = pic.getBoundingClientRect();
        pic.click();
        const t0 = Date.now();
        let zi = null;
        while (Date.now() - t0 < 5000) {
          const g = document.getElementById("figZoom");
          zi = g && g.open ? g.querySelector(".figzoom-img") : null;
          if (zi && zi.complete && zi.naturalWidth && zi.style.width) break;
          await new Promise(res => setTimeout(res, 50));
        }
        const zr = zi ? zi.getBoundingClientRect() : null;
        return { inline: [Math.round(inl.width), Math.round(inl.height)], zoom: zr ? [Math.round(zr.width), Math.round(zr.height)] : null };
      }, r);
      check(!!z.zoom && z.zoom[0] >= z.inline[0] - 1 && z.zoom[1] >= z.inline[1] - 2,
        `${tag}: ${r.id} (${r === most ? "the most grown" : "the tallest"}): the enlarge view (${z.zoom ? z.zoom.join("x") : "-"}) is no smaller than the picture on the page (${z.inline.join("x")})`, z);
      await page.keyboard.press("Escape");
      await dlgShut(page);
      await L.sleep(400);
    }
  } catch (e) { check(false, `${tag}: ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await ctx.close(); }
}

async function browserChecks() {
  const RS = require("./route-server");
  const port = Number(process.env.SCHOLAR_R22_UI_PORT || 5992);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  // r31: another site (another origin: localhost, not 127.0.0.1) with a link to the app.
  const extPort = Number(process.env.SCHOLAR_R22_EXT_PORT || port + 1);
  const ext = "http://localhost:" + extPort + "/";
  const extServer = require("http").createServer((req, res) => {
    const to = new URL(req.url, ext).searchParams.get("to") || base;
    res.writeHead(200, { "content-type": "text/html" });
    res.end(`<!doctype html><title>other</title><a id="go" href="${to.replace(/[^\w:/.?=&%-]/g, "")}">go</a>`);
  });
  await new Promise(r => extServer.listen(extPort, "127.0.0.1", r));
  const errors = [];
  const { browser } = await L.launch({ exam: null, autologin: false });
  try {
    // SCHOLAR_R22_ONLY="360,en,out": a part only (while debugging).
    const only = (process.env.SCHOLAR_R22_ONLY || "").split(",").filter(Boolean);
    const want = (x) => !only.some(o => o === "mr" || o === "en") || only.includes(x);
    const part = (x) => !only.some(o => o === "in" || o === "out") || only.includes(x);
    for (const lang of ["mr", "en"].filter(want).filter(() => only.join() !== "figs")) {
      for (const size of SIZES.filter(s => !only.some(o => /^\d+$/.test(o)) || only.includes(String(s.width)))) {
        if (part("out")) { try { await signedOut(browser, base, errors, lang, size); } catch (e) { check(false, `signed out ${size.width} ${lang}: ran to the end`, String(e.stack || e).slice(0, 600)); } }
        if (part("in")) await signedIn(browser, base, errors, lang, size);
      }
      if (part("in")) await reloadOpen(browser, base, errors, lang, SIZES[0]);
      if (part("in")) for (const how of ["ext", "fresh"]) await enteredFrom(browser, base, errors, lang, SIZES[lang === "mr" ? 0 : 2], how);
      // r31: the tester's three at 390 in Marathi; practice from another site at 1366 in English.
      if (part("in")) for (const how of (lang === "mr" ? ["ext", "insite", "paper"] : ["ext"])) await outAndBack(browser, base, ext, errors, lang, SIZES[lang === "mr" ? 1 : 2], how);
    }
    // SCHOLAR_R22_ONLY="figs": every figure of both packs only.
    if (!only.length || only.includes("figs")) {
      const F = packFigures();
      info(`every figure: msse-4 ${F["msse-4"].length}, msse-7 ${F["msse-7"].length} pictures`);
      for (const p of ["msse-4", "msse-7"]) {
        check(F[p].length > 100, `${p}: its image figures are listed (${F[p].length})`);
        // r28 round 2: 390 too (the figures still fill the column there). r29: landscape phones.
        for (const size of SIZES.concat(SHORT)) await everyFigure(browser, base, errors, p, F[p], size);
      }
    }
  } finally { await browser.close(); }
  await new Promise(r => server.close(r));
  await new Promise(r => extServer.close(r));
  const d = path.dirname(pub);
  if (path.basename(pub) === "public" && /^satprep-routes-/.test(path.basename(d))) fs.rmSync(d, { recursive: true, force: true });
  check(errors.length === 0, "browser: no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  nodeChecks();
  if (process.argv[2] !== "node") await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
