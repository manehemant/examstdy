/*
 * Figures and data displays for questions (Phase 2C). A question may carry a
 * compact spec, `fig: { type, ... }`, written by build-bank.js; this file turns
 * it into HTML: a real <table>, or an inline SVG with a text description and an
 * equivalent data table for screen readers. Shared by the page (script.js), the
 * build (which checks every spec with FIGURES.check) and the tests.
 *
 * Spec types (all numbers plain JSON numbers):
 *   table   { title, cols: [header…], rows: [[cell…]…], rowHeads: bool }
 *   bar     { title, xLabel, yLabel, cats: [label…], series: [{ name, vals }], y: [min, max, step] }
 *   line    { title, xLabel, yLabel, xs: [label…], series: [{ name, vals }], y: [min, max, step] }
 *   hist    { title, xLabel, yLabel, bins: [label…], counts: [n…], y: [0, max, step] }
 *   scatter { title, xLabel, yLabel, x: [min, max, step], y: [min, max, step], pts: [[x, y]…], fit?: [m, b], mark?: [x, y, "P"] }
 *   xy      { x: [min, max, step], y: [min, max, step], curves: [{ k: "line", m, b } | { k: "quad", a, h, v }],
 *             pts?: [[x, y, label]…], name?: "y = f(x)" }
 *   geo     { w, h, alt, items: [[kind, …]…], ns?: 1 }   geometry drawn from primitives:
 *             ["poly", [x, y, x, y, …]]  ["seg", x1, y1, x2, y2, arrows?]  ["circle", cx, cy, r]
 *             ["dot", x, y]  ["text", x, y, "label", anchor?]  ["right", x, y, ux, uy, vx, vy]
 *             ["arc", cx, cy, r, fromDeg, toDeg]  ["tick", x1, y1, x2, y2, n]  ["shade", [x, y, …]]
 *             ["hole", cx, cy, r] (an unshaded disc on top of a shaded region)
 *             (SVG coordinates, y down, in a w × h box; ns: 1 adds "Note: Figure not drawn to scale.")
 * Colours come from CSS classes (styles.css), so figures follow light and dark mode.
 */
