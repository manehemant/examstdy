/*
 * The admin content-status page (admin.html, platform P8). Read-only for the
 * content: it reads what this build ships (packs/registry.js and each pack's
 * pack.js, which embeds its content manifest) and shows, per bank, pack and
 * chapter, the approved items, the coverage "n of K chapters", the packs held
 * back (no approved content in this build: contentHold, or none yet) and the
 * content's date (the manifest's asOf, tools/build-content.js).
 *
 * Reported problems ("Report a problem", core/report.js):
 *   accounts (Supabase)  only for the admin role: is_content_admin() (an RPC
 *                        that reads public.staff for the signed-in account),
 *                        then admin_content_reports() (reports grouped by
 *                        item, with counts and status; RLS also limits the
 *                        rows to the admin role) and admin_set_report_status()
 *                        to triage an item (open, triaged, fixed). Anyone else
 *                        sees "not available" and nothing of the content.
 *   demo / no server     visible only with a local flag in this browser
 *                        (localStorage "examstdy.admin" = "1", set by hand in
 *                        the console); shows the content status and this
 *                        browser's own report queue (xp.pf.reports). On a
 *                        local page with the mock backend, an admin of the
 *                        mock (mockGrantAdmin) also sees and triages the mock
 *                        server's reports.
 * The page isn't linked from anywhere, isn't cached by the service worker,
 * and is served with noindex (render.yaml) and its own CSP.
 */
