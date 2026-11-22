# Ads log

- 2026-11-20: in-starter-upsc-2612 FB 120251098083330061 + IG 120251097901020061 live (₹150/day each, 20 Nov–3 Dec). Deviations from plan 4.0: two campaigns not a Meta Experiment split; Reels/Stories use the 4:5 feed image, not the 9:16 artwork.
- 2026-11-21: PAUSED both campaigns on the owner's instruction. Total ₹242 (FB ₹108, IG ₹134), 533 link clicks, 155 Meta landing-page views; first-party 202 visits, ~2 practice starts site-wide, 0 sign-ups. Likely causes: Reels accidental taps (92% of spend), UPSC coverage 7/17 chapters shown on the landing page. Restart only after the landing workflow changes and UPSC coverage grows.
- 2026-11-22 ~11:10 IST: v3 launch (social marketer, on the coordinator's instruction: past papers live in production c020d16, UPSC 2016–2026 and MPSC 2017–2026; compliance PASS `reports/compliance/2026-11-21-ads-v3.md`, condition G1 met). The v1 campaigns 120251098083330061 and 120251097901020061 stay PAUSED and are not deleted.
  - **Budget:** planned ₹150/day × 4 = ₹600/day, which is over ADS_MAX_DAILY_INR ₹300. An even split (₹75 each) is below Meta's account minimum daily budget (₹94.67, `min_daily_budget`) and the tool's ₹100 floor, so it can't run. Instead three ad sets run at ₹100/day each (₹300/day, exactly the daily cap) and MPSC FB is drafted but held PAUSED.
  - **Account limit:** ₹4,200, with ₹243.21 already spent, leaves ₹3,956.79. That lasts about 13.2 days at ₹300/day, so delivery should stop around 4–5 Dec, before the 6 Dec end date. Monthly cap: Nov ₹243 + 9 × ₹300 = ₹2,943 and Dec 6 × ₹300 = ₹1,800, both under ₹4,200.
  - **Dates:** start 2026-11-22T11:26:31+05:30, end 2026-12-06T23:59:00+05:30.
  - **Settings (all four):** Traffic objective (link clicks), CTA SIGN_UP, Advantage+ audience off, no Pixel. Specs are `marketing/examstdy/ads/specs/in-starter-*-2612-*.v3.json`; IDs are in the matching `.v3.created.json` files.

  | Ad set | Campaign | Ad set ID | Ad | Budget | Audience | Placement | Image | State |
  |---|---|---|---|---|---|---|---|---|
  | UPSC FB | 120251134745590061 | 120251134745660061 | 120251134746030061 (a-v3) | ₹100/day | India, 21–35 | Facebook Feed | upsc-v3-feed-1080x1350 | ACTIVE (review passed) |
  | UPSC IG | 120251134746970061 | 120251134747040061 | 120251134747270061 (a-v3) | ₹100/day | India, 21–35 | Instagram Feed | upsc-v3-square-1080x1080 | ACTIVE (review passed) |
  | MPSC IG | 120251134747320061 | 120251134747370061 | 120251134747670061 (b-v3) | ₹100/day | Maharashtra (region 1735), 19–38 | Instagram Feed | mpsc-v3-square-1080x1080 | ACTIVE (review passed) |
  | MPSC FB | 120251134747700061 | 120251134747810061 | 120251134748270061 (b-v3) | ₹100/day | Maharashtra (region 1735), 19–38 | Facebook Feed | mpsc-v3-feed-1080x1350 | HELD PAUSED (doesn't fit the ₹300 cap) |
  - **Links (UTMs):** `examstdy.com/upsc-pre/?utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=in-starter-upsc-2612&utm_content=a-v3` and `examstdy.com/mpsc-pre/?...&utm_campaign=in-starter-mpsc-2612&utm_content=b-v3`.
  - **Why MPSC FB is the one held:** UPSC keeps an FB vs IG pair. MPSC runs on IG, which had the better landing-view rate in the Nov 20 test (36% vs 22%; weak evidence, since most of that spend was Reels).
  - **Activation:** the first activate calls (about 11:10 IST) hit Meta's rate limit (code 17) after I ran three in parallel, which left UPSC FB with its campaign and ad set ACTIVE but the ad PAUSED, so nothing could spend. I retried after about 25 minutes. UPSC FB, UPSC IG and MPSC IG are all ACTIVE (`list` confirmed): ads passed review, no review feedback, no rejections. The guard accepted ₹300/day in total. MPSC FB stays PAUSED. Meta's creative review passed its ad while it was paused.
  - **To run MPSC FB:** pause one of the three or raise ADS_MAX_DAILY_INR to ₹400 (an owner decision).
