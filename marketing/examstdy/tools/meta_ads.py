"""Meta (Facebook + Instagram) ads for ExamStdy through the Marketing API.

Safety model:
  - `draft` creates campaign + ad set + ad, always PAUSED. Nothing spends. The
    ad copy must pass the content guard (meta.content_problems: no exam
    trademarks, no "boost"). No age line or non-affiliation line is required
    (owner, 2026-11-21: no disclaimers); an "18+" or "adults only" line is refused.
  - `add-ad` adds one more ad (a new creative) to an existing ad set, always
    PAUSED, with the same checks. It changes no budget.
  - `activate` and `set-budget` change spending; Claude Code asks the owner
    before each (.claude/settings.json), and they refuse without
    --owner-approved. They refuse anything above the caps (ads_guard:
    ADS_MAX_DAILY_INR, default ₹300; ADS_MAX_MONTHLY_INR, default ₹4,200).
    Lowering a budget is always allowed.
  - `pause` only stops spending and is always allowed.
  - There is no boost command: organic posts are never promoted.

  (from the repo root; PY=marketing/examstdy/.venv/bin/python)
  $PY marketing/examstdy/tools/meta_ads.py check
  $PY marketing/examstdy/tools/meta_ads.py list
  $PY marketing/examstdy/tools/meta_ads.py insights [--level campaign|adset|ad] [--days 7] [--breakdown age,gender]
  $PY marketing/examstdy/tools/meta_ads.py draft marketing/examstdy/ads/<name>.json
  $PY marketing/examstdy/tools/meta_ads.py add-ad marketing/examstdy/ads/<name>.json --adset <adset_id>
  $PY marketing/examstdy/tools/meta_ads.py activate <campaign_id> --owner-approved
  $PY marketing/examstdy/tools/meta_ads.py set-budget <adset_id> <inr_per_day> --owner-approved
  $PY marketing/examstdy/tools/meta_ads.py pause <campaign|adset|ad id>

Needs (environment variables, else marketing/examstdy/.env): META_AD_ACCOUNT_ID
(act_2623899538021847), META_ADS_TOKEN (system user token with ads_management,
ads_read), META_PAGE_ID, META_IG_USER_ID. META_PIXEL_ID is optional and
unset: without it campaigns use the Traffic objective (link clicks), which is
what the launch plan uses (no Pixel on examstdy.com).

Spec (ads/<name>.json): name (campaign = utm_campaign, e.g. in-starter-upsc-2612),
ad_name (= utm_content, e.g. a-v1), daily_budget_inr, headline, primary_text,
description, image (path from the repo root), link (landing page with UTMs),
age_min (>= 19), age_max, geo, placements, start_time, end_time, cta,
campaign_spend_cap_inr (optional lifetime cap on the campaign).
"""
import argparse
import datetime as dt
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]  # the repo root
sys.path.insert(0, str(Path(__file__).parent))
import ads_guard  # noqa: E402
import meta  # noqa: E402  (shared .env loading, Graph calls, content guard)

LANDING = "https://examstdy.com/upsc-pre/"
EVENTS = {"lead": "LEAD", "signup": "COMPLETE_REGISTRATION"}  # only with a Pixel
CTAS = {"LEARN_MORE", "SIGN_UP", "SUBSCRIBE"}
AD_LIMITS = {"headline": 60, "primary_text": 500, "description": 60}
MIN_AGE = 19  # launch plan G11: 18 not approved for ads
# Owner 2026-11-21: no disclaimers in ads (no age line, no non-affiliation line) and
# never "18+" / "adults only" wording: ExamStdy is not adult-only. Refused, not required.
AGE_LINE = re.compile(r"18 and over|18\+|adults? only", re.I)
# Optional manual placements in a spec ("placements"); without it Meta picks
PLACEMENT_KEYS = {
    "publisher_platforms": {"facebook", "instagram"},
    "facebook_positions": {"feed", "story", "facebook_reels", "profile_feed", "video_feeds", "marketplace", "search"},
    "instagram_positions": {"stream", "story", "reels", "explore", "explore_home", "profile_feed"},
}

