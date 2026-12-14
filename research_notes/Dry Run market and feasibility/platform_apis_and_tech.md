# Platform APIs and technical feasibility for Dry Run

Research date: 2026-12-14. Official documentation is linked where the search surfaced it; third-party guides are flagged.

## 1. LinkedIn: posting and results

### Takeaway
Posting to a personal profile is self-serve: add the "Share on LinkedIn" product, request `w_member_social`, and post with the Posts API as the signed-in member. Reading real results for personal posts became possible for third parties in July 2025 through the Member Post Analytics API, which needs a free approval.

### Cited findings
- **Permission:** `w_member_social` lets an app "post, comment and like posts on behalf of an authenticated member". It comes with the "Share on LinkedIn" product in the Developer Portal and is requested during OAuth sign-in. — [LinkedIn Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api); [Share on LinkedIn](https://developer.linkedin.com/documents/share-api)
- **Version header:** every `/rest` call needs a `LinkedIn-Version: YYYYMM` header; missing or sunset versions return an error. July 2026 is listed as `202607`. — [LinkedIn API versioning](https://learn.microsoft.com/en-us/linkedin/marketing/versioning)
- **Posts API replaces ugcPosts.** — [Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api)
- **Author:** with `w_member_social` you can only post as the signed-in member, using their person URN; no partner approval needed (third-party guide, unverified). — [opentweet guide](https://opentweet.io/answers/linkedin-api-403-on-rest-posts)
- **Member Post Analytics API:** announced 8 July 2025; lets creators send LinkedIn performance metrics into third-party tools; vendors apply through a free approval form. Reports list impressions, follower growth and video views; a later API version lists impressions and members reached. — [ppc.land](https://ppc.land/linkedin-enables-third-party-analytics-access-with-new-member-post-api/); [DestinationCRM](https://www.destinationcrm.com/Articles/CRM-News/CRM-Across-the-Wire/LinkedIn-Launches-Member-Post-Analytics-API-170402.aspx); [Postiz issue #1680](https://github.com/gitroomhq/postiz-app/issues/1680)
- **Context:** the launch coincided with LinkedIn cracking down on unauthorized apps that scrape member data. — [ppc.land](https://ppc.land/linkedin-enables-third-party-analytics-access-with-new-member-post-api/)

### Inferences for the POC
- Sign-in (OpenID Connect) and posting can work on day one with a self-serve app.
- Automatic results need the analytics approval. Until then, users enter results by hand from LinkedIn's own post analytics, which every member can see. — [LinkedIn Help: creator analytics](https://www.linkedin.com/help/learning/answer/a704175)

## 2. TikTok
- Unaudited Content Posting API clients can let **up to 5 users post in a 24-hour window**, and every posting account must be **private**; public posting returns `unaudited_client_can_only_post_to_private_accounts`. An audit lifts the visibility restriction. — [TikTok content sharing guidelines](https://developers.tiktok.com/doc/content-sharing-guidelines); [Direct Post reference](https://developers.tiktok.com/doc/content-posting-api-reference-direct-post); [TikTok getting-started FAQ](https://developers.tiktok.com/doc/getting-started-faq)
- Audit takes "several days to two weeks"; posts made while unaudited stay private after approval (third-party). — [bundle.social](https://bundle.social/blog/tiktok-api-approval)

## 3. X
- Pay per use since February 2026 (third-party): credits bought upfront and deducted per request. Reported rates are about $0.015 per post created and $0.001 per resource read from your own account; capped at 3 million post reads a month. — [X API pricing](https://docs.x.com/x-api/getting-started/pricing); [bundle.social](https://bundle.social/blog/x-api-pricing-2026-costs-limits)

## 4. Video retention (phase 2)
- **YouTube:** the audience retention report gives `audienceWatchRatio`, the share of viewers still watching at each point in a video; data takes 1–2 days to process. — [YouTube Analytics sample requests](https://developers.google.com/youtube/analytics/sample-requests); [YouTube Help](https://support.google.com/youtube/answer/1715160)
- **Instagram:** `ig_reels_avg_watch_time` (average time spent playing a reel) is available on Reels media through the Media Insights endpoint. — [Meta Instagram Media Insights](https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/insights/)
- **Inference:** YouTube gives a full curve to calibrate a second-by-second crowd against; Instagram gives one average. TikTok's retention detail via API was not confirmed.

## 5. Unified posting service
- **Ayrshare:** one API for 12+ platforms; $149 a month for one profile, $299 for up to 10, $599 for 30. — [Ayrshare pricing](https://ayrshare.com/pricing)

## 6. Can a simulated crowd predict real engagement?

### Takeaway
Not on its own. Research finds LLM personas match humans on some aggregate questions, but they homogenize answers and are weak at predicting specific engagement actions zero-shot. Simple supervised models trained on real outcomes often do better. That is the case for Dry Run's design: the AI crowd supplies reasons and features, and a per-user model calibrated on real results supplies the numbers.

### Cited findings
- **Pew Research Center (Sept 2026):** replicated three survey waves with AI respondents built from panelists' profiles; headline finding: synthetic polling "is not a reliable stand-in for human survey-takers". Aggregates look better partly because of LLM averaging. — [Pew, Methodology: silicon samples](https://www.pewresearch.org/data-labs/2026/09/30/methodology-silicon-samples/)
- **Homogenization:** LLM answers show "significant structural inconsistencies and severe homogenization" compared with ANES 2020 human data. — [arXiv 2507.02919](https://arxiv.org/pdf/2507.02919)
- **Analytic flexibility:** a few analysis choices can dramatically change how well silicon samples match human data. — [arXiv 2509.13397](https://arxiv.org/pdf/2509.13397v2)
- **Engagement actions on X:** zero-shot LLMs underperformed a BERT classifier at predicting retweet/quote/rewrite; best zero-shot accuracy about 53%. — [arXiv 2502.12073](https://arxiv.org/abs/2502.12073)
- **Reactions to posts (2026 preprint):** LLM agents with personas from 1,511 participants reached 70.7% accuracy across 27 models (13-point spread by model), but TF-IDF supervised classifiers did better. — [arXiv 2604.19787](https://arxiv.org/abs/2604.19787)
- **Predictability is low without context:** across 6.25M posts from 5,000+ X users. — [ICML 2024, Limits to predicting online speech](https://icml.cc/virtual/2024/38203)

### Inferences
- An uncalibrated crowd will disappoint early. Importing past posts with their results at sign-up (cold start) matters as much as the crowd itself.
- Show ranges, and measure accuracy against the user's own "average post" baseline: if Dry Run can't beat that, it isn't adding value.