(function () {
  "use strict";

  const LOCAL_FLAG = "examstdy.admin";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const P = self.EXAM_PACKS, L = self.LOADER, B = self.SATPREP_BACKEND;
  const LEVELS = ["easy", "medium", "medium-hard", "hard"];
  const STATUSES = ["open", "triaged", "fixed"];
  const REASON_NAMES = Object.fromEntries(((self.REPORT && self.REPORT.REASONS) || []).map(r => [r.id, r.label]));

  // The app's theme (sat-prep-settings), as privacy.html sets it.
  (function theme() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem("sat-prep-settings") || "{}") || {}; } catch (_) {}
    const dark = s.theme === "dark" || (s.theme !== "light" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    document.documentElement.setAttribute("data-font-size", "m");
  })();

  function gate(text) {
    $("admGate").textContent = text;
    $("admGate").hidden = false;
  }
  const localFlag = () => { try { return localStorage.getItem(LOCAL_FLAG) === "1"; } catch (_) { return false; } };

  // ── Access ──
  // { mode: "server" | "device", backend, serverReports } or null (not allowed).
  async function access() {
    const pick = B.choose();
    if (pick.kind === "supabase") {
      const be = B.create();
      await be.init();
      if (!(await be.sessionUserId())) return { denied: "Sign in to the app first, with the admin account, then open this page again." };
      let ok = false;
      try { ok = await be.isAdmin(); } catch (_) { ok = false; }
      return ok ? { mode: "server", backend: be, serverReports: true } : { denied: "This page isn't available." };
    }
    if (!localFlag()) return { denied: "This page isn't available." };
    const out = { mode: "device", backend: null, serverReports: false };
    // A local page with the mock backend (development, tests): its admin also sees the mock's reports.
    if (pick.kind === "mock" && !pick.demo) {
      try {
        const be = B.create();
        await be.init();
        if (await be.isAdmin()) { out.backend = be; out.serverReports = true; }
      } catch (_) {}
    }
    return out;
  }

  // ── What this build ships ──
  function loadPacks() {
    const cat = Array.isArray(self.EXAM_CATALOG) ? self.EXAM_CATALOG : [];
    return Promise.all(cat.map(c => new Promise((resolve) => {
      if (P.get(c.id)) return resolve();
      const s = document.createElement("script");
      s.src = c.script;
      s.onload = () => resolve();
      s.onerror = () => resolve();
      document.head.appendChild(s);
    }))).then(() => cat);
  }
  const manifestOf = (id) => { try { return L.forPack(id).manifest; } catch (_) { return null; } };

  // Per pack: { id, name, status, practice, manifest, chapters: [{ id, name, bank, n, levels }], withItems, total }
  function packStatus(c) {
    const m = manifestOf(c.id);
    const syl = P.get(c.id) ? P.syllabus(c.id) : [];
    const names = {}, order = [];
    for (const sec of syl) for (const sub of sec.subjects) for (const ch of sub.chapters) { names[ch.id] = ch.name; order.push(ch.id); }
    const chapters = [];
    if (m && m.counts) {
      // Platform packs: per chapter (a chunk), the pack's items by level (manifest counts are per topic).
      for (const ch of m.chunks) {
        const levels = {};
        let n = 0;
        for (const t of ch.topics) for (const [lv, q] of Object.entries(m.counts[t] || {})) for (const k of Object.values(q)) { levels[lv] = (levels[lv] || 0) + k; n += k; }
        if (n) chapters.push({ id: ch.id, name: names[ch.id] || ch.id, bank: ch.bank, n, levels });
      }
    } else if (m) {
      // SAT: one chunk per subject, every question in it.
      for (const ch of m.chunks) chapters.push({ id: ch.id, name: ch.id, bank: ch.idPrefix ? "sat-" + ch.idPrefix : ch.id, n: ch.count || 0, levels: null });
    }
    const withItems = m && m.counts ? chapters.length : order.length;
    return { id: c.id, name: c.name, status: c.status, practice: c.practice, coverage: c.coverage || null, manifest: m, chapters, withItems, total: order.length,
      items: m ? (m.total || chapters.reduce((a, x) => a + x.n, 0)) : 0 };
  }

  function renderContent(cat) {
    const packs = cat.map(packStatus);
    // This build.
    const dates = packs.filter(p => p.manifest && p.manifest.asOf).map(p => p.manifest.asOf).sort();
    const sat = packs.find(p => p.id === "sat");
    $("admBuild").innerHTML =
      `<div class="adm-meta" id="admBuildMeta"><span>Content as of <b id="admAsOf">${esc(dates.length ? dates[dates.length - 1] : "not recorded")}</b></span>` +
      (sat && sat.manifest ? `<span>SAT data: <b>${esc(sat.manifest.dir || "")}</b> release ${esc(sat.manifest.release)}</span>` : "") +
      `<span>Packs: <b>${packs.length}</b>, with approved content: <b>${packs.filter(p => p.manifest).length}</b></span></div>` +
      `<p>The content date is the latest review step of any shipped item (tools/build-content.js writes it into each pack's manifest).</p>`;
    // Banks: distinct chunks across manifests (a chunk shared by packs counts once).
    const banks = new Map();
    for (const p of packs) {
      if (!p.manifest || !p.manifest.counts) continue;
      for (const ch of p.manifest.chunks) {
        const b = banks.get(ch.bank) || { id: ch.bank, chunks: new Map(), packs: new Set() };
        b.chunks.set(ch.id, ch.count || 0);
        b.packs.add(p.id);
        banks.set(ch.bank, b);
      }
    }
    const bankRows = [...banks.values()].sort((a, b) => (a.id < b.id ? -1 : 1)).map(b =>
      `<tr data-bank="${esc(b.id)}"><th scope="row">${esc(b.id)}</th><td class="num">${b.chunks.size}</td><td class="num">${[...b.chunks.values()].reduce((a, n) => a + n, 0)}</td><td>${esc([...b.packs].sort().join(", "))}</td></tr>`).join("");
    $("admBanks").innerHTML = bankRows
      ? `<div class="eh-table-wrap"><table class="eh-table" id="admBankTable"><thead><tr><th scope="col">Bank</th><th scope="col" class="num">Chapters</th><th scope="col" class="num">Approved items</th><th scope="col">Packs</th></tr></thead><tbody>${bankRows}</tbody></table></div>`
      : `<p>No platform bank ships approved items in this build.</p>`;
    // Packs.
    const held = packs.filter(p => !p.manifest);
    $("admPacks").innerHTML =
      (held.length ? `<p id="admHeld"><b>Held back or not shipped yet</b> (no approved content in this build): ${held.map(p => esc(p.name) + " (" + esc(p.id) + ")").join(", ")}.</p>` : `<p id="admHeld">No pack is held back.</p>`) +
      packs.filter(p => p.manifest).map(p => {
        const cov = p.manifest.counts ? `${p.withItems} of ${p.total} chapters` : "every topic";
        const rows = p.chapters.map(ch => `<tr data-chapter="${esc(ch.id)}"><th scope="row">${esc(ch.name)}</th><td>${esc(ch.bank)}</td><td class="num">${ch.n}</td>` +
          (p.manifest.counts ? LEVELS.map(lv => `<td class="num">${ch.levels[lv] || ""}</td>`).join("") : "") + `</tr>`).join("");
        return `<section class="adm-pack" data-pack="${esc(p.id)}"><h3>${esc(p.name)} <span class="adm-tag">${esc(p.status)}</span></h3>` +
          `<div class="adm-meta"><span>Approved items: <b class="adm-items">${p.items}</b></span><span>Coverage: <b class="adm-coverage">${esc(cov)}</b></span>` +
          (p.coverage ? `<span>Picker says: ${p.coverage.chapters} of ${p.coverage.of}</span>` : "") +
          `<span>Content as of ${esc(p.manifest.asOf || "not recorded")}</span><span>Manifest ${esc(p.manifest.version || "")}</span></div>` +
          `<div class="eh-table-wrap"><table class="eh-table"><thead><tr><th scope="col">Chapter</th><th scope="col">Bank</th><th scope="col" class="num">Items</th>` +
          (p.manifest.counts ? LEVELS.map(lv => `<th scope="col" class="num">${esc(lv)}</th>`).join("") : "") + `</tr></thead><tbody>${rows}</tbody></table></div></section>`;
      }).join("");
  }

  // ── Reports ──
  function queueHtml() {
    const list = self.REPORT ? self.REPORT.queue() : [];
    if (!list.length) return `<p id="admQueueEmpty">No reports in this browser.</p>`;
    const rows = list.slice().reverse().map(r => `<tr><td>${esc(String(r.at || "").slice(0, 16).replace("T", " "))}</td><th scope="row">${esc(r.item)}</th><td class="num">${esc(r.rev)}</td><td>${esc(r.pack)}</td>` +
      `<td>${esc(REASON_NAMES[r.reason] || r.reason)}</td><td>${esc(r.comment || "")}</td><td>${esc(r.app || "")}</td></tr>`).join("");
    return `<div class="eh-table-wrap"><table class="eh-table" id="admQueue"><caption>This browser's reports (${list.length})</caption><thead><tr><th scope="col">When</th><th scope="col">Item</th><th scope="col" class="num">Rev</th><th scope="col">Pack</th><th scope="col">Reason</th><th scope="col">Comment</th><th scope="col">App</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  function serverHtml(groups) {
    if (!groups.length) return `<p id="admServerEmpty">No reports on the server.</p>`;
    const rows = groups.map(g => {
      const reasons = Object.entries(g.reasons || {}).map(([k, n]) => esc(REASON_NAMES[k] || k) + " × " + n).join(", ");
      const comments = (g.comments || []).slice(0, 5).map(c => `<li>${esc(c.comment)} <span class="adm-meta">(${esc(REASON_NAMES[c.reason] || c.reason)}, rev ${esc(c.rev)}, ${esc(String(c.created_at).slice(0, 10))})</span></li>`).join("");
      return `<tr data-item="${esc(g.item_id)}"><th scope="row">${esc(g.item_id)}<div class="adm-meta">rev ${esc((g.revs || []).join(", "))} · ${esc((g.packs || []).join(", "))}</div></th>` +
        `<td class="num adm-count">${g.count}</td><td class="num">${g.open}</td><td><span class="adm-tag is-${esc(g.status)}">${esc(g.status)}</span></td>` +
        `<td>${reasons}${comments ? `<ul class="adm-comments">${comments}</ul>` : ""}</td><td>${esc(String(g.last_at).slice(0, 10))}</td>` +
        `<td class="adm-status"><label class="sr-only" for="adm-st-${esc(g.item_id)}">Status of ${esc(g.item_id)}</label><select id="adm-st-${esc(g.item_id)}" data-adm-status="${esc(g.item_id)}">` +
        STATUSES.map(s => `<option value="${s}"${s === g.status ? " selected" : ""}>${s}</option>`).join("") + `</select></td></tr>`;
    }).join("");
    return `<div class="eh-table-wrap"><table class="eh-table" id="admServer"><caption>Reports by item (${groups.length})</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Reports</th><th scope="col" class="num">Open</th><th scope="col">Status</th><th scope="col">Reasons and comments</th><th scope="col">Last</th><th scope="col">Triage</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  async function renderReports(a) {
    const parts = [];
    if (a.mode === "device") {
      $("admReportsNote").textContent = "In the demo (or with no account), reports stay in the browser that sent them: this list is this browser's only.";
      parts.push(queueHtml());
    } else {
      $("admReportsNote").textContent = "Reports sent by signed-in students, grouped by question. Who sent them isn't shown. Set an item to triaged while you look at it and fixed once the change ships.";
    }
    if (a.serverReports) {
      try { parts.push(serverHtml(await a.backend.listReports())); }
      catch (e) { parts.push(`<p class="field-error">The reports couldn't load (${esc(e && e.code || "error")}).</p>`); }
    }
    $("admReports").innerHTML = parts.join("");
  }

  document.addEventListener("change", async (e) => {
    const sel = e.target && e.target.closest && e.target.closest("[data-adm-status]");
    if (!sel || !current || !current.serverReports) return;
    const st = $("admReportsStatus");
    sel.disabled = true;
    try {
      const res = await current.backend.setReportStatus(sel.dataset.admStatus, sel.value);
      st.textContent = sel.dataset.admStatus + ": " + sel.value + " (" + res.updated + " report" + (res.updated === 1 ? "" : "s") + " changed).";
    } catch (err) {
      st.textContent = "That didn't save (" + (err && err.code || "error") + ").";
    }
    st.hidden = false;
    await renderReports(current);
  });

  let current = null;
  (async function main() {
    let a;
    try { a = await access(); } catch (e) { a = { denied: "This page couldn't check your access. Reload to try again." }; }
    if (a.denied) { gate(a.denied); return; }
    current = a;
    const cat = await loadPacks();
    renderContent(cat);
    await renderReports(a);
    $("admGate").textContent = a.mode === "server" ? "Signed in with the admin role." : "Local view: content from this build, reports from this browser.";
    $("admBody").hidden = false;
    document.body.dataset.ready = "1";
  })();
})();