# The campaign name and ad name reach the sign-up records as utm_campaign and
# utm_content, which the server whitelists as ^[a-z0-9-]{1,40}$ (launch plan
# section 2). Keep them inside that pattern, at least 3 characters.
NAME_OK = re.compile(r"^[a-z0-9-]{3,40}$")

# Smallest daily budget per ad set: Meta itself refuses less than ₹94.67/day
# for this account (Graph API code 100, seen 2026-11-29 when ₹75 was tried).
MIN_DAILY_INR = 95


def name_problem(name) -> str | None:
    """Why a campaign or ad name would be dropped from the sign-up records, or None."""
    if not isinstance(name, str) or not NAME_OK.match(name):
        return "use 3-40 characters: lower-case latin letters, digits and '-' only"
    return None


def token():
    meta.need("META_ADS_TOKEN", "META_AD_ACCOUNT_ID")
    return os.environ["META_ADS_TOKEN"]


def act():
    a = os.environ["META_AD_ACCOUNT_ID"]
    return a if a.startswith("act_") else "act_" + a


def api(method, path, **params):
    for k, v in list(params.items()):
        if isinstance(v, (dict, list)):
            params[k] = json.dumps(v)
    return meta.graph(method, path, access_token=token(), **params)


def caps() -> ads_guard.Caps:
    return ads_guard.effective_caps()


def _date(ts) -> dt.date | None:
    """The IST date of a Graph timestamp (2026-12-07T00:00:00+0530), or None."""
    if not ts:
        return None
    try:
        return dt.datetime.strptime(ts, "%Y-%m-%dT%H:%M:%S%z").astimezone(ads_guard.IST).date()
    except ValueError:
        return None


def _budget(obj) -> ads_guard.Budget:
    return ads_guard.Budget(int(obj.get("daily_budget") or 0) // 100, _date(obj.get("start_time")),
                            _date(obj.get("end_time")))


def live_budgets() -> list:
    """Daily budgets of ad sets that are running or about to, and of
    campaign-level budgets of running campaigns."""
    return _live_adsets()[1]


def spend_inr(since: dt.date, until: dt.date) -> float:
    """Account spend (INR) between two dates, inclusive (account time, IST)."""
    rows = api("GET", f"{act()}/insights", level="account", fields="spend",
               time_range={"since": since.isoformat(), "until": until.isoformat()}).get("data", [])
    return sum(float(r.get("spend") or 0) for r in rows)


def today_ist() -> dt.date:
    return dt.datetime.now(ads_guard.IST).date()


def mtd_spend_inr() -> float:
    today = today_ist()
    return spend_inr(today.replace(day=1), today)


def guard_spend(budgets_after: list) -> None:
    """Refuse (exit) if budgets_after would break the owner's caps."""
    c = caps()
    mtd = None
    if c.monthly is not None:
        try:
            mtd = mtd_spend_inr()
        except meta.GraphError:
            mtd = None
    ok, why = ads_guard.check_spend(budgets_after, mtd, today_ist(), c)
    if not ok:
        sys.exit(f"Refused: {why}")


def cmd_check(_):
    a = api("GET", act(), fields="name,account_status,currency,timezone_name,amount_spent,spend_cap,funding_source_details")
    status = {1: "active", 2: "disabled", 3: "unsettled", 7: "pending review", 9: "in grace period", 101: "closed"}
    print(f"Ad account {a['name']} ({act()}): {status.get(a['account_status'], a['account_status'])} · "
          f"{a['currency']} · {a['timezone_name']} · spent so far {int(a.get('amount_spent', 0)) / 100:.2f}")
    if a.get("currency") != "INR":
        print("Warning: currency is not INR; budgets in this tool are in rupees")
    if a.get("timezone_name") != "Asia/Kolkata":
        print("Warning: time zone is not Asia/Kolkata; month-to-date spend is read in account time")
    print("Payment method:", "set" if a.get("funding_source_details") else "MISSING (add one in Billing)")
    if os.environ.get("META_PIXEL_ID"):
        px = api("GET", os.environ["META_PIXEL_ID"], fields="name,last_fired_time")
        print(f"Pixel {px.get('name')} · last event {px.get('last_fired_time', 'never')}")
    else:
        print("Pixel: none (campaigns use the Traffic objective, link clicks)")
    c = caps()
    print(f"Caps: daily ₹{c.daily or 'INVALID'} · monthly ₹{c.monthly or 'INVALID'} · "
          f"currently running: ₹{sum(b.daily_inr for b in live_budgets())}/day")
    for n in c.notes:
        print("  " + n)


