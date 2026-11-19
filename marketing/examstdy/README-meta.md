# ExamStdy Meta tools (Facebook Page, Instagram, ads)

Ported from InstantJyotish's `marketing/tools` on 2026-11-19 and adapted to ExamStdy. Nothing in this folder posts, spends or changes anything on Meta by itself: every action is a command, and the ones that publish or spend need the owner's yes.

- `tools/meta.py`: approves and publishes posts to the **ExamStdy** Page (facebook.com/examstdy) and Instagram **@examstdy** through the Graph API.
- `tools/meta_ads.py`: ads in the **ExamStdy Ads** account (`act_2623899538021847`, INR, Asia/Kolkata). Drafts are always PAUSED.
- `tools/ads_guard.py`: the spending caps, as pure functions.
- `posts/<date>-<slug>/`: one folder per post (see "Post folders").
- `tests/test_meta_tools.py`: unit tests, no network.

Settings come from environment variables first, then `marketing/examstdy/.env`. That file is gitignored (check with `git check-ignore marketing/examstdy/.env`), is written with permissions 600, and is never committed. Tokens are never printed: every error passes through `redact()`.

**Rules built into the tools**
- `publish` refuses anything whose `post.json` status isn't `approved`, and anything changed since it was approved (image, either caption or the alt text: `approve` stores a hash).
- Captions, alt text and ad copy are refused if they name **GRE, SAT, PSAT, ETS or College Board** (any case, also hashtags such as `#satprep`; `CSAT` is fine), or mention **boost** in any form.
- There is no boost or promote function. Organic posts are never boosted; ads are made only with `meta_ads.py`.
- The Instagram caption may not contain links (they aren't clickable there): it says "link in bio". The Facebook caption carries the links.
- Ads: campaigns, ad sets and ads are created PAUSED. Ad copy must carry the age line ("18 and over"). Ads need `age_min` 19 or more (launch plan G11) and have Advantage+ audience off. Names must fit the server's UTM whitelist `^[a-z0-9-]{1,40}$`.
- `activate` and `set-budget` refuse without `--owner-approved`, and refuse anything over the caps: `ADS_MAX_DAILY_INR` (default ₹300) and `ADS_MAX_MONTHLY_INR` (default ₹4,200, the starter test). The monthly check adds month-to-date spend to each running ad set's budget until its `end_time` (to the month's end if it has none). Lowering a budget and `pause` are always allowed.

## Python setup (once)

From the repo root:
```
python3 -m venv marketing/examstdy/.venv
marketing/examstdy/.venv/bin/pip install -r marketing/examstdy/requirements.txt
cp marketing/examstdy/.env.example marketing/examstdy/.env
chmod 600 marketing/examstdy/.env
```
Tests (no network):
```
cd marketing/examstdy && .venv/bin/python -m unittest discover -s tests -v
```
All commands below run from the repo root, with `PY=marketing/examstdy/.venv/bin/python`.

## One-time setup: posting access (owner, about 15 minutes)

Meta only lets software post to a Page through an app you own. The app stays in "development" mode and needs no Meta review, because only you use it.

1. **Create the app.**
   - Go to https://developers.facebook.com/apps and log in with the Facebook account that manages the ExamStdy Page.
   - Click **Create app**.
   - Name: `ExamStdy Publisher`. Contact email: `admin@examstdy.com`.
   - Use cases: tick **Manage everything on your Page** and **Manage messaging & content on Instagram** (Instagram API with Facebook login).
   - Business portfolio: choose **ExamStdy** (Business ID 1448313006769353). Then **Create app**.
2. **Put the App ID and App Secret in `.env` yourself.**
   - In the app, go to **App settings → Basic**. Copy **App ID** and **App secret** (click Show).
   - Open `marketing/examstdy/.env` (made from `.env.example` in "Python setup") in a text editor and fill in `META_APP_ID=` and `META_APP_SECRET=`. Save.
   - Don't paste them into the chat (ExamStdy rule: no secrets in chat). The file is gitignored and never committed.
