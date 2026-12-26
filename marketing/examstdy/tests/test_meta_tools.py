"""Unit tests for marketing/examstdy/tools (meta.py, meta_ads.py, ads_guard.py).
No network: every Graph call is mocked.

  cd marketing/examstdy && .venv/bin/python -m unittest discover -s tests -v
"""
import argparse
import datetime as dt
import json
import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "tools"))
import ads_guard  # noqa: E402
import meta  # noqa: E402
import meta_ads  # noqa: E402

PINNED = HERE.parent / "posts" / "2026-11-19-pinned-now"
PAGE_TOKEN = "EAAPageTokenSecret1234567890"
APP_SECRET = "appsecret-abcdef123456"


class FakeResponse:
    def __init__(self, status, body):
        self.status_code = status
        self._body = body
        self.headers = {"content-type": "application/json"}
        self.text = json.dumps(body)

    def json(self):
        return self._body


def ns(**kw):
    return argparse.Namespace(**kw)


class EnvCase(unittest.TestCase):
    """Each test gets a clean environment and a temporary .env path."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.env = mock.patch.dict(os.environ, {}, clear=True)
        self.env.start()
        self.envfile = mock.patch.object(meta, "ENV", self.tmp / ".env")
        self.envfile.start()

    def tearDown(self):
        self.envfile.stop()
        self.env.stop()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def post_copy(self) -> Path:
        dst = self.tmp / "post"
        shutil.copytree(PINNED, dst)
        return dst


# ---------------------------------------------------------------- redaction

class TestRedaction(EnvCase):
    def test_redact_replaces_every_secret(self):
        os.environ.update(META_PAGE_TOKEN=PAGE_TOKEN, META_APP_SECRET=APP_SECRET, META_ADS_TOKEN="ads-token-xyz-987")
        out = meta.redact(f"a {PAGE_TOKEN} b {APP_SECRET} c ads-token-xyz-987")
        self.assertNotIn(PAGE_TOKEN, out)
        self.assertNotIn(APP_SECRET, out)
        self.assertNotIn("ads-token-xyz-987", out)
        self.assertIn("<META_PAGE_TOKEN>", out)

    def test_short_values_are_left_alone(self):
        os.environ["META_PAGE_TOKEN"] = "abc"  # too short to be a real secret; avoids mangling text
        self.assertEqual(meta.redact("abc def"), "abc def")

    def test_graph_error_is_redacted(self):
        os.environ["META_PAGE_TOKEN"] = PAGE_TOKEN
        body = {"error": {"message": f"Invalid OAuth access token {PAGE_TOKEN}", "code": 190}}
        with mock.patch.object(meta.requests, "request", return_value=FakeResponse(400, body)):
            with self.assertRaises(meta.GraphError) as cm:
                meta.graph("GET", "me", access_token=PAGE_TOKEN)
        self.assertNotIn(PAGE_TOKEN, str(cm.exception))
        self.assertIn("<META_PAGE_TOKEN>", str(cm.exception))

    def test_unreachable_error_hides_the_url(self):
        os.environ["META_PAGE_TOKEN"] = PAGE_TOKEN
        err = meta.requests.ConnectionError(f"https://graph.facebook.com/v26.0/me?access_token={PAGE_TOKEN}")
        with mock.patch.object(meta.requests, "request", side_effect=err):
            with self.assertRaises(meta.GraphError) as cm:
                meta.graph("GET", "me?x=1", access_token=PAGE_TOKEN)
        self.assertNotIn(PAGE_TOKEN, str(cm.exception))
        self.assertNotIn("access_token", str(cm.exception))

    def test_setup_token_redacts_the_user_token(self):
        os.environ.update(META_APP_ID="123", META_APP_SECRET=APP_SECRET)
        user = "EAAshortLivedUserToken555"
        body = {"error": {"message": f"Error validating {user} with secret {APP_SECRET}", "code": 190}}
        with mock.patch.object(meta.requests, "request", return_value=FakeResponse(400, body)):
            with self.assertRaises(meta.GraphError) as cm:
                meta.cmd_setup_token(ns(user_token=user))
        self.assertNotIn(user, str(cm.exception))
        self.assertNotIn(APP_SECRET, str(cm.exception))


# ---------------------------------------------------------------- content guard

class TestTrademarkGuard(unittest.TestCase):
    def test_refuses_each_trademark_and_boost(self):
        for text in ["GRE practice", "gre prep", "SAT practice", "the PSAT test", "ETS rules", "College Board",
                     "collegeboard", "#satprep", "#greprep", "Boost your rank", "boosted post", "GRE® Verbal"]:
            with self.subTest(text=text):
                self.assertTrue(meta.content_problems(text), text)

    def test_allows_ordinary_words(self):
        for text in ["UPSC CSAT practice", "assets", "examstdy.com", "Prelims, JEE Main, NEET-UG",
                     "greatest", "Saturday", "satisfaction", "sets", "College", "a board exam"]:
            with self.subTest(text=text):
                self.assertEqual(meta.content_problems(text), [], text)

    def test_pinned_post_passes(self):
        self.assertEqual(meta.post_problems(PINNED), [])

    def test_alt_text_is_checked(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "post"
            shutil.copytree(PINNED, p)
            (p / "alt-text.txt").write_text("ExamStdy: SAT practice", encoding="utf-8")
            self.assertTrue(any("alt-text.txt" in x and "SAT" in x for x in meta.post_problems(p)))

    def test_instagram_caption_may_not_carry_links(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "post"
            shutil.copytree(PINNED, p)
            (p / "caption-instagram.txt").write_text("Start here https://examstdy.com/", encoding="utf-8")
            self.assertTrue(any("link in bio" in x for x in meta.post_problems(p)))

    def test_ad_copy_is_checked(self):
        spec = {"headline": "GRE practice", "primary_text": "For students 18 and over. Boost now.",
                "description": "", "name": "in-starter-upsc-2612", "ad_name": "a-v1",
                "link": "https://examstdy.com/upsc-pre/"}
        problems = meta_ads.ad_copy_problems(spec)
        self.assertTrue(any("GRE" in p for p in problems))
        self.assertTrue(any("boost" in p for p in problems))

    def test_no_boost_or_promote_function_exists(self):
        for mod in (meta, meta_ads, ads_guard):
            names = [n for n in dir(mod) if callable(getattr(mod, n))]
            self.assertFalse([n for n in names if "boost" in n.lower() or "promot" in n.lower()], mod.__name__)


# ---------------------------------------------------------------- approval gate

class TestApprovalGate(EnvCase):
    def setUp(self):
        super().setUp()
        os.environ.update(META_PAGE_ID="111", META_PAGE_TOKEN=PAGE_TOKEN, META_IG_USER_ID="222")

    def test_pinned_post_starts_as_draft(self):
        self.assertEqual(meta.load_post(PINNED)["status"], "draft")

    def test_publish_refuses_a_draft(self):
        p = self.post_copy()
        with mock.patch.object(meta, "graph") as g:
            with self.assertRaises(SystemExit) as cm:
                meta.cmd_publish(ns(folder=str(p), to="both"))
        g.assert_not_called()
        self.assertIn("approve", str(cm.exception))

    def test_approve_refuses_a_bad_post(self):
        p = self.post_copy()
        (p / "caption-facebook.txt").write_text("PSAT practice is here", encoding="utf-8")
        with self.assertRaises(SystemExit):
            meta.cmd_approve(ns(folder=str(p)))
        self.assertEqual(meta.load_post(p)["status"], "draft")

    def test_publish_refuses_changes_after_approval(self):
        p = self.post_copy()
        meta.cmd_approve(ns(folder=str(p)))
        (p / "caption-instagram.txt").write_text("A different caption. Link in bio.", encoding="utf-8")
        with mock.patch.object(meta, "graph") as g:
            with self.assertRaises(SystemExit) as cm:
                meta.cmd_publish(ns(folder=str(p), to="facebook"))
        g.assert_not_called()
        self.assertIn("changed after it was approved", str(cm.exception))

    def test_publish_refuses_a_trademark_added_with_status_edited_by_hand(self):
        p = self.post_copy()
        m = meta.load_post(p)
        m["status"] = "approved"
        meta.save_post(p, m)
        (p / "caption-facebook.txt").write_text("Now with SAT practice", encoding="utf-8")
        with mock.patch.object(meta, "graph") as g:
            with self.assertRaises(SystemExit):
                meta.cmd_publish(ns(folder=str(p), to="facebook"))
        g.assert_not_called()

    def test_approved_post_publishes_with_alt_text_and_per_platform_captions(self):
        p = self.post_copy()
        meta.cmd_approve(ns(folder=str(p)))
        calls = []

        def fake(method, path, **params):
            calls.append((method, path, params))
            if path == "111/photos" and params.get("published") == "false":
                return {"id": "photo9"}
            if path == "111/photos":
                return {"id": "photo1", "post_id": "111_555"}
            if path == "photo9":
                return {"images": [{"source": "https://cdn.example/p.jpg"}]}
            if path == "222/media":
                return {"id": "cont1"}
            if path == "cont1":
                return {"status_code": "FINISHED"}
            if path == "222/media_publish":
                return {"id": "igmedia1"}
            raise AssertionError(path)

        with mock.patch.object(meta, "graph", side_effect=fake):
            meta.cmd_publish(ns(folder=str(p), to="both"))
        alt = (p / "alt-text.txt").read_text(encoding="utf-8").strip()
        fb = next(c for c in calls if c[1] == "111/photos" and "message" in c[2])[2]
        self.assertEqual(fb["alt_text_custom"], alt)
        self.assertIn("https://examstdy.com/", fb["message"])
        ig = next(c for c in calls if c[1] == "222/media")[2]
        self.assertEqual(ig["alt_text"], alt)
        self.assertIn("link in bio", ig["caption"])
        self.assertNotIn("https://", ig["caption"])
        m = meta.load_post(p)
        self.assertEqual(m["status"], "published")
        self.assertEqual(m["published"]["facebook"]["id"], "111_555")
        self.assertEqual(m["published"]["instagram"]["id"], "igmedia1")
        # Publishing again skips both platforms
        with mock.patch.object(meta, "graph") as g:
            meta.cmd_publish(ns(folder=str(p), to="both"))
        g.assert_not_called()


# ---------------------------------------------------------------- caps

class TestCaps(EnvCase):
    TODAY = dt.date(2026, 12, 7)

    def test_defaults_are_the_starter_test(self):
        c = ads_guard.effective_caps({})
        self.assertEqual((c.daily, c.monthly), (300, 4200))

    def test_env_overrides_and_invalid_blocks(self):
        self.assertEqual(ads_guard.effective_caps({"ADS_MAX_DAILY_INR": "200"}).daily, 200)
        bad = ads_guard.effective_caps({"ADS_MAX_DAILY_INR": "lots", "ADS_MAX_MONTHLY_INR": "0"})
        self.assertIsNone(bad.daily)
        self.assertIsNone(bad.monthly)
        ok, why = ads_guard.check_spend([ads_guard.Budget(100)], 0, self.TODAY, bad)
        self.assertFalse(ok)

    def test_daily_cap(self):
        c = ads_guard.effective_caps({})
        self.assertTrue(ads_guard.check_spend([ads_guard.Budget(150), ads_guard.Budget(150)], 0, self.TODAY,
                                              ads_guard.Caps(300, 100000))[0])
        ok, why = ads_guard.check_spend([ads_guard.Budget(150), ads_guard.Budget(151)], 0, self.TODAY, c)
        self.assertFalse(ok)
        self.assertIn("daily cap", why)

    def test_starter_test_fits_the_monthly_cap_with_end_dates(self):
        c = ads_guard.effective_caps({})
        arms = [ads_guard.Budget(150, dt.date(2026, 12, 7), dt.date(2026, 12, 20)) for _ in range(2)]
        self.assertTrue(ads_guard.check_spend(arms, 0, self.TODAY, c)[0])  # 2 x 150 x 14 = 4200
        self.assertTrue(ads_guard.check_spend(arms, 0, dt.date(2026, 12, 4), c)[0])  # activated before start
        ok, why = ads_guard.check_spend(arms, 1, self.TODAY, c)  # any spend already this month tips it over
        self.assertFalse(ok)

    def test_open_ended_budget_counts_to_month_end(self):
        c = ads_guard.effective_caps({})
        ok, why = ads_guard.check_spend([ads_guard.Budget(300)], 0, self.TODAY, c)  # 25 days x 300
        self.assertFalse(ok)
        self.assertIn("end_time", why)

    def test_unknown_month_to_date_refuses(self):
        self.assertFalse(ads_guard.check_spend([ads_guard.Budget(100, None, self.TODAY)], None, self.TODAY,
                                               ads_guard.effective_caps({}))[0])

    def test_activate_needs_owner_approval(self):
        with mock.patch.object(meta_ads, "api") as api:
            with self.assertRaises(SystemExit) as cm:
                meta_ads.cmd_activate(ns(campaign_id="c1", owner_approved=False))
        api.assert_not_called()
        self.assertIn("owner-approved", str(cm.exception))

    def fake_api(self, posts, adsets_of_campaign, live_adsets=(), mtd=0.0, adset=None):
        def api(method, path, **params):
            if method == "POST":
                posts.append((path, params))
                return {"success": True}
            if path == "c1/adsets":
                return {"data": list(adsets_of_campaign)}
            if path.endswith("/adsets"):
                return {"data": list(live_adsets)}
            if path.endswith("/campaigns"):
                return {"data": []}
            if path.endswith("/insights"):
                return {"data": [{"spend": str(mtd)}]}
            if path.endswith("/ads"):
                return {"data": [{"id": "ad1"}]}
            if adset and path == adset["id"]:
                return adset
            raise AssertionError(path)
        return api

    def test_activate_refuses_above_the_daily_cap(self):
        os.environ["META_AD_ACCOUNT_ID"] = "act_2623899538021847"
        posts = []
        sets = [{"id": "s1", "daily_budget": "35000"}]  # ₹350
        with mock.patch.object(meta_ads, "api", side_effect=self.fake_api(posts, sets)), \
                mock.patch.object(meta_ads, "today_ist", return_value=self.TODAY):
            with self.assertRaises(SystemExit) as cm:
                meta_ads.cmd_activate(ns(campaign_id="c1", owner_approved=True))
        self.assertIn("daily cap", str(cm.exception))
        self.assertEqual(posts, [])

    def test_activate_within_caps(self):
        os.environ["META_AD_ACCOUNT_ID"] = "act_2623899538021847"
        posts = []
        sets = [{"id": s, "daily_budget": "15000", "start_time": "2026-12-07T00:00:00+0530",
                 "end_time": "2026-12-20T23:59:00+0530"} for s in ("s1", "s2")]
        with mock.patch.object(meta_ads, "api", side_effect=self.fake_api(posts, sets)), \
                mock.patch.object(meta_ads, "today_ist", return_value=self.TODAY):
            meta_ads.cmd_activate(ns(campaign_id="c1", owner_approved=True))
        self.assertIn(("c1", {"status": "ACTIVE"}), posts)

    def test_set_budget_raise_above_cap_refused_and_lowering_allowed(self):
        os.environ["META_AD_ACCOUNT_ID"] = "act_2623899538021847"
        adset = {"id": "s1", "daily_budget": "15000", "end_time": "2026-12-20T23:59:00+0530"}
        other = {"id": "s2", "daily_budget": "15000", "effective_status": "ACTIVE",
                 "end_time": "2026-12-20T23:59:00+0530"}
        posts = []
        api = self.fake_api(posts, [], live_adsets=[dict(adset, effective_status="ACTIVE"), other], adset=adset)
        with mock.patch.object(meta_ads, "api", side_effect=api), \
                mock.patch.object(meta_ads, "today_ist", return_value=self.TODAY):
            with self.assertRaises(SystemExit) as cm:
                meta_ads.cmd_set_budget(ns(adset_id="s1", inr=200, owner_approved=True))  # 200 + 150 > 300
            self.assertIn("daily cap", str(cm.exception))
            self.assertEqual(posts, [])
            meta_ads.cmd_set_budget(ns(adset_id="s1", inr=100, owner_approved=True))
        self.assertEqual(posts, [("s1", {"daily_budget": 10000})])

    def test_set_budget_needs_owner_approval(self):
        with mock.patch.object(meta_ads, "api") as api:
            with self.assertRaises(SystemExit):
                meta_ads.cmd_set_budget(ns(adset_id="s1", inr=150, owner_approved=False))
        api.assert_not_called()

    def spec(self, **kw):
        s = {"name": "in-starter-upsc-2612", "ad_name": "a-v1", "daily_budget_inr": 150,
             "headline": "UPSC Prelims practice",
             "primary_text": "For students 18 and over: one short practice set a day for UPSC Prelims.",
             "description": "For students 18 and over", "image": "marketing/examstdy/posts/2026-11-19-pinned-now/image.png",
             "link": "https://examstdy.com/upsc-pre/?utm_source={{site_source_name}}&utm_medium=paid"
                     "&utm_campaign=in-starter-upsc-2612&utm_content=a-v1", "age_min": 21, "age_max": 35}
        s.update(kw)
        return s

    def test_draft_spec_checks(self):
        budget, img = meta_ads.validate_spec(self.spec())
        self.assertEqual(budget, 150)
        for bad in [dict(daily_budget_inr=301), dict(age_min=18), dict(name="IN Starter"),
                    dict(primary_text="One short practice set a day."), dict(optimize_for="lead"),
                    dict(link="https://example.com/")]:
            with self.subTest(bad=bad):
                with self.assertRaises(SystemExit):
                    meta_ads.validate_spec(self.spec(**bad))

    def test_draft_creates_everything_paused_with_traffic_objective(self):
        os.environ.update(META_AD_ACCOUNT_ID="act_2623899538021847", META_ADS_TOKEN="ads-token-123456",
                          META_PAGE_ID="111", META_IG_USER_ID="222")
        posts = []

        def api(method, path, **params):
            posts.append((path, params))
            return {"id": f"id{len(posts)}"}

        spec_file = self.tmp / "a.json"
        spec_file.write_text(json.dumps(self.spec(end_time="2026-12-20T23:59:00+0530")), encoding="utf-8")
        with mock.patch.object(meta_ads, "api", side_effect=api), \
                mock.patch.object(meta, "graph", return_value={"images": {"x": {"hash": "h1"}}}):
            meta_ads.cmd_draft(ns(spec=str(spec_file)))
        statuses = [p.get("status") for path, p in posts if path.endswith(("/campaigns", "/adsets", "/ads"))]
        self.assertEqual(statuses, ["PAUSED"] * 3)
        camp = next(p for path, p in posts if path.endswith("/campaigns"))
        self.assertEqual(camp["objective"], "OUTCOME_TRAFFIC")
        adset = next(p for path, p in posts if path.endswith("/adsets"))
        self.assertEqual(adset["optimization_goal"], "LINK_CLICKS")
        self.assertNotIn("promoted_object", adset)
        self.assertEqual(adset["targeting"]["targeting_automation"], {"advantage_audience": 0})


# ---------------------------------------------------------------- page selection

class TestPageSelection(EnvCase):
    PAGES = [{"id": "1", "name": "InstantJyotish", "access_token": "tok-ij-123456789"},
             {"id": "2", "name": "ExamStdy Practice", "access_token": "tok-other-123456"},
             {"id": "3", "name": "ExamStdy", "access_token": PAGE_TOKEN}]

    def test_pick_page_by_exact_name(self):
        self.assertEqual(meta.pick_page(self.PAGES)["id"], "3")
        self.assertEqual(meta.pick_page([{"id": "9", "name": "examstdy"}])["id"], "9")
        self.assertIsNone(meta.pick_page(self.PAGES[:2]))

    def fake(self, pages, ig):
        def graph(method, path, **params):
            if path == "oauth/access_token":
                return {"access_token": "long-user-token-abcdef"}
            if path == "me/accounts":
                return {"data": pages}
            if path == "3":
                return {"instagram_business_account": ig} if ig else {}
            raise AssertionError(path)
        return graph

    def test_setup_token_saves_the_examstdy_page_and_instagram(self):
        os.environ.update(META_APP_ID="123", META_APP_SECRET=APP_SECRET)
        out = []
        with mock.patch.object(meta, "graph", side_effect=self.fake(self.PAGES, {"id": "77", "username": "examstdy"})), \
                mock.patch("builtins.print", side_effect=lambda *a: out.append(" ".join(map(str, a)))):
            meta.cmd_setup_token(ns(user_token="short-user-token-xyz"))
        saved = (self.tmp / ".env").read_text()
        self.assertIn("META_PAGE_ID=3\n", saved)
        self.assertIn(f"META_PAGE_TOKEN={PAGE_TOKEN}\n", saved)
        self.assertIn("META_IG_USER_ID=77\n", saved)
        self.assertEqual(oct((self.tmp / ".env").stat().st_mode & 0o777), "0o600")
        self.assertNotIn(PAGE_TOKEN, "\n".join(out))  # never printed

    def test_setup_token_refuses_a_wrong_instagram(self):
        os.environ.update(META_APP_ID="123", META_APP_SECRET=APP_SECRET)
        with mock.patch.object(meta, "graph", side_effect=self.fake(self.PAGES, {"id": "8", "username": "instantjyotishapp"})):
            with self.assertRaises(SystemExit) as cm:
                meta.cmd_setup_token(ns(user_token="short-user-token-xyz"))
        self.assertIn("@examstdy", str(cm.exception))
        self.assertFalse((self.tmp / ".env").exists())

    def test_setup_token_refuses_without_the_page(self):
        os.environ.update(META_APP_ID="123", META_APP_SECRET=APP_SECRET)
        with mock.patch.object(meta, "graph", side_effect=self.fake(self.PAGES[:2], None)):
            with self.assertRaises(SystemExit) as cm:
                meta.cmd_setup_token(ns(user_token="short-user-token-xyz"))
        self.assertIn("InstantJyotish, ExamStdy Practice", str(cm.exception))
        self.assertFalse((self.tmp / ".env").exists())


if __name__ == "__main__":
    unittest.main()
