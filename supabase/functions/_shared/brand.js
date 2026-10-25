/*
 * The product's name, the College Board trademark notice and the operator's
 * contact details: the one place to edit when the product is renamed (B6) or
 * when the owner supplies their details (B4). Used by every page (index.html,
 * confirm.html, privacy.html: elements marked data-brand, data-tm-notice,
 * data-operator), by the emails (templates.js) and by the mock backend.
 *
 * Works both as a classic script (pages: <script src>) and as an ES module
 * imported for its side effect (templates.js: import "./brand.js"), so it has
 * no import or export statement: it sets globalThis.SATPREP_BRAND.
 *
 * Renaming: change `name` (and `mark`, the letter in the logo square) here,
 * then the "name" / "short_name" in manifest.webmanifest (JSON can't read
 * this file; tests/phase4c-unit-test.js fails if they disagree) and bump the
 * cache-busting versions (index.html, confirm.html, privacy.html, sw.js).
 * The name must not contain a College Board mark (SAT, PSAT): see
 * supabase/README.md, "Name and trademarks".
 */
(function (root) {
  "use strict";

  // Placeholders the owner must fill in before launch (B4) are in [brackets].
  const OPERATOR = {
    name: "[legal name of the owner or company]",
    address: "[postal address]",
    phone: "[telephone number]",
    privacyEmail: "[privacy contact email]",
  };

  // The tests' display names (script.js TESTS) with the College Board's
  // marks, as written on first use. Verify each mark against the College
  // Board's current trademark list before launch.
  const MARKS = {
    "SAT": "SAT®",
    "PSAT 8/9": "PSAT™ 8/9",
    "PSAT/NMSQT & PSAT 10": "PSAT/NMSQT® & PSAT™ 10",
  };
  const markTest = (name) => MARKS[name] || String(name == null ? "" : name);

  const BRAND = Object.freeze({
    name: "SAT Prep",
    mark: "S",
    // What the app does, for metadata (index.html <meta name="description">,
    // manifest.webmanifest "description"): no College Board mark may appear
    // in meta tags (compliance C2), so this names no test. The manifest must
    // repeat it word for word (tests/phase4c-unit-test.js).
    description: "Adaptive reading, writing and math practice with instant feedback and timed full-length practice tests.",
    // What the app is for, with the marks (first use on a page or in an email).
    testsLine: "the PSAT™ 8/9, PSAT/NMSQT®, PSAT™ 10 and SAT®",
    // The non-affiliation footnote on every page and email (wording to be
    // confirmed by the owner's lawyer). Two sentences: the College Board's
    // guidelines require the second one, word for word, "without exception"
    // wherever PSAT/NMSQT® is used (compliance C1, 2026-10-25).
    trademarkNotice: "SAT®, PSAT™ 10 and PSAT™ 8/9 are trademarks registered or owned by the College Board, " +
      "which is not affiliated with, and does not endorse, this product. " +
      "PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, " +
      "which are not affiliated with, and do not endorse, this product.",
    operator: Object.freeze(OPERATOR),
    MARKS: Object.freeze(MARKS),
    markTest,
    isPlaceholder: (s) => /^\[[^\]]+\]$/.test(String(s || "")),
    // Fills a page's brand elements: [data-brand] (the name), [data-brand-mark]
    // (the logo letter), [data-tm-notice] (the footnote), [data-tests-line],
    // [data-operator="name|address|phone|privacyEmail"]; and the title.
    apply(doc) {
      const d = doc || (typeof document !== "undefined" ? document : null);
      if (!d || !d.querySelectorAll) return;
      const set = (sel, text) => { for (const el of d.querySelectorAll(sel)) el.textContent = text; };
      set("[data-brand]", BRAND.name);
      set("[data-brand-mark]", BRAND.mark);
      set("[data-tm-notice]", BRAND.trademarkNotice);
      set("[data-tests-line]", BRAND.testsLine);
      for (const el of d.querySelectorAll("[data-operator]")) {
        const v = OPERATOR[el.getAttribute("data-operator")];
        if (typeof v === "string") el.textContent = v;
      }
      // <title>Confirm</title> -> "SAT Prep · Confirm"; an empty title is the name alone.
      if (!d.documentElement || d.documentElement.hasAttribute("data-brand-titled")) return;
      d.documentElement.setAttribute("data-brand-titled", "");
      d.title = d.title ? BRAND.name + " · " + d.title : BRAND.name;
      for (const m of d.querySelectorAll('meta[name="apple-mobile-web-app-title"]')) m.setAttribute("content", BRAND.name);
    },
  });

  root.SATPREP_BRAND = BRAND;
  if (typeof document !== "undefined" && document.addEventListener) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => BRAND.apply(document));
    else BRAND.apply(document);
  }
})(typeof globalThis !== "undefined" ? globalThis : self);