3. **Generate a user token.**
   - Open https://developers.facebook.com/tools/explorer.
   - Top right: select the app **ExamStdy Publisher**, then **User or Page → Get User Access Token**.
   - Add these permissions: `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `business_management`.
   - Click **Generate Access Token**. In the Facebook window, choose the **ExamStdy** Page and **@examstdy**, then continue.
   - Copy the token. It's short-lived (about an hour) and is exchanged straight away in step 4.
4. **Turn it into a permanent Page token.** Run this in your own terminal, so the token never goes through the chat:
   ```
   marketing/examstdy/.venv/bin/python marketing/examstdy/tools/meta.py setup-token --user-token <paste>
   ```
   It picks the Page named exactly "ExamStdy", checks that its linked Instagram is @examstdy (it saves nothing if another account is linked), and saves `META_PAGE_ID`, a non-expiring `META_PAGE_TOKEN` and `META_IG_USER_ID` to `marketing/examstdy/.env`. The token is not shown. (If Claude runs it, Claude Code asks you first.)
5. **Check:** `$PY marketing/examstdy/tools/meta.py check` should list the ExamStdy Page and @examstdy.

If you change your Facebook password, lose Page admin access or remove the app, repeat steps 3 and 4.

## Post folders

`marketing/examstdy/posts/<date>-<slug>/`:
- the image (file name in `post.json` → `image`, PNG or JPEG; 1080×1350 for feed posts)
- `caption-facebook.txt`: may carry links (with UTMs)
- `caption-instagram.txt`: no links; "link in bio"
- `alt-text.txt`: alt text for both platforms (Instagram allows up to 1,000 characters)
- `post.json`: `status` (`draft` → `approved` → `published`), `approved` time and hash, and `published` IDs per platform

Alt text goes through the API on both platforms: `alt_text_custom` on the Page `/photos` call, and `alt_text` on the Instagram `/<IG_ID>/media` container (image posts only, supported since 24 March 2025; not Reels or Stories). Pinning isn't done by the tool: pin by hand on each platform after publishing.

```
$PY marketing/examstdy/tools/meta.py lint marketing/examstdy/posts/2026-11-19-pinned-now
$PY marketing/examstdy/tools/meta.py approve marketing/examstdy/posts/2026-11-19-pinned-now    # owner's yes
$PY marketing/examstdy/tools/meta.py publish marketing/examstdy/posts/2026-11-19-pinned-now --to both
$PY marketing/examstdy/tools/meta.py recent
```
The first post, `2026-11-19-pinned-now`, is the pinned post from `now-stage.md` step 9 (current captions and alt text, no "18+" line). It is a **draft**. If the owner has already posted it by hand, don't publish it again: set its status to `published` and note the IDs instead. Never boost it, and never use it in an ad.

## One-time setup: ads (owner, about 20 minutes)

Already done: the **ExamStdy** business portfolio (1448313006769353) and the ad account **ExamStdy Ads** (`act_2623899538021847`, INR, Asia/Kolkata, domain verified). There is no Pixel or dataset, and the launch plan (`ads/2026-11-17-launch-campaign.md`) rules a Pixel out on examstdy.com. So `META_PIXEL_ID` stays empty and campaigns use the **Traffic** objective (link clicks).

1. **Assets in the portfolio:** at https://business.facebook.com, open **ExamStdy → Settings → Accounts**. Check that the **ExamStdy** Page is under Pages and **@examstdy** under Instagram accounts (add them if not).
2. **Payment:** in the ad account, open **Billing & payments → Add payment method** (card, UPI or net banking, or prepaid funds). Add the GSTIN if there is one. `meta_ads.py check` reports it as MISSING until this is done.
3. **Developer app:** in https://developers.facebook.com/apps, open **ExamStdy Publisher → Use cases → Add use case** and add **Create & manage ads with Marketing API**. (The app is already in the ExamStdy portfolio from posting step 1.)
4. **System user token (never expires):**
   - In business settings, go to **Users → System users → Add**. Name: `examstdy-ads`, role: Employee.
   - Click **Assign assets**:
     - ad account ExamStdy Ads → Manage campaigns
     - Page ExamStdy → Create ads
     - app ExamStdy Publisher → Develop app
   - Click **Generate token**: app **ExamStdy Publisher**, expiry **Never**, permissions `ads_management`, `ads_read`, `business_management`, `pages_show_list`, `pages_read_engagement`, `instagram_basic`.
5. **Put the values in `marketing/examstdy/.env` yourself** (not in the chat):
   - `META_AD_ACCOUNT_ID=act_2623899538021847` (already in `.env.example`)
   - `META_ADS_TOKEN=<token>`
   - `ADS_MAX_DAILY_INR=300` and `ADS_MAX_MONTHLY_INR=4200` (the starter test; change them only as your own decision)
   - leave `META_PIXEL_ID=` empty
6. **Check:** `$PY marketing/examstdy/tools/meta_ads.py check`. It shows the account, payment method, "Pixel: none" and the caps.

Draft spec (`marketing/examstdy/ads/<name>.json`), for example ad set A-FB of the starter test:
```json
{
 "name": "in-starter-upsc-2612",
 "ad_name": "a-v1",
 "daily_budget_inr": 150,
 "headline": "UPSC Prelims practice, one set a day",
 "primary_text": "For students 18 and over: one short practice set a day for UPSC Prelims, with a hint and an explanation for every question. ... Independent practice, not affiliated with or endorsed by UPSC.",
 "description": "For students 18 and over",
 "image": "marketing/examstdy/ads/artwork/<file>.png",
 "link": "https://examstdy.com/upsc-pre/?utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=in-starter-upsc-2612&utm_content=a-v1",
 "age_min": 21, "age_max": 35,
 "geo": {"countries": ["IN"]},
 "placements": {"publisher_platforms": ["facebook"], "facebook_positions": ["feed", "story", "facebook_reels"]},
 "start_time": "2026-12-07T00:00:00+0530",
 "end_time": "2026-12-20T23:59:00+0530",
 "campaign_spend_cap_inr": 4200
}
```
The launch plan's gates (G1 to G13) still apply before any draft, and the Meta A/B test (Experiments) for the FB/IG split is set up by hand in Ads Manager. Set `end_time` on every ad set: without it the monthly check counts the budget to the month's end and will usually refuse.

## Claude Code permissions

Claude Code should ask the owner before every `meta.py approve`, `publish` or `setup-token`, and every `meta_ads.py activate` or `set-budget`. The rules belong in `.claude/settings.json` (the owner applies them).
