/*
 * The product's name, the trademark notice for the exam names and the operator's
 * contact details: the one place to edit when the product is renamed (B6) or
 * when the owner supplies their details (B4). Used by every page (index.html,
 * confirm.html, privacy.html, checkout.html, trademarks/: elements marked
 * data-brand, data-tm-line, data-tm-notice, data-operator), by the emails
 * (templates.js) and by the mock backend.
 *
 * The trademark notice (owner, 2026-11-17): the full non-affiliation notice
 * (trademarkNotice) lives on its own page, /trademarks/ ("Trademarks and
 * disclaimers"); page footers carry one line (trademarkLine) linking there, and
 * emails the line with the page's full address (trademarkEmailLines).
 *
 * Works both as a classic script (pages: <script src>) and as an ES module
 * imported for its side effect (templates.js: import "./brand.js"), so it has
 * no import or export statement: it sets globalThis.SATPREP_BRAND.
 *
 * Renaming: change `name` (and `mark`, the letter in the logo square) here,
 * then the "name" / "short_name" in manifest.webmanifest (JSON can't read
 * this file; tests/phase4c-unit-test.js fails if they disagree) and bump the
 * cache-busting versions (index.html, confirm.html, privacy.html, sw.js).
 * The name must not contain an exam's mark (SAT, PSAT, GRE, ...): see
 * supabase/README.md, "Name and trademarks". Renamed to ExamStdy on
 * 2026-11-15 (site https://examstdy.com); the logo images in icons/ still
 * show the old design until the new logo arrives.
 */
