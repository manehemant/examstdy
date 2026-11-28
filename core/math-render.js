/*
 * Maths and chemistry notation for question text (platform plan E2.1): KaTeX
 * with the mhchem extension, self-hosted in vendor/katex-<version>/ (see
 * vendor/README.md). Not wired into script.js yet: the qtype work (E1.4/E2.2)
 * calls it. tools/content-schema.js uses the same splitting, so the content
 * validator and the page agree on what counts as maths.
 *
 * Notation in content (content/SCHEMA.md): inline maths between $...$, display
 * maths between $$...$$, chemistry as \ce{...} inside either, and \$ for a
 * literal dollar sign (prices in GRE and CSAT items). Everything outside the
 * delimiters is plain text and is HTML-escaped.
 *
 *   MATH_RENDER.segments(text)  { parts: [{ math: false, text } | { math: true, tex, display }],
 *                                 error: null | "message" } (an unclosed $ is an error)
 *   MATH_RENDER.hasMath(text)   whether text has any maths in it
 *   MATH_RENDER.toHtml(text)    HTML: text escaped, maths rendered by KaTeX; maths
 *                               KaTeX can't parse (or before KaTeX is loaded) is
 *                               shown as its escaped source in <span class="math-src">
 *   MATH_RENDER.load(base?)     Promise of katex: adds the stylesheet and the two
 *                               scripts once (with their integrity hashes, so a
 *                               changed file is refused); base defaults to VENDOR.base
 *   MATH_RENDER.use(katex)      use this katex (Node: tools/content-schema.js)
 *   MATH_RENDER.VENDOR          the vendored files and their sha384 hashes
 *
 * Classic script, no build step: sets the MATH_RENDER global (and module.exports
 * under Node).
 */
(function (root) {
  "use strict";

  const VENDOR = {
    version: "0.19.1",
    base: "vendor/katex-0.19.1/",
    css: { file: "katex.min.css", integrity: "sha384-WwGtaC6ywCHxA5cstpj/3+xIZvTez8dq2IcBQaXRkenHZ7FVVq1ZROtURwfbtTlG" },
    js: { file: "katex.min.js", integrity: "sha384-a1WQdjRj162i159OYq041X6I4K8NenkrI09LlPmiHg0YOb7CR+wJOraXwK9abpnE" },
    mhchem: { file: "contrib/mhchem.min.js", integrity: "sha384-fB8BH//9nBzROkMUsu/Dr35jWHIbnKesUo9rW0hfEgw8mZGnkAyBAjKX9F98OVuo" },
  };

  let katex = null;
  let loading = null;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  // Splits text at its $ / $$ delimiters. \$ outside maths is a literal dollar;
  // inside maths it stays as TeX's own \$.
  function segments(text) {
    const s = String(text);
    const parts = [];
    let buf = "", i = 0;
    const flush = () => { if (buf) parts.push({ math: false, text: buf }); buf = ""; };
    while (i < s.length) {
      const ch = s[i];
      if (ch === "\\" && s[i + 1] === "$") { buf += "$"; i += 2; continue; }
      if (ch !== "$") { buf += ch; i++; continue; }
      const display = s[i + 1] === "$";
      const open = display ? 2 : 1;
      let j = i + open, tex = "";
      for (;;) {
        if (j >= s.length) return { parts, error: "unclosed " + (display ? "$$" : "$") + " at character " + i };
        if (s[j] === "\\" && j + 1 < s.length) { tex += s[j] + s[j + 1]; j += 2; continue; }
        if (s[j] === "$") break;
        tex += s[j]; j++;
      }
      if (display && s[j + 1] !== "$") return { parts, error: "$$ at character " + i + " closed by a single $" };
      if (!tex.trim()) return { parts, error: "empty maths at character " + i };
      flush();
      parts.push({ math: true, tex, display });
      i = j + open;
    }
    flush();
    return { parts, error: null };
  }

  function hasMath(text) {
    return segments(text).parts.some(p => p.math);
  }

  function toHtml(text) {
    const seg = segments(text);
    if (seg.error) return escapeHtml(text);
    return seg.parts.map(p => {
      if (!p.math) return escapeHtml(p.text);
      if (katex) {
        try { return katex.renderToString(p.tex, { displayMode: p.display, throwOnError: true, output: "htmlAndMathml" }); }
        catch (_) { /* shown as source below */ }
      }
      return `<span class="math-src">${escapeHtml(p.display ? "$$" + p.tex + "$$" : "$" + p.tex + "$")}</span>`;
    }).join("");
  }

  function use(k) { katex = k; return k; }

  function addScript(doc, src, integrity) {
    return new Promise((resolve, reject) => {
      const el = doc.createElement("script");
      el.src = src;
      el.integrity = integrity;
      el.async = false;
      el.onload = () => resolve();
      el.onerror = () => reject(new Error("could not load " + src));
      doc.head.appendChild(el);
    });
  }

  function load(base) {
    if (katex) return Promise.resolve(katex);
    if (loading) return loading;
    const doc = root.document;
    if (!doc) return Promise.reject(new Error("MATH_RENDER.load needs a page; under Node call MATH_RENDER.use(katex)"));
    const b = base || VENDOR.base;
    const css = doc.createElement("link");
    css.rel = "stylesheet";
    css.href = b + VENDOR.css.file;
    css.integrity = VENDOR.css.integrity;
    doc.head.appendChild(css);
    loading = addScript(doc, b + VENDOR.js.file, VENDOR.js.integrity)
      .then(() => addScript(doc, b + VENDOR.mhchem.file, VENDOR.mhchem.integrity))
      .then(() => {
        if (!root.katex) throw new Error("katex did not load");
        return use(root.katex);
      })
      .catch(err => { loading = null; throw err; });
    return loading;
  }

  const MATH_RENDER = { segments, hasMath, toHtml, load, use, escapeHtml, VENDOR };
  root.MATH_RENDER = MATH_RENDER;
  if (typeof module !== "undefined" && module.exports) module.exports = MATH_RENDER;
})(typeof self !== "undefined" ? self : globalThis);
