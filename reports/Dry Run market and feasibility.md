# Sell Dry Run as the predictor that proves itself, not as a simulator

Research date: 14 December 2026. Sources are in [research_notes/Dry Run market and feasibility](../research_notes/Dry%20Run%20market%20and%20feasibility/).

Simulated audiences are now a crowded, well-funded idea: a YC company sells one for LinkedIn at $40 a month, and Adobe sells one to enterprises. The research also shows why simulation alone is weak. Pew found AI respondents "not a reliable stand-in" for people, and zero-shot LLMs underperform simple classifiers at predicting engagement. Adobe's own product page says its simulation is "not a predictor of click-through rate or conversion." Dry Run should lean into that gap: it is the only tool that checks every prediction against the user's real results and gets measurably closer.

## The idea's facts mostly hold, with three corrections

- **LinkedIn post analytics for third parties is real.** The Member Post Analytics API launched on 8 July 2025 with a free approval form. Metricool and Oktopost already use it.
- **TikTok and X limits are as stated.** Unaudited TikTok clients can post only to private accounts, for at most 5 users per 24 hours. X is pay per use, at about $0.015 per post (third-party figures).
- **Correction 1: Reach is better funded than "YC-backed" suggests.** It raised a $5.35M seed led by Point72 Ventures, and it already charges $40 a month.
- **Correction 2: posting is self-serve, but reading results is not.** "Share on LinkedIn" (`w_member_social`) needs no review. Reading results needs the analytics approval. The POC should take results entered by hand until approval arrives.
- **Correction 3: Ayrshare is too expensive beyond the POC.** At $149 a month for one profile, or about $8 a profile at volume, it fits a pilot but not a $30 consumer plan. Apply for direct LinkedIn access now.

## The crowd must be calibrated, or early users will leave

Studies agree that LLM personas homogenize answers and predict specific actions poorly without context. The 2026 preprint on post reactions found TF-IDF classifiers beat LLM agents. Dry Run's architecture answers this directly:

1. **The crowd (AI)** reads the post and explains it: where readers stop, likely comments, and scores for opening, clarity, fit, credibility and call to action.
2. **The numbers (code)** come from a per-user model. It starts from the user's own baseline reach, weights the crowd's scores, and is recalibrated after every real result.
3. **Cold start:** on sign-up, import the user's last 20–50 posts with their results, so the model is calibrated before the first prediction.
4. **The bar to clear** is the user's own average post. The scoreboard shows the gap.

## Start with job seekers on LinkedIn; keep consultants

LinkedIn says 66M+ people visit LinkedIn Jobs weekly, and applications are up 45% in a year. Standing out is the problem these people are paying to solve. Job seekers churn when they're hired, though, while consultants and founders post for years. Recruit both for the pilot, and measure 90-day retention separately.

## Size the market bottom-up

Published sizes for social media management range from $5B to $33B for 2025, depending on definition, and none isolates pre-publish testing. The pitch should use a model the reader can change: regular posters in scope, share paying, and price. The anchors are:

- about 1% of LinkedIn members post weekly (a third-party estimate)
- 64M US freelancers (Upwork, 2023)
- 45–50M professional US creators (secondary sources)
- what people already pay: Buffer $6 per channel, Taplio $39–$199, Reach $40 a month

## Price inside what people already pay

| Tier | Price (proposal) | Includes |
|---|---|---|
| Free | $0 | 5 crowd tests a month, one channel, the scoreboard |
| Pro | about $29 a month | Unlimited tests, every channel, scheduling, history import |
| Team | about $99 a month | Several brands with separate crowds, client reports |

To be checked with pilot users before launch.

## A six-week POC that proves the loop

- **Weeks 1–2:** 30–50 weekly posters, half job seekers and half consultants or founders. Import history; run back-tests.
- **Weeks 3–6:** every post goes through Dry Run, with results entered at 24 hours, 72 hours and 7 days.
- **Success test:** after about 10 posts per user, the typical prediction error is lower than at the start **and** lower than the user's own average-post baseline.

## Open questions for diligence

- How fast does LinkedIn approve the Member Post Analytics API for a new vendor?
- Does Reach measure predictions against results? A direct product check is needed.
- Which kind of user retains better: job seekers or consultants?
- How much does history import improve the first predictions?

## Conclusion

The market already pays for posting tools and has started paying for simulation. Nobody yet sells proof that the simulation is right for your own account. If the POC shows prediction error falling below the user's own baseline within ten posts, that proof is the product and the pitch.
