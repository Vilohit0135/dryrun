# Dry Run

Rehearse every post before anyone sees it. A simulated crowd of your audience reads the draft, shows where they stop and suggests changes. Your own model predicts the reach, and after you post it checks that prediction against your real results and recalibrates.

This repository is the proof of concept: a product page, an investor pitch, an example dashboard with made-up data, and a working LinkedIn flow.

| Page | What it is |
|---|---|
| `/` | Product page |
| `/pitch` | Investor pitch. The "what sets us apart" figures are computed live from the engine |
| `/example` | Example dashboard for a made-up user. Every channel is on one board, and each opens in its platform's own colours. Video channels include the video studio preview. Nothing is saved |
| `/rehearse` | The live proof of concept. All channels are shown, but only LinkedIn can be opened: connect, rehearse, post or schedule, add results, watch accuracy |

The product scope is in [docs/SCOPE.md](docs/SCOPE.md), the build plan in [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md), and the research in [reports/](reports/) and [research_notes/](research_notes/).

## Run it

```bash
npm install
npx next dev --port 3100
```

Open http://localhost:3100. Everything works without any keys:

- **Without Claude credentials,** the crowd runs offline, using built-in rules.
- **Without LinkedIn keys,** use **Use the demo account** on `/rehearse`. It runs the whole loop without sending anything to LinkedIn, and lets you simulate results.

## Turn on the Claude crowd

```bash
ant auth login   # or set ANTHROPIC_API_KEY in .env.local
```

If you use `ant auth login` without an API key, also set `DRYRUN_USE_CLAUDE=1` in `.env.local`. The status pill on each dashboard tells you which crowd is running. If a Claude call fails, the app falls back to the offline crowd and says why.

## Turn on LinkedIn

1. Create an app at https://developer.linkedin.com/ (it needs a LinkedIn company page).
2. Under **Products**, add **Sign In with LinkedIn using OpenID Connect** and **Share on LinkedIn**. Both are self-serve.
3. Under **Auth**, add this redirect URL: `http://localhost:3100/api/auth/linkedin/callback`
4. Copy `.env.example` to `.env.local` and fill in `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET`. Then restart the server.

### How the connection works

1. `/api/auth/linkedin` saves a random `state` in a short-lived cookie and redirects to LinkedIn. It asks for the scopes `openid profile email w_member_social`.
2. LinkedIn redirects back to `/api/auth/linkedin/callback` with a code. The server checks the `state`, swaps the code for an access token (valid for about 60 days), and reads the member's name and photo from `/v2/userinfo`.
3. The token is stored **server-side only**, in `data/store.json`, keyed by an httpOnly session cookie. The browser never sees it.
4. Posts go to LinkedIn's Posts API (`POST /rest/posts`) as `urn:li:person:{id}`, with the `LinkedIn-Version` header. If LinkedIn retires that version, set `LINKEDIN_API_VERSION`.
5. Scheduled posts are published:
   - when the dashboard is open (it checks every minute), and
   - when something calls `POST /api/rehearse/run-scheduled` with `Authorization: Bearer $CRON_SECRET`. Point a cron job at it so posts go out while the tab is closed.

### Results

Reading post results needs LinkedIn's Member Post Analytics API, which requires separate approval. Until then:
- enter results by hand at 24 hours, 72 hours and 7 days, from "View analytics" under each post;
- import past posts as lines of `date, impressions, first line of the post`.

Each result recalibrates that user's model.

## How the prediction works

- **The crowd** (Claude, or the offline rules) reads the post and returns:
  - where readers stop, line by line
  - likely comments
  - tag verdicts and a best time to post
  - five scores: opening, clarity, fit, credibility and call to action
- **The model** (`lib/model.ts`, plain code) predicts:
  `log(reach) = log(your average post) + learned bias + Σ weight × score + timing`.
  - The range is the 80% interval. It narrows as results come in.
  - After each real result, the bias and weights move toward what actually happened.
- **Accuracy** for one post is the smaller of predicted and actual reach, divided by the larger. The scoreboard compares it with the simplest honest baseline: guessing your average post.

## Storage

`data/` is git-ignored and holds one JSON file. On Vercel the file goes to `/tmp` instead, because the app folder is read-only there. `/tmp` belongs to one server instance and is wiped whenever Vercel restarts it, so connections and posts on a Vercel deployment can disappear at any time. That's fine for a demo. Before real users, replace `lib/store.ts` with a database, and encrypt tokens at rest.