def cmd_list(_):
    fields = "id,name,effective_status,daily_budget,objective"
    for c in api("GET", f"{act()}/campaigns", fields=fields, limit=50).get("data", []):
        print(f"CAMPAIGN {c['id']} {c['effective_status']:<14} {c['name']}")
        for s in api("GET", f"{c['id']}/adsets", fields=fields, limit=50).get("data", []):
            b = int(s.get("daily_budget") or 0) // 100
            print(f"  ADSET  {s['id']} {s['effective_status']:<14} ₹{b}/day  {s['name']}")
            for ad in api("GET", f"{s['id']}/ads", fields="id,name,effective_status", limit=50).get("data", []):
                print(f"    AD   {ad['id']} {ad['effective_status']:<14} {ad['name']}")


def cmd_insights(a):
    until = today_ist()
    since = until - dt.timedelta(days=a.days - 1)
    fields = {"campaign": "campaign_name", "adset": "campaign_name,adset_name", "ad": "adset_name,ad_name"}[a.level]
    fields += ",spend,impressions,reach,frequency,clicks,ctr,cpc,cpm,actions"
    params = dict(level=a.level, fields=fields, time_range={"since": since.isoformat(), "until": until.isoformat()},
                  limit=200)
    if a.breakdown:
        params["breakdowns"] = a.breakdown
    rows = api("GET", f"{act()}/insights", **params).get("data", [])
    if a.json:
        print(json.dumps(rows, indent=1))
        return
    if not rows:
        print(f"No delivery between {since} and {until}.")
        return
    for r in rows:
        name = " / ".join(r.get(k, "") for k in fields.split(",")[:2] if k.endswith("_name") and r.get(k))
        dims = " ".join(f"{b}={r.get(b)}" for b in (a.breakdown or "").split(",") if b)
        link = sum(int(float(x["value"])) for x in r.get("actions", []) if x["action_type"] == "link_click")
        print(f"{name} {dims}\n  spend ₹{float(r.get('spend', 0)):.0f} · reach {r.get('reach', 0)} · impressions "
              f"{r.get('impressions', 0)} · CTR {float(r.get('ctr', 0)):.2f}% · CPC ₹{float(r.get('cpc', 0) or 0):.1f} "
              f"· CPM ₹{float(r.get('cpm', 0)):.0f} · link clicks {link}")


def placements_problem(pl) -> str | None:
    """Why a spec's "placements" can't be used, or None (also when absent)."""
    if pl is None:
        return None
    if not isinstance(pl, dict) or not pl.get("publisher_platforms"):
        return "give at least publisher_platforms, e.g. {\"publisher_platforms\": [\"facebook\"]}"
    for k, v in pl.items():
        if k not in PLACEMENT_KEYS:
            return f"unknown key {k!r} (use {sorted(PLACEMENT_KEYS)})"
        if not isinstance(v, list) or not v or not set(v) <= PLACEMENT_KEYS[k]:
            return f"{k} must be a non-empty list from {sorted(PLACEMENT_KEYS[k])}"
    for k, platform in (("facebook_positions", "facebook"), ("instagram_positions", "instagram")):
        if k in pl and platform not in pl["publisher_platforms"]:
            return f"{k} given but {platform} is not in publisher_platforms"
    return None


def ad_copy_problems(spec: dict) -> list:
    """Length limits, the content guard (trademarks, boost) and no adult-only wording."""
    out = []
    for key, limit in AD_LIMITS.items():
        val = spec.get(key) or ""
        if len(val) > limit:
            out.append(f"{key} is {len(val)} characters (max {limit})")
        out += meta.content_problems(val, key)
    for key in ("name", "ad_name", "link"):
        out += meta.content_problems(str(spec.get(key) or ""), key)
    for key in ("headline", "primary_text", "description"):
        hits = sorted({m.group(0) for m in AGE_LINE.finditer(spec.get(key) or "")})
        if hits:
            out.append(f"{key} has adult-only wording ({', '.join(map(repr, hits))}): ExamStdy is not adult-only")
    return out


