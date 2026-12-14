# Dry Run: build plan

Follows the Paycheck Guard POC structure: product page, sourced research, investor pitch, example dashboard with made-up data, and a live flow.

Each step ends with something you can open and check before the next one starts.

| # | Step | What you'll be able to see | Status |
|---|---|---|---|
| 1 | **Product page** | `/`: the product explained, with the crowd seat map as the hero | Done |
| 2 | **Research notes and report** | `research_notes/Dry Run market and feasibility/` with cited findings (market, competitors, platform APIs, risks), and `reports/Dry Run market and feasibility.md`. Every figure in the pitch comes from here | Done |
| 3 | **Engine and AI layer** | Crowd engine on Claude with a demo fallback, prediction range model, calibration, accuracy scoring, `/api/status`, AI badges, sample data for an example creator | Done |
| 4 | **Investor pitch** | `/pitch`: cover, contents, numbered chapters, problem with sourced stats, product, what sets us apart (computed from the engine), built and working, why now, "size it yourself" market model, business model, competition table, moat, plan, risks, the ask | Done |
| 5 | **Example dashboard** | `/example`: one made-up creator. All six channels on one board; opening one shows the full channel in that platform's own look and colors (X and Facebook start unconnected, with the connect flow). Video studio (chat to editable edit plan) that answers "not enabled yet". Buttons and AI features work, nothing is saved | Done |
| 6 | **Live LinkedIn POC** | `/rehearse`: same all-channels board, only LinkedIn available. Sign in with LinkedIn (OAuth), exact LinkedIn preview, crowd test, suggestions, post now or schedule, history import, results entry, prediction vs actual, accuracy scoreboard. A demo connection for showing the flow without LinkedIn app keys | Done |
| 7 | **Check and hand-over** | Production build, lint, a run-through of every page, setup guide for LinkedIn and Claude keys | To do |

## Decisions already made
- **LinkedIn is the only live channel.** The others appear in the example dashboard with made-up data.
- **Video editing is UI only.** Any attempt to run it says it isn't enabled yet (Phase 2 in [SCOPE.md](SCOPE.md)).
- **Results are entered by hand, or simulated on the demo connection, for now.** Automatic results pulls need LinkedIn's post analytics approval.
- **Live POC storage is a local JSON file** (`data/`, not committed). Fine for the POC; replace with a database before real users.
- **No unsourced numbers in the pitch.** Market inputs the research can't pin down become clearly labeled assumptions in the "size it yourself" model.
