/*
 * Made-up numbers for the admin dashboard's tests and screenshots
 * (tests/admin-dashboard-test.js): ADMIN_FIXTURE(name, { from, to, includeOwn })
 * returns what the RPC of that tab returns (admin_traffic_stats,
 * admin_learning_stats, admin_account_stats, admin_content_stats,
 * admin_money_stats; 20261119000001_site_stats.sql; admin_acquisition_stats,
 * 20261123000001_acquisition.sql; admin_traffic_days as "days", admin_landing_funnel as "landing",
 * 20261203000001_dashboard_days.sql), for any dates, the same
 * every time (seeded by the day). tests/site-stats-test.js checks that the
 * real functions answer with the same keys. A few values carry markup, as a
 * visitor could send it, to check the page shows it as text.
 */
(function (root) {
  "use strict";
  const DAY = 864e5;
  function days(from, to) {
    const out = [];
    for (let t = Date.parse(from + "T00:00:00Z"); t <= Date.parse(to + "T00:00:00Z"); t += DAY) out.push(new Date(t).toISOString().slice(0, 10));
    return out;
  }
  // A number from the day and a salt, 0 to 1.
  function rnd(day, salt) {
    let h = 2166136261;
    for (const c of day + ":" + salt) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 10000) / 10000;
  }
  const sum = (xs, f) => xs.reduce((s, x) => s + f(x), 0);
  const XSS = "/<img src=x onerror=alert(1)>";

  // The shares of visits by source, campaign and device (top lists and the days' filter).
  const SHARES = {
    source: [["facebook", 0.38], ["(direct)", 0.27], ["instagram", 0.18], ["google.com", 0.11], ["(continued)", 0.02], ["<b>bold</b>", 0.004]],
    campaign: [["in-starter-upsc-2612", 0.33], ["in-launch-mpsc-2612", 0.21], ["test-neet", 0.02]],
    device: [["mobile", 0.71], ["desktop", 0.24], ["tablet", 0.05]],
  };

  // Keys with visits that aren't in the top lists (as past the top 50): the days' filter only.
  const BEYOND = { campaign: [["old-campaign", 0.01]] };

  function traffic(a) {
    const ds = days(a.from, a.to);
    const rows = ds.map((d, i) => {
      const loads = Math.round(420 + 260 * rnd(d, "l") + i * 6);
      const sessions = Math.round(loads * (0.25 + 0.1 * rnd(d, "s")) + (a.includeOwn ? 6 : 0));
      const returning = Math.round(sessions * (0.22 + 0.1 * rnd(d, "r")));
      return { day: d, page_loads: loads, page_views: Math.round(loads * (1.6 + 0.5 * rnd(d, "p"))), sessions, new: sessions - returning, returning,
        engaged_seconds: Math.round(sessions * (95 + 60 * rnd(d, "e"))), signups: Math.round(sessions * (0.03 + 0.02 * rnd(d, "u"))) };
    });
    const S = sum(rows, r => r.sessions), PV = sum(rows, r => r.page_views), LD = sum(rows, r => r.page_loads), E = sum(rows, r => r.engaged_seconds);
    const share = (k, list) => list.map(([key, f, extra]) => Object.assign({ key, sessions: Math.round(S * f), events: Math.round(LD * f), value: Math.round(S * f * 0.04) }, extra || {}));
    const funnel = [["landing", 1, 1, "count"], ["exam_picked", 0.58, 0.8, "count"], ["first_question", 0.37, 0.7, "count"], ["free_limit_reached", 0.09, 0.2, "count"],
      ["signup_started", 0.05, 0.3, "adults"], ["signup_completed", 0.03, 0.15, "adults"], ["set_completed", 0.12, 0.45, "adults"],
      // Landing-page answers (20261208000001_funnel_steps.sql), last so funnel[1] and funnel[5] stay put.
      ["qlink_answered", 0.11, 0.2, "count"]]
      .map(([step, fc, fa, basis]) => { const events = Math.round(LD * fc), sessions = Math.round(S * fa); return { step, basis, events, sessions, n: basis === "count" ? events : sessions }; });
    return {
      range: { from: a.from, to: a.to, days: ds.length }, include_own: !!a.includeOwn, hidden_own: a.includeOwn ? 0 : 6 * ds.length,
      totals: { page_views: PV, page_loads: LD, sessions: S, adult_page_views: Math.round(PV * 0.4), new_sessions: sum(rows, r => r.new), returning_sessions: sum(rows, r => r.returning), engaged_seconds: E,
        engaged_sessions: Math.round(S * 0.71), engaged_avg_seconds: Math.round(E / S * 10) / 10, engaged_median_seconds: 60, median_days: Math.min(ds.length, 90) },
      days: rows,
      top: {
        page: share("page", [["/", 0.42], ["/upsc-pre/", 0.21], ["/neet/", 0.14], ["/jee-main/", 0.11], ["/mpsc-pre/", 0.07], ["/privacy.html", 0.01], [XSS, 0.002]]),
        exam: share("exam", [["upsc-pre", 0.34], ["mpsc-pre", 0.22], ["neet", 0.16], ["jee-main", 0.12], ["sat", 0.06], ["jee-adv", 0.03]]),
        mock: [{ key: "upsc-pre", events: 31, sessions: 29, value: 0 }, { key: "neet", events: 12, sessions: 11, value: 0 }, { key: "sat", events: 4, sessions: 4, value: 0 }],
        source: share("source", SHARES.source),
        medium: share("medium", [["paid", 0.52], ["social", 0.06]]),
        campaign: share("campaign", SHARES.campaign),
        content: share("content", [["a-v1", 0.29], ["a-v2", 0.25], ["b-v1", 0.12]]),
        ref: share("ref", [["google.com", 0.11], ["bing.com", 0.01], ["t.co", 0.005]]),
        device: share("device", SHARES.device),
        lang: share("lang", [["en", 0.83], ["hi", 0.09], ["mr", 0.06], ["(unknown)", 0.02]]).map(x => Object.assign(x, { events: 0 })),
        country: share("country", [["IN", 0.93], ["AE", 0.03], ["US", 0.02], ["(unknown)", 0.02]]),
        engaged: [["0s", 0.29], ["30s", 0.17], ["1m", 0.21], ["3m", 0.18], ["10m", 0.11], ["30m", 0.04]].map(([key, f]) => ({ key, sessions: Math.round(S * f), events: 0, value: Math.round(S * f * 120) })),
      },
      events: { page_view: { events: PV, sessions: S }, exam_picked: { events: funnel[1].events, sessions: funnel[1].sessions }, signup_completed: { events: funnel[5].events, sessions: funnel[5].sessions } },
      funnel,
    };
  }

  // admin_traffic_days (20261203000001_dashboard_days.sql): the same days as
  // traffic(), with practice starts; f_visits and f_signups for one filter.
  function trafficDays(a) {
    const ds = days(a.from, a.to);
    const t = traffic(a);
    const share = a.dim && SHARES[a.dim] ? (SHARES[a.dim].concat(BEYOND[a.dim] || []).find(x => x[0] === a.key) || [null, 0])[1] : null;
    return {
      range: { from: a.from, to: a.to, days: ds.length }, include_own: !!a.includeOwn, filter: a.dim ? { dim: a.dim, key: a.key } : null,
      days: t.days.map(r => ({ day: r.day, visits: r.page_loads, page_views: r.page_views, exams_picked: Math.round(r.page_loads * 0.58),
        practice_starts: Math.round(r.page_loads * (0.33 + 0.08 * rnd(r.day, "fq"))), free_limit: Math.round(r.page_loads * 0.09), signups: r.signups,
        f_visits: share == null ? null : Math.round(r.page_loads * share), f_signups: share == null ? null : Math.round(r.sessions * share * 0.04) })),
    };
  }

  function learning(a) {
    const ds = days(a.from, a.to);
    const rows = ds.map((d, i) => {
      const learners = Math.round(25 + 20 * rnd(d, "l") + i * 0.8);
      return { day: d, learners, questions: Math.round(learners * (28 + 14 * rnd(d, "q"))), sets: Math.round(learners * (1.4 + rnd(d, "z"))), minutes: Math.round(learners * (18 + 10 * rnd(d, "m"))) };
    });
    return {
      range: { from: a.from, to: a.to, days: ds.length }, include_own: !!a.includeOwn,
      totals: { learners: Math.round(sum(rows, r => r.learners) * 0.35), questions: sum(rows, r => r.questions), sets: sum(rows, r => r.sets), sat_full_tests: 4, minutes: sum(rows, r => r.minutes) },
      active: { daily_avg: Math.round(sum(rows, r => r.learners) / rows.length * 10) / 10, last_day: rows[rows.length - 1].learners, weekly: 96, monthly: 241 },
      days: rows,
      by_exam: [{ exam: "upsc-pre", learners: 88, sets: 412, sat_full_tests: 0 }, { exam: "mpsc-pre", learners: 51, sets: 230, sat_full_tests: 0 },
        { exam: "neet", learners: 34, sets: 150, sat_full_tests: 0 }, { exam: "sat", learners: 9, sets: 40, sat_full_tests: 4 }],
    };
  }

  function accounts(a) {
    const ds = days(a.from, a.to);
    const rows = ds.map(d => ({ day: d, email: Math.round(3 + 5 * rnd(d, "em")), google: Math.round(2 + 4 * rnd(d, "go")), other: 0, deleted: rnd(d, "del") > 0.8 ? 1 : 0, unfinished_signups_deleted: rnd(d, "u18") > 0.85 ? 1 : 0 }));
    const email = sum(rows, r => r.email), google = sum(rows, r => r.google);
    return {
      range: { from: a.from, to: a.to, days: ds.length }, include_own: !!a.includeOwn,
      totals: { signups: email + google, email, google, other: 0, deleted: sum(rows, r => r.deleted), unfinished_signups_deleted: sum(rows, r => r.unfinished_signups_deleted),
        still_unfinished: 2, started_not_finished: sum(rows, r => r.unfinished_signups_deleted) + 2 },
      days: rows,
      now: { accounts: 612, students: 612, parents: 0, children: 0, held: 3, unfinished: 2, active_30d: 241, staff: 1, team: 2 },
    };
  }

  function content(a) {
    const ds = days(a.from, a.to);
    return {
      reports: { open: 9, triaged: 2, fixed: 14 }, items: { open: 6, triaged: 1, fixed: 11 },
      reasons: { "wrong-answer": 4, unclear: 3, typo: 2, explanation: 1, other: 1 },
      days: ds.map(d => ({ day: d, reports: rnd(d, "rep") > 0.7 ? 1 : 0 })),
      top_open: [{ item: "gs:pol-0042", open: 3, reports: 3 }, { item: "csat:rc-0107", open: 2, reports: 2 }, { item: "bio:cell-0011", open: 1, reports: 2 }],
      build_queue: { by_status: { queued: 3, building: 1, review: 1 }, requests: 57,
        top: [{ name: "CAT", status: "queued", requests: 21, since: a.from }, { name: "GATE <script>", status: "building", requests: 18, since: a.from }, { name: "SSC CGL", status: "review", requests: 9, since: a.from }] },
    };
  }

  function money(a) {
    const ds = days(a.from, a.to);
    return {
      range: { from: a.from, to: a.to, days: ds.length },
      costs: { total: 0, by_category: {}, by_month: [], entries: [], entries_all_time: 0 },
      revenue: { verified_inr: 0, payments: 0, refunded: 0, by_month: [], recorded_all_time: 0 },
      signups: accounts(a).totals.signups, learners: learning(a).totals.learners, cost_per_signup: null, cost_per_learner: null,
    };
  }

  // admin_acquisition_stats (20261123000001_acquisition.sql, M0). One ad name carries markup.
  // As admin_acquisition_stats (20261206000001_real_signups.sql): the same
  // sign-ups as accounts() for the dates, the ones deleted since in an
  // "Unknown source" row (unknown: true); confirmed equals signups.
  function acquisition(a) {
    const ds = days(a.from, a.to);
    const k = Math.max(1, Math.round(ds.length / 7));
    const rows = [
      { source: "facebook", campaign: "in-starter-upsc-2612", content: "a-v1", unknown: false, signups: 12 * k, activated: 7 * k },
      { source: "instagram", campaign: "in-starter-upsc-2612", content: "a-v1", unknown: false, signups: 9 * k, activated: 3 * k },
      { source: "facebook", campaign: "in-starter-upsc-2612", content: XSS, unknown: false, signups: 1, activated: 0 },
      { source: null, campaign: null, content: null, unknown: false, signups: 20 * k, activated: null },
    ];
    const gone = accounts(a).totals.signups - sum(rows, r => r.signups);
    if (gone > 0) rows.push({ source: null, campaign: null, content: null, unknown: true, signups: gone, activated: null });
    for (const r of rows) r.confirmed = r.signups;
    const tagged = rows.filter(r => r.source || r.campaign || r.content);
    return {
      range: { from: a.from, to: a.to, days: ds.length }, include_own: !!a.includeOwn, rows,
      totals: { signups: sum(rows, r => r.signups), confirmed: sum(rows, r => r.signups), unknown_signups: sum(rows.filter(r => r.unknown), r => r.signups),
        tagged_signups: sum(tagged, r => r.signups), tagged_confirmed: sum(tagged, r => r.signups), tagged_activated: sum(tagged, r => r.activated) },
    };
  }

  // admin_landing_funnel (20261210000001_landing_funnel.sql): page loads and each step's count,
  // made up but in funnel shape (each step no more than the one before); a device takes its share.
  function landing(a) {
    const t = traffic(a);
    const share = a.device ? (SHARES.device.find(x => x[0] === a.device) || [null, 0])[1] : 1;
    const loads = Math.round(t.totals.page_loads * share);
    const shown = Math.round(loads * 0.62);
    const steps = { "lp_shown:0": shown };
    let at = shown;
    for (let q = 1; q <= 5; q++) {
      if (q > 1) { at = Math.round(at * 0.9); steps["lp_q_shown:" + q] = at; }
      at = Math.round(at * (q === 1 ? 0.35 : 0.85)); steps["lp_answered:" + q] = at;
      steps["lp_next:" + q] = Math.round(at * 0.96);
    }
    steps["lp_score_shown:0"] = steps["lp_next:5"];
    steps["lp_try_again:0"] = Math.round(steps["lp_score_shown:0"] * 0.2);
    Object.assign(steps, { "lp_signup_click:10": Math.round(shown * 0.02), "lp_signup_click:1": Math.round(shown * 0.03), "lp_signup_click:3": 2, "lp_signup_click:20": Math.round(steps["lp_score_shown:0"] * 0.3) });
    const taps = Object.keys(steps).filter(k => /^lp_signup_click:/.test(k)).reduce((x, k) => x + steps[k], 0);
    steps["signup_opened:0"] = taps + 3;
    steps["signup_submitted:0"] = Math.round(taps * 0.6);
    steps["signup_created:1"] = Math.round(taps * 0.4);
    steps["signup_error:1"] = 2;
    return { range: { from: a.from, to: a.to, days: days(a.from, a.to).length }, include_own: !!a.includeOwn, device: a.device || null, loads, steps };
  }

  const BY = { traffic, days: trafficDays, learning, accounts, content, money, acquisition, landing };
  function ADMIN_FIXTURE(name, args) { return BY[name] ? BY[name](args || {}) : null; }
  root.ADMIN_FIXTURE = ADMIN_FIXTURE;
  if (typeof module !== "undefined" && module.exports) module.exports = ADMIN_FIXTURE;
})(typeof self !== "undefined" ? self : globalThis);