def validate_spec(spec, budget_needed: bool = True):
    """Checks a spec; returns (daily budget in INR or None, image path).
    `budget_needed` is False for add-ad, which uses the ad set's budget."""
    need = ["name", "ad_name", "headline", "primary_text", "image", "link"]
    if budget_needed:
        need.append("daily_budget_inr")
    missing = [k for k in need if not spec.get(k)]
    if missing:
        sys.exit(f"Spec is missing: {', '.join(missing)}")
    for key in ("name", "ad_name"):
        problem = name_problem(spec[key])
        if problem:
            sys.exit(f"Spec {key} {spec[key]!r} would be dropped from the sign-up records "
                     f"(it becomes utm_campaign/utm_content): {problem}")
    if not str(spec["link"]).startswith("https://examstdy.com/"):
        sys.exit("link must be an https://examstdy.com/ landing page")
    if spec.get("optimize_for") and not os.environ.get("META_PIXEL_ID"):
        sys.exit("optimize_for needs a Pixel (META_PIXEL_ID); without one, leave it out (Traffic, link clicks)")
    if spec.get("optimize_for") and spec["optimize_for"] not in EVENTS:
        sys.exit(f"optimize_for must be one of {sorted(EVENTS)}")
    if spec.get("cta", "LEARN_MORE") not in CTAS:
        sys.exit(f"cta must be one of {sorted(CTAS)}")
    if int(spec.get("age_min", MIN_AGE)) < MIN_AGE:
        sys.exit(f"age_min must be at least {MIN_AGE} (18 is not approved for ads)")
    problem = placements_problem(spec.get("placements"))
    if problem:
        sys.exit(f"placements: {problem}")
    budget = None
    if budget_needed:
        budget = int(spec["daily_budget_inr"])
        if budget < MIN_DAILY_INR:
            sys.exit(f"Daily budget below ₹{MIN_DAILY_INR} rarely delivers; use at least ₹{MIN_DAILY_INR}")
        daily = caps().daily
        if daily is None or budget > daily:
            sys.exit(f"Budget ₹{budget}/day is above the owner's cap ₹{daily}/day")
    problems = ad_copy_problems(spec)
    if problems:
        sys.exit("Ad copy refused: " + "; ".join(problems))
    img = ROOT / spec["image"]
    if not img.exists():
        sys.exit(f"Image not found: {img}")
    return budget, img


def make_creative(spec, img: Path) -> str:
    """Uploads the image and creates the link-ad creative (Page + Instagram);
    returns its id. The spec's link carries its own UTMs; url_tags adds
    utm_source ({{site_source_name}}: fb or ig) only if the link has none."""
    link = spec["link"]
    url_tags = "" if "utm_source=" in link else "utm_source={{site_source_name}}"
    img_hash = next(iter(meta.graph("POST", f"{act()}/adimages", access_token=token(),
                                    files={"filename": meta._file(img)["source"]})["images"].values()))["hash"]
    params = dict(name=f"{spec['name']}-{spec['ad_name']}-creative",
                  object_story_spec={"page_id": os.environ["META_PAGE_ID"],
                                     "instagram_user_id": os.environ["META_IG_USER_ID"],
                                     "link_data": {"image_hash": img_hash, "link": link,
                                                   "message": spec["primary_text"], "name": spec["headline"],
                                                   "description": spec.get("description", ""),
                                                   "call_to_action": {"type": spec.get("cta", "LEARN_MORE"),
                                                                      "value": {"link": link}}}})
    if url_tags:
        params["url_tags"] = url_tags
    return api("POST", f"{act()}/adcreatives", **params)["id"]