(function (root) {
  "use strict";

  // The operator's details (B4), supplied by the owner on 2026-11-15. An empty
  // value is left out of the pages (its [data-operator-line] wrapper is hidden);
  // a value in [brackets] is a placeholder still to be filled in.
  const OPERATOR = {
    name: "ExamStdy",
    address: "",
    phone: "",
    privacyEmail: "privacy@examstdy.com",
  };
  // The date privacy.html last changed in substance. tests/phase4c-unit-test.js
  // pins a hash of the notice's text: change the text and that test fails until
  // this date (and the pinned hash) are updated, so "Last updated" stays true.
  const PRIVACY_UPDATED = "2026-12-07";
  // The date trademarks/index.html (the full notice below) last changed.
  const TRADEMARKS_UPDATED = "2026-11-17";

  // The tests' display names (script.js TESTS) with the College Board's
  // marks, as written on first use. Verify each mark against the College
  // Board's current trademark list before launch. "PSAT and SAT practice" is
  // the SAT pack's name on the exam picker (packs/sat/pack.json names.en,
  // E1.8; compliance F10: not "SAT Suite", which echoes the College Board's
  // own programme name).
  const MARKS = {
    "SAT": "SAT®",
    "PSAT/NMSQT & PSAT 10": "PSAT/NMSQT® & PSAT™ 10",
    "PSAT and SAT practice": "PSAT™ and SAT® practice",
  };
  const markTest = (name) => MARKS[name] || String(name == null ? "" : name);

  const NAME = "ExamStdy";
  // The full notice's page (a physical directory, trademarks/index.html).
  const TRADEMARKS_PATH = "/trademarks/";
  const SITE = "https://examstdy.com";
  const TM_LINE = NAME + " is an independent practice site, not affiliated with any exam body.";
  // The College Board's notice. Its guidelines want it at the foot of every
  // page (and email) that shows its marks, and say a separate legal page
  // does not count; the PSAT/NMSQT® sentence is required word for word,
  // "without exception" (compliance C1, 2026-10-25; L1 review, 2026-11-17).
  // So footers carry it after the short line; the other exam bodies'
  // notices stay on /trademarks/.
  // PSAT™ 8/9 left the list with the test (owner, 2026-11-29: the site no longer offers it).
  const CB_NOTICE = "SAT® and PSAT™ 10 are trademarks registered or owned by the College Board, " +
    "which is not affiliated with, and does not endorse, this product. " +
    "PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, " +
    "which are not affiliated with, and do not endorse, this product.";
  const FOOT_LINE = TM_LINE + " " + CB_NOTICE;

  const BRAND = Object.freeze({
    name: NAME,
    mark: "E",
    // The public site (informational; the app itself works from any origin,
    // and the backend's SITE_URL is set in config.js / the function secrets).
    url: SITE,
    // What the app does, for metadata (index.html <meta name="description">,
    // manifest.webmanifest "description"): no College Board mark may appear
    // or ETS mark may appear in meta tags (compliance C2), and it claims only
    // what the site offers today, so it names no exam. The manifest must repeat it word for word (tests/phase4c-unit-test.js).
    // Owner, 2026-12-08: the site is a Maharashtra scholarship-exam platform (no entrance-exam wording).
    description: "Maharashtra scholarship exam practice in Marathi and English: past-paper questions, every answer explained, and timed practice papers.",
    // The site-level tagline (index.html sign-in screen, [data-tagline]):
    // platform-wide and neutral (owner, 2026-11-19, ads launch): the exams
    // with live practice, no exam body's mark (no SAT, PSAT or GRE), so the
    // sign-in screen's footer needs only the short line ([data-tm-plain]).
    // The live exams are the first bullet under it (index.html .auth-points).
    tagline: "Daily exam practice, explained.",
    // What the app is for, with the marks (first use on a page or in an email).
    testsLine: "the PSAT/NMSQT®, PSAT™ 10 and SAT®",
    // The full non-affiliation notice, on /trademarks/ (wording to be
    // confirmed by the owner's lawyer; until 2026-11-17 it was the footnote of
    // every page and email). The College Board's guidelines require
    // the second sentence, word for word, "without exception" wherever
    // PSAT/NMSQT® is used (compliance C1, 2026-10-25). The rest covers the
    // other exam names, used only descriptively (rename, 2026-11-15).
    trademarkNotice: CB_NOTICE + " " +
      "GRE® is a registered trademark of ETS. This product is not endorsed or approved by ETS. " +
      "JEE (Main) and NEET (UG) are conducted by the National Testing Agency (NTA), and JEE (Advanced) by the Indian Institutes of Technology under the Joint Admission Board; " +
      "UPSC and MPSC are the Union and Maharashtra Public Service Commissions. " +
      NAME + " is not affiliated with, endorsed by or approved by any of these bodies, or by the National Medical Commission; their names are used only to describe the exams the practice is for.",
    // What page footers say, linking to TRADEMARKS_PATH (the link text,
    // "Trademarks and disclaimers →", is in each page's markup): the short
    // line, then the College Board's notice (CB_NOTICE above).
    trademarkLine: FOOT_LINE,
    // The short line alone, for the footers of another exam's screens, which
    // show no College Board mark (core/workspace.js syncFooter adds that
    // exam's own notice; ads gate G3, 2026-11-18). Emails keep trademarkLine.
    trademarkShortLine: TM_LINE,
    trademarksPath: TRADEMARKS_PATH,
    trademarksUrl: SITE + TRADEMARKS_PATH,
    // The emails' footnote: the line and the page's full address (plain text).
    trademarkEmailLines: Object.freeze([FOOT_LINE, "Trademarks and disclaimers: " + SITE + TRADEMARKS_PATH]),
    operator: Object.freeze(OPERATOR),
    privacyUpdated: PRIVACY_UPDATED,
    trademarksUpdated: TRADEMARKS_UPDATED,
    MARKS: Object.freeze(MARKS),
    markTest,
    isPlaceholder: (s) => /^\[[^\]]+\]$/.test(String(s || "")),
    // Fills a page's brand elements: [data-brand] (the name), [data-brand-mark]
    // (the logo letter), [data-tm-line] (the footer line), [data-tm-notice]
    // (the full notice, on /trademarks/), [data-tests-line],
    // [data-tagline],
    // [data-operator="name|address|phone|privacyEmail"]; and the title.
    apply(doc) {
      const d = doc || (typeof document !== "undefined" ? document : null);
      if (!d || !d.querySelectorAll) return;
      const set = (sel, text) => { for (const el of d.querySelectorAll(sel)) el.textContent = text; };
      set("[data-brand]", BRAND.name);
      set("[data-brand-mark]", BRAND.mark);
      // A footer that core/workspace.js has given another exam's line
      // (data-tm-exam) keeps it, whenever this runs.
      set("[data-tm-line]:not([data-tm-exam]):not([data-tm-plain])", BRAND.trademarkLine);
      // A footer on a screen with no College Board mark (the sign-in screen): the short line only.
      set("[data-tm-plain]", BRAND.trademarkShortLine);
      set("[data-tm-notice]", BRAND.trademarkNotice);
      set("[data-tests-line]", BRAND.testsLine);
      set("[data-tagline]", BRAND.tagline);
      for (const el of d.querySelectorAll("[data-operator]")) {
        const v = OPERATOR[el.getAttribute("data-operator")];
        if (typeof v === "string") el.textContent = v;
      }
      // A detail the owner hasn't given (empty) is left out with its wording.
      for (const el of d.querySelectorAll("[data-operator-line]")) {
        el.hidden = !OPERATOR[el.getAttribute("data-operator-line")];
      }
      set("[data-privacy-updated]", BRAND.privacyUpdated);
      set("[data-trademarks-updated]", BRAND.trademarksUpdated);
      // <title>Confirm</title> -> "ExamStdy · Confirm"; an empty title is the name alone.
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