(function (root) {
  "use strict";

  const W = 320;            // viewBox width; figures scale with the column (max-width in CSS)
  let clipCount = 0;
  const FONT = 12;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  // Numbers as the test prints them: a real minus sign, no float noise.
  function num(n) {
    const v = Math.round(Number(n) * 1e6) / 1e6;
    return (v < 0 ? "−" : "") + String(Math.abs(v));
  }
  function r1(x) { return Math.round(x * 10) / 10; }
  function ticks(min, max, step) {
    const out = [];
    for (let v = min; v <= max + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
    return out;
  }
  // Label every tick unless that would crowd the axis (then every 2nd or 5th).
  function labelEvery(n, room) {
    for (const k of [1, 2, 5, 10]) if (n / k <= room) return k;
    return 10;
  }
  function wrapLabel(text, x, y, maxChars, cls) {
    const words = String(text).split(" ");
    const lines = [];
    let cur = "";
    for (const w of words) {
      if (cur && (cur + " " + w).length > maxChars) { lines.push(cur); cur = w; } else cur = cur ? cur + " " + w : w;
    }
    if (cur) lines.push(cur);
    return `<text class="${cls}" x="${r1(x)}" y="${r1(y)}" text-anchor="middle">` +
      lines.slice(0, 2).map((l, i) => `<tspan x="${r1(x)}" dy="${i ? FONT + 1 : 0}">${esc(l)}</tspan>`).join("") + `</text>`;
  }

  // ── Data tables (the table type, and the screen-reader copy of every graph) ──

  function dataTable(spec) {
    switch (spec.type) {
      case "table": return { head: spec.cols, rows: spec.rows, rowHeads: !!spec.rowHeads };
      case "bar":
        return { head: [spec.xLabel || ""].concat(spec.series.map(s => s.name || spec.yLabel || "Value")),
          rows: spec.cats.map((c, i) => [c].concat(spec.series.map(s => num(s.vals[i])))), rowHeads: true };
      case "line":
        return { head: [spec.xLabel || ""].concat(spec.series.map(s => s.name || spec.yLabel || "Value")),
          rows: spec.xs.map((x, i) => [x].concat(spec.series.map(s => num(s.vals[i])))), rowHeads: true };
      case "hist":
        return { head: [spec.xLabel || "", spec.yLabel || "Frequency"], rows: spec.bins.map((b, i) => [b, num(spec.counts[i])]), rowHeads: true };
      case "scatter":
        return { head: [spec.xLabel || "x", spec.yLabel || "y"], rows: spec.pts.map(p => [num(p[0]), num(p[1])]), rowHeads: false };
      case "xy": {
        // The lattice points each graph passes through inside the window.
        const rows = [];
        spec.curves.forEach((c, k) => {
          for (const x of ticks(spec.x[0], spec.x[1], 1)) {
            const y = curveY(c, x);
            if (Math.abs(y - Math.round(y)) < 1e-9 && y >= spec.y[0] && y <= spec.y[1]) rows.push([curveName(spec, k), num(x), num(Math.round(y))]);
          }
        });
        return { head: ["Graph", "x", "y"], rows, rowHeads: false };
      }
      default: return null;
    }
  }
  function curveY(c, x) { return c.k === "quad" ? c.a * (x - c.h) * (x - c.h) + c.v : c.m * x + c.b; }
  function curveName(spec, k) {
    if (spec.curves.length === 1) return spec.name || "Graph";
    return (spec.names && spec.names[k]) || "Graph " + (k + 1);
  }
  function tableHtml(t, caption, cls) {
    const cell = (v, i, rowHead) => (rowHead && i === 0 ? `<th scope="row">${esc(v)}</th>` : `<td>${esc(v)}</td>`);
    return `<table class="${cls}">` + (caption ? `<caption>${esc(caption)}</caption>` : "") +
      `<thead><tr>${t.head.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>` +
      `<tbody>${t.rows.map(r => `<tr>${r.map((v, i) => cell(v, i, t.rowHeads)).join("")}</tr>`).join("")}</tbody></table>`;
  }

  // ── Text descriptions ──

  function describe(spec) {
    switch (spec.type) {
      case "table": return "Table" + (spec.title ? ": " + spec.title : "") + ", " + spec.rows.length + " rows.";
      case "bar":
        return "Bar graph" + (spec.title ? " titled " + spec.title : "") + ". The horizontal axis shows " + (spec.xLabel || "categories") +
          "; the vertical axis shows " + (spec.yLabel || "values") + " from " + num(spec.y[0]) + " to " + num(spec.y[1]) +
          ". " + (spec.series.length > 1 ? "Each category has a bar for " + spec.series.map(s => s.name).join(" and ") + ". " : "") + "The values are in the table that follows.";
      case "line":
        return "Line graph" + (spec.title ? " titled " + spec.title : "") + ". The horizontal axis shows " + (spec.xLabel || "x") +
          "; the vertical axis shows " + (spec.yLabel || "values") + " from " + num(spec.y[0]) + " to " + num(spec.y[1]) +
          ". " + (spec.series.length > 1 ? "One line each for " + spec.series.map(s => s.name).join(" and ") + ". " : "") + "The values are in the table that follows.";
      case "hist":
        return "Histogram" + (spec.title ? " titled " + spec.title : "") + ". The horizontal axis shows " + (spec.xLabel || "values") +
          "; the vertical axis shows " + (spec.yLabel || "frequency") + ". The frequencies are in the table that follows.";
      case "scatter":
        return "Scatterplot" + (spec.title ? " titled " + spec.title : "") + " of " + spec.pts.length + " points. The horizontal axis shows " +
          (spec.xLabel || "x") + " from " + num(spec.x[0]) + " to " + num(spec.x[1]) + "; the vertical axis shows " + (spec.yLabel || "y") +
          " from " + num(spec.y[0]) + " to " + num(spec.y[1]) + "." +
          (spec.mark ? " Point " + spec.mark[2] + " is the data point at (" + num(spec.mark[0]) + ", " + num(spec.mark[1]) + ")." : "") +
          (spec.fit ? " A line of best fit is drawn; it passes through (" + num(spec.x[0]) + ", " + num(spec.fit[0] * spec.x[0] + spec.fit[1]) +
            ") and (" + num(spec.x[1]) + ", " + num(spec.fit[0] * spec.x[1] + spec.fit[1]) + ")." : "") + " The points are in the table that follows.";
      case "xy":
        return "Graph in the xy-plane. The x-axis runs from " + num(spec.x[0]) + " to " + num(spec.x[1]) + " and the y-axis from " +
          num(spec.y[0]) + " to " + num(spec.y[1]) + ", with grid lines every " + num(spec.x[2]) + " unit" + (spec.x[2] === 1 ? "" : "s") + ". " +
          (spec.curves.length === 1 ? (spec.curves[0].k === "quad" ? "A parabola is graphed." : "A line is graphed.") : spec.curves.length + " graphs are shown.") +
          " The points with whole-number coordinates that the graph" + (spec.curves.length === 1 ? " passes" : "s pass") + " through are in the table that follows." +
          (spec.pts && spec.pts.length ? " Marked points: " + spec.pts.map(p => (p[2] ? p[2] + " " : "") + "(" + num(p[0]) + ", " + num(p[1]) + ")").join(", ") + "." : "");
      case "geo": return spec.alt;
      default: return "";
    }
  }

  // ── Axes and plotting area shared by the graphs ──

  function frame(spec, opts) {
    const H = opts.height || 230;
    const L = opts.left || 46, R = 12, T = 12, B = opts.bottom || 52;
    const pw = W - L - R, ph = H - T - B;
    const [ymin, ymax, ystep] = spec.y;
    const yFor = (v) => T + ph * (1 - (v - ymin) / (ymax - ymin));
    let g = "";
    const yt = ticks(ymin, ymax, ystep);
    const every = labelEvery(yt.length - 1, 8);
    yt.forEach((v, i) => {
      const y = r1(yFor(v));
      g += `<line class="fig-grid" x1="${L}" y1="${y}" x2="${W - R}" y2="${y}"/>`;
      if (i % every === 0) g += `<text class="fig-tick" x="${L - 5}" y="${r1(y + 4)}" text-anchor="end">${esc(num(v))}</text>`;
    });
    g += `<line class="fig-axis" x1="${L}" y1="${T}" x2="${L}" y2="${T + ph}"/><line class="fig-axis" x1="${L}" y1="${T + ph}" x2="${W - R}" y2="${T + ph}"/>`;
    if (spec.yLabel) g += `<text class="fig-label" x="${11}" y="${r1(T + ph / 2)}" text-anchor="middle" transform="rotate(-90 11 ${r1(T + ph / 2)})">${esc(spec.yLabel)}</text>`;
    if (spec.xLabel) g += `<text class="fig-label" x="${r1(L + pw / 2)}" y="${H - 6}" text-anchor="middle">${esc(spec.xLabel)}</text>`;
    return { H, L, R, T, B, pw, ph, yFor, g };
  }

  function svgOpen(H, label) {
    return `<svg class="fig-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}" font-size="${FONT}">`;
  }

  function legend(series, y) {
    if (series.length < 2) return "";
    let x = 50, out = "";
    series.forEach((s, i) => {
      out += `<rect class="fig-s${i + 1}" x="${x}" y="${y - 9}" width="10" height="10" rx="2"/>` +
        `<text class="fig-tick" x="${x + 14}" y="${y}">${esc(s.name)}</text>`;
      x += 24 + String(s.name).length * 6.5;
    });
    return out;
  }

  function renderBar(spec) {
    const multi = spec.series.length > 1;
    const f = frame(spec, { bottom: multi ? 66 : 52 });
    let g = f.g;
    const n = spec.cats.length, slot = f.pw / n;
    const barW = Math.min(44, slot * (multi ? 0.38 : 0.6));
    spec.cats.forEach((c, i) => {
      const cx = f.L + slot * (i + 0.5);
      spec.series.forEach((s, k) => {
        const x = multi ? cx - barW + k * barW : cx - barW / 2;
        const y = f.yFor(s.vals[i]), base = f.yFor(spec.y[0]);
        g += `<rect class="fig-bar fig-s${k + 1}" x="${r1(x)}" y="${r1(y)}" width="${r1(barW)}" height="${r1(Math.max(0, base - y))}"/>`;
      });
      g += wrapLabel(c, cx, f.T + f.ph + 15, Math.max(6, Math.floor(slot / 6.5)), "fig-tick");
    });
    g += legend(spec.series, f.H - 22);
    return svgOpen(f.H, describe(spec)) + g + `</svg>`;
  }

  function renderHist(spec) {
    const f = frame(spec, {});
    let g = f.g;
    const n = spec.bins.length, slot = f.pw / n;
    spec.counts.forEach((c, i) => {
      const x = f.L + slot * i, y = f.yFor(c), base = f.yFor(spec.y[0]);
      g += `<rect class="fig-bar fig-s1 fig-hist" x="${r1(x)}" y="${r1(y)}" width="${r1(slot)}" height="${r1(Math.max(0, base - y))}"/>`;
      g += wrapLabel(spec.bins[i], x + slot / 2, f.T + f.ph + 15, Math.max(4, Math.floor(slot / 6.5)), "fig-tick");
    });
    return svgOpen(f.H, describe(spec)) + g + `</svg>`;
  }

  function renderLine(spec) {
    const multi = spec.series.length > 1;
    const f = frame(spec, { bottom: multi ? 66 : 52 });
    let g = f.g;
    const n = spec.xs.length, slot = f.pw / n;
    const xFor = (i) => f.L + slot * (i + 0.5);
    spec.xs.forEach((x, i) => { g += wrapLabel(x, xFor(i), f.T + f.ph + 15, Math.max(4, Math.floor(slot / 6.5)), "fig-tick"); });
    spec.series.forEach((s, k) => {
      const pts = s.vals.map((v, i) => r1(xFor(i)) + "," + r1(f.yFor(v)));
      g += `<polyline class="fig-curve fig-l${k + 1}" points="${pts.join(" ")}"/>`;
      s.vals.forEach((v, i) => {
        g += k === 0 ? `<circle class="fig-dot fig-s${k + 1}" cx="${r1(xFor(i))}" cy="${r1(f.yFor(v))}" r="3.5"/>`
          : `<rect class="fig-dot fig-s${k + 1}" x="${r1(xFor(i) - 3.5)}" y="${r1(f.yFor(v) - 3.5)}" width="7" height="7"/>`;
      });
    });
    g += legend(spec.series, f.H - 22);
    return svgOpen(f.H, describe(spec)) + g + `</svg>`;
  }

  function renderScatter(spec) {
    const f = frame(spec, { height: 250 });
    let g = f.g;
    const [xmin, xmax, xstep] = spec.x;
    const xFor = (v) => f.L + f.pw * (v - xmin) / (xmax - xmin);
    const xt = ticks(xmin, xmax, xstep);
    const every = labelEvery(xt.length - 1, 7);
    xt.forEach((v, i) => {
      const x = r1(xFor(v));
      g += `<line class="fig-grid" x1="${x}" y1="${f.T}" x2="${x}" y2="${f.T + f.ph}"/>`;
      if (i % every === 0) g += `<text class="fig-tick" x="${x}" y="${f.T + f.ph + 15}" text-anchor="middle">${esc(num(v))}</text>`;
    });
    if (spec.fit) {
      const [m, b] = spec.fit;
      g += `<line class="fig-curve fig-l1" x1="${r1(xFor(xmin))}" y1="${r1(f.yFor(m * xmin + b))}" x2="${r1(xFor(xmax))}" y2="${r1(f.yFor(m * xmax + b))}"/>`;
    }
    for (const [x, y] of spec.pts) g += `<circle class="fig-dot fig-s2" cx="${r1(xFor(x))}" cy="${r1(f.yFor(y))}" r="3.5"/>`;
    if (spec.mark) g += `<circle class="fig-mark" cx="${r1(xFor(spec.mark[0]))}" cy="${r1(f.yFor(spec.mark[1]))}" r="7"/>` +
      `<text class="fig-label fig-halo" x="${r1(xFor(spec.mark[0]) + 9)}" y="${r1(f.yFor(spec.mark[1]) - 8)}">${esc(spec.mark[2])}</text>`;
    return svgOpen(f.H, describe(spec)) + g + `</svg>`;
  }

  function renderXy(spec) {
    const [xmin, xmax, xstep] = spec.x, [ymin, ymax, ystep] = spec.y;
    const pad = 14;
    const unit = (W - 2 * pad) / (xmax - xmin);
    const H = Math.round(2 * pad + unit * (ymax - ymin));
    const X = (v) => pad + (v - xmin) * unit, Y = (v) => pad + (ymax - v) * unit;
    let g = "";
    for (const v of ticks(xmin, xmax, xstep)) g += `<line class="fig-grid" x1="${r1(X(v))}" y1="${pad}" x2="${r1(X(v))}" y2="${r1(H - pad)}"/>`;
    for (const v of ticks(ymin, ymax, ystep)) g += `<line class="fig-grid" x1="${pad}" y1="${r1(Y(v))}" x2="${r1(W - pad)}" y2="${r1(Y(v))}"/>`;
    const ox = X(Math.min(Math.max(0, xmin), xmax)), oy = Y(Math.min(Math.max(0, ymin), ymax));
    g += `<line class="fig-axis fig-arrow" x1="${pad - 6}" y1="${r1(oy)}" x2="${W - pad + 6}" y2="${r1(oy)}"/>` +
      `<line class="fig-axis fig-arrow" x1="${r1(ox)}" y1="${H - pad + 6}" x2="${r1(ox)}" y2="${pad - 6}"/>`;
    g += `<text class="fig-label" x="${W - 6}" y="${r1(oy - 6)}" text-anchor="end" font-style="italic">x</text>` +
      `<text class="fig-label" x="${r1(ox + 7)}" y="${pad + 2}" font-style="italic">y</text>`;
    // Tick labels: a few on each axis so the scale can be read (every `every` grid lines).
    // Labels at multiples of a round step (2, 4, …), never at the window's ends.
    const xe = labelEvery((xmax - xmin) / xstep, 7) * xstep, ye = labelEvery((ymax - ymin) / ystep, 7) * ystep;
    ticks(xmin, xmax, xstep).forEach((v) => {
      if (v === 0 || Math.abs(v / xe - Math.round(v / xe)) > 1e-9 || v === xmin || v === xmax) return;
      g += `<text class="fig-tick fig-halo" x="${r1(X(v))}" y="${r1(oy + 14)}" text-anchor="middle">${esc(num(v))}</text>`;
    });
    ticks(ymin, ymax, ystep).forEach((v) => {
      if (v === 0 || Math.abs(v / ye - Math.round(v / ye)) > 1e-9 || v === ymin || v === ymax) return;
      g += `<text class="fig-tick fig-halo" x="${r1(ox - 5)}" y="${r1(Y(v) + 4)}" text-anchor="end">${esc(num(v))}</text>`;
    });
    if (xmin < 0 && ymin < 0) g += `<text class="fig-tick fig-halo" x="${r1(ox - 5)}" y="${r1(oy + 14)}" text-anchor="end" font-style="italic">O</text>`;
    // Curves, clipped to the grid.
    g += `<clipPath id="CLIP"><rect x="${pad}" y="${pad}" width="${r1(W - 2 * pad)}" height="${r1(H - 2 * pad)}"/></clipPath><g clip-path="url(#CLIP)">`;
    spec.curves.forEach((c, k) => {
      const pts = [];
      const steps = c.k === "quad" ? 120 : 1;
      for (let i = 0; i <= steps; i++) {
        const x = xmin - 1 + (xmax - xmin + 2) * i / steps;
        let y = curveY(c, x);
        y = Math.max(ymin - 50, Math.min(ymax + 50, y));
        pts.push(r1(X(x)) + "," + r1(Y(y)));
      }
      g += `<polyline class="fig-curve fig-l${k + 1}" points="${pts.join(" ")}"/>`;
    });
    g += `</g>`;
    for (const p of spec.pts || []) {
      g += `<circle class="fig-dot fig-s2" cx="${r1(X(p[0]))}" cy="${r1(Y(p[1]))}" r="3.5"/>`;
      if (p[2]) g += `<text class="fig-label fig-halo" x="${r1(X(p[0]) + 6)}" y="${r1(Y(p[1]) - 6)}">${esc(p[2])}</text>`;
    }
    // Several graphs are told apart by line style (solid, dashed), as on the test; no names are drawn.
    // Each SVG on the page needs its own clip-path ID.
    const id = "figclip" + (++clipCount);
    return svgOpen(H, describe(spec)) + g.replace(/CLIP/g, id) + `</svg>`;
  }

  function renderGeo(spec) {
    const sw = spec.w, sh = spec.h;
    let g = "";
    for (const it of spec.items) {
      const k = it[0];
      if (k === "shade") g += `<polygon class="fig-shade" points="${pairs(it[1])}"/>`;
      else if (k === "hole") g += `<circle class="fig-hole" cx="${it[1]}" cy="${it[2]}" r="${it[3]}"/>`;
    }
    for (const it of spec.items) {
      const k = it[0];
      if (k === "poly") g += `<polygon class="fig-shape" points="${pairs(it[1])}"/>`;
      else if (k === "seg") g += `<line class="fig-shape${it[5] ? " fig-arrow2" : ""}" x1="${it[1]}" y1="${it[2]}" x2="${it[3]}" y2="${it[4]}"/>`;
      else if (k === "circle") g += `<circle class="fig-shape" cx="${it[1]}" cy="${it[2]}" r="${it[3]}"/>`;
      else if (k === "dot") g += `<circle class="fig-pt" cx="${it[1]}" cy="${it[2]}" r="2.6"/>`;
      else if (k === "right") {
        const [, x, y, ux, uy, vx, vy] = it, s = 11;
        g += `<polyline class="fig-mark" points="${r1(x + ux * s)},${r1(y + uy * s)} ${r1(x + ux * s + vx * s)},${r1(y + uy * s + vy * s)} ${r1(x + vx * s)},${r1(y + vy * s)}"/>`;
      } else if (k === "arc") {
        const [, cx, cy, rr, a1, a2] = it;
        const p = (a) => [cx + rr * Math.cos(a * Math.PI / 180), cy - rr * Math.sin(a * Math.PI / 180)];
        const [x1, y1] = p(a1), [x2, y2] = p(a2);
        const large = ((a2 - a1 + 360) % 360) > 180 ? 1 : 0;
        g += `<path class="fig-mark" d="M${r1(x1)},${r1(y1)} A${rr},${rr} 0 ${large} 0 ${r1(x2)},${r1(y2)}"/>`;
      } else if (k === "tick") {
        const [, x1, y1, x2, y2, n] = it;
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1) || 1;
        const ux = (x2 - x1) / len, uy = (y2 - y1) / len, nx = -uy, ny = ux;
        for (let j = 0; j < n; j++) {
          const off = (j - (n - 1) / 2) * 4;
          const cx = mx + ux * off, cy = my + uy * off;
          g += `<line class="fig-mark" x1="${r1(cx - nx * 5)}" y1="${r1(cy - ny * 5)}" x2="${r1(cx + nx * 5)}" y2="${r1(cy + ny * 5)}"/>`;
        }
      }
    }
    for (const it of spec.items) {
      if (it[0] === "text") g += `<text class="fig-label fig-halo" x="${it[1]}" y="${it[2]}" text-anchor="${it[4] || "middle"}">${esc(it[3])}</text>`;
    }
    return `<svg class="fig-svg fig-geo" viewBox="0 0 ${sw} ${sh}" role="img" aria-label="${esc(describe(spec))}" font-size="${FONT + 1}">` + g + `</svg>`;
  }
  function pairs(a) { const out = []; for (let i = 0; i + 1 < a.length; i += 2) out.push(a[i] + "," + a[i + 1]); return out.join(" "); }

  // The figure as HTML. Graphs get their data again as a table that only
  // screen readers announce; a table is just the table.
  function render(spec) {
    if (!spec || !spec.type) return "";
    if (spec.type === "table") {
      return `<figure class="qfig qfig-table"><div class="fig-table-wrap" tabindex="0" role="region" aria-label="${esc(spec.title || "Table")}">` +
        tableHtml(dataTable(spec), spec.title, "fig-table") + `</div></figure>`;
    }
    const svg = spec.type === "bar" ? renderBar(spec) : spec.type === "line" ? renderLine(spec) : spec.type === "hist" ? renderHist(spec)
      : spec.type === "scatter" ? renderScatter(spec) : spec.type === "xy" ? renderXy(spec) : spec.type === "geo" ? renderGeo(spec) : "";
    const t = dataTable(spec);
    const title = spec.title ? `<figcaption class="fig-title">${esc(spec.title)}</figcaption>` : "";
    return `<figure class="qfig qfig-${spec.type}">` + title + svg +
      // In a visually hidden box: a table can't be squeezed to 1px itself, so it would widen the page.
      (t && t.rows.length ? `<div class="sr-only">` + tableHtml(t, "Data shown in the " + (spec.type === "xy" ? "graph" : spec.type === "hist" ? "histogram" : spec.type === "scatter" ? "scatterplot" : spec.type + " graph"), "fig-sr-table") + `</div>` : "") +
      (spec.ns ? `<p class="fig-note">Note: Figure not drawn to scale.</p>` : "") + `</figure>`;
  }

  // Structural check used by the build and validate-bank: returns a problem
  // description, or null when the spec is well formed.
  function check(spec) {
    const finite = (a) => Array.isArray(a) && a.every(v => typeof v === "number" && Number.isFinite(v));
    const range = (r) => finite(r) && r.length === 3 && r[0] < r[1] && r[2] > 0 && Math.abs((r[1] - r[0]) / r[2] - Math.round((r[1] - r[0]) / r[2])) < 1e-9;
    if (!spec || typeof spec !== "object") return "not an object";
    switch (spec.type) {
      case "table":
        if (!Array.isArray(spec.cols) || !Array.isArray(spec.rows) || spec.rows.length === 0) return "table without rows";
        if (spec.rows.some(r => !Array.isArray(r) || r.length !== spec.cols.length)) return "table row length";
        return null;
      case "bar": case "line": {
        const cats = spec.type === "bar" ? spec.cats : spec.xs;
        if (!Array.isArray(cats) || !cats.length || !Array.isArray(spec.series) || !spec.series.length || !range(spec.y)) return spec.type + " shape";
        for (const s of spec.series) {
          if (!finite(s.vals) || s.vals.length !== cats.length) return spec.type + " values";
          if (s.vals.some(v => v < spec.y[0] || v > spec.y[1])) return spec.type + " value off the axis";
        }
        return null;
      }
      case "hist":
        if (!Array.isArray(spec.bins) || !finite(spec.counts) || spec.bins.length !== spec.counts.length || !range(spec.y)) return "hist shape";
        if (spec.counts.some(v => v < 0 || v > spec.y[1] || !Number.isInteger(v))) return "hist count";
        return null;
      case "scatter":
        if (!range(spec.x) || !range(spec.y) || !Array.isArray(spec.pts) || spec.pts.length < 3) return "scatter shape";
        if (spec.pts.some(p => !finite(p) || p[0] < spec.x[0] || p[0] > spec.x[1] || p[1] < spec.y[0] || p[1] > spec.y[1])) return "scatter point off the axes";
        if (spec.fit && !finite(spec.fit)) return "scatter fit";
        return null;
      case "xy":
        if (!range(spec.x) || !range(spec.y) || !Array.isArray(spec.curves) || !spec.curves.length) return "xy shape";
        if (spec.curves.some(c => !(c.k === "line" ? finite([c.m, c.b]) : c.k === "quad" ? finite([c.a, c.h, c.v]) && c.a !== 0 : false))) return "xy curve";
        return null;
      case "geo":
        if (!(spec.w > 0 && spec.h > 0) || !Array.isArray(spec.items) || !spec.items.length || typeof spec.alt !== "string" || spec.alt.length < 20) return "geo shape";
        for (const it of spec.items) {
          if (!Array.isArray(it) || typeof it[0] !== "string") return "geo item";
          if (!["poly", "seg", "circle", "dot", "text", "right", "arc", "tick", "shade", "hole"].includes(it[0])) return "geo kind " + it[0];
          const nums = it[0] === "poly" || it[0] === "shade" ? it[1] : it[0] === "text" ? [it[1], it[2]] : it.slice(1);
          if (!finite(nums) || (it[0] === "text" && typeof it[3] !== "string")) return "geo coordinates";
        }
        return null;
      default: return "unknown type " + spec.type;
    }
  }

  const FIGURES = { render, describe, dataTable, check, num };
  root.FIGURES = FIGURES;
  if (typeof module !== "undefined" && module.exports) module.exports = FIGURES;
})(typeof self !== "undefined" ? self : globalThis);