def cmd_draft(a):
    spec = json.loads(Path(a.spec).read_text(encoding="utf-8"))
    budget, img = validate_spec(spec)
    meta.need("META_PAGE_ID", "META_IG_USER_ID")
    pixel = os.environ.get("META_PIXEL_ID")
    camp_params = dict(name=spec["name"], objective="OUTCOME_LEADS" if pixel and spec.get("optimize_for")
                       else "OUTCOME_TRAFFIC", status="PAUSED", special_ad_categories=[], buying_type="AUCTION",
                       # Required by Meta when the budget is on the ad set: False keeps each
                       # ad set to its own budget, so comparisons stay clean
                       is_adset_budget_sharing_enabled=False)
    if spec.get("campaign_spend_cap_inr"):
        camp_params["spend_cap"] = int(spec["campaign_spend_cap_inr"]) * 100
    camp = api("POST", f"{act()}/campaigns", **camp_params)["id"]
    # Advantage+ audience off: the ages are hard limits (launch plan G11)
    targeting = {"geo_locations": spec.get("geo", {"countries": ["IN"]}),
                 "age_min": int(spec.get("age_min", MIN_AGE)),
                 "targeting_automation": {"advantage_audience": 0}}
    if spec.get("age_max"):
        targeting["age_max"] = int(spec["age_max"])
    targeting.update(spec.get("placements") or {})
    adset_params = dict(name=f"{spec['name']}-set", campaign_id=camp, status="PAUSED", daily_budget=budget * 100,
                        billing_event="IMPRESSIONS", bid_strategy="LOWEST_COST_WITHOUT_CAP",
                        destination_type="WEBSITE", targeting=targeting,
                        start_time=spec.get("start_time") or (dt.datetime.now(ads_guard.IST) + dt.timedelta(hours=1))
                        .isoformat(timespec="seconds"))
    if spec.get("end_time"):
        adset_params["end_time"] = spec["end_time"]
    if pixel and spec.get("optimize_for"):
        adset_params.update(optimization_goal="OFFSITE_CONVERSIONS",
                            promoted_object={"pixel_id": pixel, "custom_event_type": EVENTS[spec["optimize_for"]]})
    else:
        adset_params["optimization_goal"] = "LINK_CLICKS"
    adset = api("POST", f"{act()}/adsets", **adset_params)["id"]
    creative = make_creative(spec, img)
    ad = api("POST", f"{act()}/ads", name=spec["ad_name"], adset_id=adset, status="PAUSED",
             creative={"creative_id": creative})["id"]
    record = {"campaign_id": camp, "adset_id": adset, "ad_id": ad, "creative_id": creative, "status": "PAUSED",
              "daily_budget_inr": budget, "created": dt.datetime.now().isoformat(timespec="seconds")}
    Path(a.spec).with_suffix(".created.json").write_text(json.dumps(record, indent=1) + "\n")
    print(f"Drafted PAUSED campaign {camp} (ad set {adset}, ad {ad}) at ₹{budget}/day. Nothing is spending.")
    print(f"Preview: https://business.facebook.com/adsmanager/manage/campaigns?act={act()[4:]}&selected_campaign_ids={camp}")


def cmd_add_ad(a):
    """One more ad in an existing ad set, PAUSED. No budget change."""
    spec = json.loads(Path(a.spec).read_text(encoding="utf-8"))
    _, img = validate_spec(spec, budget_needed=False)
    meta.need("META_PAGE_ID", "META_IG_USER_ID")
    s = api("GET", a.adset, fields="id,name,campaign_id,daily_budget,effective_status")
    creative = make_creative(spec, img)
    ad = api("POST", f"{act()}/ads", name=spec["ad_name"], adset_id=s["id"], status="PAUSED",
             creative={"creative_id": creative})["id"]
    record = {"campaign_id": s.get("campaign_id"), "adset_id": s["id"], "ad_id": ad, "creative_id": creative,
              "status": "PAUSED", "adset_daily_budget_inr": int(s.get("daily_budget") or 0) // 100,
              "created": dt.datetime.now().isoformat(timespec="seconds")}
    Path(a.spec).with_suffix(".created.json").write_text(json.dumps(record, indent=1) + "\n")
    print(f"Added PAUSED ad {ad} ({spec['ad_name']}) to ad set {s['id']} ({s.get('name')}). No budget change.")


def cmd_activate(a):
    if not a.owner_approved:
        sys.exit("Refused: activation spends money and needs --owner-approved after the owner says yes.")
    adsets = api("GET", f"{a.campaign_id}/adsets", fields="id,daily_budget,start_time,end_time",
                 limit=50).get("data", [])
    ids = {s["id"] for s in adsets}
    new = [_budget(s) for s in adsets]
    others = [b for s, b in zip(*_live_adsets()) if s not in ids]
    guard_spend(others + new)
    api("POST", a.campaign_id, status="ACTIVE")
    for s in adsets:
        api("POST", s["id"], status="ACTIVE")
        for ad in api("GET", f"{s['id']}/ads", fields="id", limit=50).get("data", []):
            api("POST", ad["id"], status="ACTIVE")
    print(f"Activated campaign {a.campaign_id} (₹{sum(b.daily_inr for b in new)}/day). "
          "Meta reviews the ad before delivery starts.")


def _live_adsets():
    """(ids, budgets) of live ad sets and campaign-level budgets."""
    ids, budgets = [], []
    for s in api("GET", f"{act()}/adsets", fields="id,daily_budget,effective_status,start_time,end_time",
                 limit=500).get("data", []):
        if s.get("effective_status") in ads_guard.LIVE:
            ids.append(s["id"])
            budgets.append(_budget(s))
    for c in api("GET", f"{act()}/campaigns", fields="id,daily_budget,effective_status,start_time,stop_time",
                 limit=500).get("data", []):
        if c.get("effective_status") in ads_guard.LIVE and c.get("daily_budget"):
            ids.append(c["id"])
            budgets.append(ads_guard.Budget(int(c["daily_budget"]) // 100, _date(c.get("start_time")),
                                            _date(c.get("stop_time"))))
    return ids, budgets


def cmd_set_budget(a):
    if not a.owner_approved:
        sys.exit("Refused: budget changes need --owner-approved after the owner says yes.")
    if a.inr < MIN_DAILY_INR:
        sys.exit(f"Use at least ₹{MIN_DAILY_INR}/day")
    s = api("GET", a.adset_id, fields="daily_budget,start_time,end_time")
    current = int(s.get("daily_budget") or 0) // 100
    if a.inr > current:  # lowering is always allowed
        others = [b for i, b in zip(*_live_adsets()) if i != a.adset_id]
        new = _budget(s)
        new.daily_inr = a.inr
        guard_spend(others + [new])
    api("POST", a.adset_id, daily_budget=a.inr * 100)
    print(f"Ad set {a.adset_id} budget is now ₹{a.inr}/day")


def cmd_pause(a):
    api("POST", a.object_id, status="PAUSED")
    print(f"Paused {a.object_id}")


def main():
    meta.load_env()
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("check").set_defaults(fn=cmd_check)
    sub.add_parser("list").set_defaults(fn=cmd_list)
    s = sub.add_parser("insights")
    s.add_argument("--level", choices=["campaign", "adset", "ad"], default="campaign")
    s.add_argument("--days", type=int, default=7)
    s.add_argument("--breakdown")
    s.add_argument("--json", action="store_true")
    s.set_defaults(fn=cmd_insights)
    s = sub.add_parser("draft")
    s.add_argument("spec")
    s.set_defaults(fn=cmd_draft)
    s = sub.add_parser("add-ad", help="one more ad (PAUSED) in an existing ad set; no budget change")
    s.add_argument("spec")
    s.add_argument("--adset", required=True)
    s.set_defaults(fn=cmd_add_ad)
    s = sub.add_parser("activate")
    s.add_argument("campaign_id")
    s.add_argument("--owner-approved", action="store_true")
    s.set_defaults(fn=cmd_activate)
    s = sub.add_parser("set-budget")
    s.add_argument("adset_id")
    s.add_argument("inr", type=int)
    s.add_argument("--owner-approved", action="store_true")
    s.set_defaults(fn=cmd_set_budget)
    s = sub.add_parser("pause")
    s.add_argument("object_id")
    s.set_defaults(fn=cmd_pause)
    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
