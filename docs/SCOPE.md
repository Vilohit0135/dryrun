# Dry Run: product scope

**One line:** Write a post once and see it exactly as it will appear on each platform. A simulated crowd of your target audience reacts before you publish, the app suggests fixes, and you post or schedule from the same screen. After every post it compares its prediction with your real results, so the crowd learns to behave more like your actual audience.

**The edge:** competitors simulate a crowd. Dry Run checks every prediction against real results and improves for each user. The accuracy scoreboard is the proof.

---

## Phases at a glance

| Phase | Focus | Platforms | Main question it answers |
|---|---|---|---|
| **1. POC** (4–6 weeks) | Text posts and the learning loop | LinkedIn | Do predictions measurably improve for each user? |
| **2. Video** | Video crowd test plus chat-driven editing | Instagram Reels, TikTok, YouTube Shorts (LinkedIn video too) | Does second-by-second retention make the crowd learn faster, and do creators adopt it? |
| **3. Expansion** | More platforms, teams and agencies | Instagram feed, X, Threads, Facebook and others | — |

Phase 2 starts only once Phase 1 shows the loop works. If predictions don't improve on text, video won't fix that.

---

## Phase 1: POC (LinkedIn, text)

### 1.1 Composer
- Write once, with a pixel-accurate LinkedIn preview: the "see more" cut-off, line breaks and the mobile and desktop views.
- Character and line counters, and a warning when the opening line falls below the cut-off.

### 1.2 Target audience
- Pick or describe an audience, for example "recruiters in tech" or "local parents in Austin".
- Switch audiences to compare reactions to the same post.

### 1.3 Crowd test
- About 500 simulated personas matched to the audience read the post.
- Output:
  - **Drop-off by line:** where readers stop.
  - **Likely comments:** positive and negative, each tied to the line that triggered it.
  - **Content scores:** opening strength, clarity, fit with the audience, credibility, call to action.
  - **Predicted range** for reach and engagement (see 1.4).

### 1.4 Prediction model (two layers)
- **Layer 1, the crowd (AI):** turns the post into the scores above, plus reasons. It does not invent reach numbers.
- **Layer 2, the numbers (one per user):** combines the user's own baseline reach with the Layer 1 scores, timing and format to produce a range such as "2,900–4,600, most likely 3,800".
- **Calibration adjusts Layer 2** after every result. This is what "the crowd learns" means technically.

### 1.5 Suggestions
- Rewrite the opening, move the result to the first line, cut a line, tighten the call to action.
- Tags: which help and which do nothing.
- Each suggestion shows the predicted change, and the user approves every one. The user's voice is kept.
- **Best time:** from the audience's location by default; refined from the user's own follower activity once there is enough data.

### 1.6 Post or schedule
- Through a unified posting service (such as Ayrshare) until direct LinkedIn approval comes through.
- Record exactly what was posted and when, including which suggestions were accepted.

### 1.7 Results collection
- Automatic pulls at 24 h, 72 h and 7 days: impressions, reach, reactions, comments.
- **Fallback:** if the API cannot return results for personal profiles, the user can enter results by hand or upload LinkedIn's own analytics export.

### 1.8 Cold start: history import
- On sign-up, import the last 20–50 posts with their results, so the crowd starts calibrated.
- Same fallback as above if the API doesn't provide history.
- If history is thin, start from patterns of similar users.

### 1.9 Prediction vs actual, and the scoreboard
- **Post card:** "We predicted 3,800 (2,900–4,600). You got 4,650."
- **Accuracy scoreboard,** using two measures so neither can be gamed:
  - **Hit rate:** the share of posts whose actual result landed inside the predicted range.
  - **Typical error:** the median percentage gap between the most-likely prediction and the actual result.
- **Comparison with the user's own baseline:** how Dry Run's error compares with simply predicting "your average post" (the median of the last N posts). Dry Run has to beat this to be worth paying for.
- Trend over time: "84% accurate, up from 61% in your first month."

### 1.10 Measuring whether suggestions work
- A suggestion's predicted gain describes a version that was never posted, so it can't be checked directly.
- Instead, compare the actual results of posts that took suggestions with posts that didn't, for each user and across all users.

### POC success test
- After about 10 posts per user, typical error is clearly lower than at the start **and** lower than the user's own baseline.

---

## Phase 2: video

The aim is **not** a full video editor. It's a video crowd test, chat-driven fixes and light editing. Heavier work is sent out to existing editors.

### 2.1 Video understanding
- Speech transcript with word-level timestamps.
- Detection of scene cuts and silences.
- Frames sampled for the AI model to look at (it reads images, not raw video).

### 2.2 Video crowd test
- **Drop-off second by second:** "Viewers drop at 0:04, while you're still introducing yourself."
- **Opening check:** a score for the first 1–3 seconds, with the reason.
- Likely comments tied to timestamps.
- Predicted retention, for example "38% still watching at 0:10", alongside predicted views and engagement.

### 2.3 Chat editing → editable skeleton
- The user types instructions such as "cut 0:02 to 0:06, add a crossfade, put the text 'I got hired' at 0:01, add upbeat music".
- The AI returns an **edit plan**: a structured list of clips, transitions, text, audio and captions with timings. This is the skeleton.
- Crowd findings come with a one-click fix that writes into the same edit plan ("Cut the intro and open with the result").
- The user then adjusts the plan on the timeline or keeps chatting ("make the text bigger", "shorten the intro").
- After any change, the crowd test runs again to show the predicted effect.

Example edit plan (simplified):
```json
{
  "format": "9:16",
  "clips": [
    { "source": "upload-1", "in": 6.0, "out": 14.5 },
    { "source": "upload-1", "in": 0.0, "out": 2.0, "transitionIn": { "type": "crossfade", "duration": 0.4 } }
  ],
  "text": [{ "content": "I got hired", "start": 0.2, "end": 2.5, "position": "top-safe", "style": "bold" }],
  "audio": [{ "track": "library:upbeat-03", "start": 0, "volume": 0.3, "duckUnderSpeech": true }],
  "captions": { "enabled": true, "style": "word-highlight" }
}
```

### 2.4 Light editing tools
- **Timeline** with trims, splits and reordering of clips.
- **Transitions:** cut, crossfade, fade, slide and zoom.
- **Text overlays:** position, style and timing.
- **Audio:** a royalty-free music library, voice volume, and music lowered automatically under speech.
- **Auto-captions:** styled and editable, since most people watch on mute.
- **Silence and filler-word removal** ("um", "uh", long pauses), each removal reviewable.

### 2.5 Platform versions
- **Reframe automatically** to 9:16, 1:1 and 16:9 from one video, keeping the speaker in frame.
- **Safe-zone preview** for each platform, showing where TikTok, Reels and Shorts buttons and captions will cover the frame. Text placed underneath them gets a warning.
- A caption and description written natively for each platform.

### 2.6 Short clips from long videos
- Split a long video (podcast, talk, webinar) into several short candidates.
- The crowd tests each candidate, and the user picks which ones to post.

### 2.7 Cover image and thumbnail
- Suggest cover frames, and have the crowd pick the strongest for the audience.

### 2.8 Export
- Export the edit plan in a standard format that pro editors can open (for example FCPXML or EDL for Premiere and DaVinci Resolve; CapCut support to be checked).
- Export the rendered video file for posting elsewhere ("test only" use).

### 2.9 Learning from retention
- Pull real retention where platforms provide it: the YouTube retention curve and Instagram Reels average watch time. How much retention detail TikTok's API provides needs checking.
- Compare predicted with actual retention, and calibrate Layer 2 on it. This is a richer signal than likes and should make the crowd learn faster.
- Scoreboard line: "We predicted 38% at 0:10. Actual: 41%."

### 2.10 Rendering
- Server-side rendering (Remotion fits this React/Next.js stack and needs a company license above a small team size; ffmpeg is the alternative).
- Quick low-resolution previews while editing; full quality on export or publish.

### Not planned for video
- A full professional editor (multi-track compositing, keyframe animation, colour grading).
- Platforms' trending sounds (generally not available through their APIs, and licensing is unclear).
- AI voice cloning and dubbing, and AI-generated footage. These are commodity features with higher risk of misuse.

### Phase 2 success test
- The video crowd's predicted retention gets closer to the real curve faster than the text crowd's predictions improved.
- Posts using crowd fixes keep viewers longer than posts that don't.

---

## Phase 3: expansion
- More platforms: Instagram feed, X, Threads, Facebook, Pinterest, Bluesky, Google Business Profile.
- Team and agency plans: several brands, separate crowds, client reports.
- Anonymous patterns across all users, from performance data only, to help with cold start.

---

## How it's built (overview)

| Part | Phase | Notes |
|---|---|---|
| Composer and previews | 1 | Next.js web app |
| Crowd engine (Layer 1) | 1 | Claude API: personas, drop-off, comments, scores |
| Prediction and calibration (Layer 2) | 1 | Per-user statistical model, updated after each result |
| Scheduler and posting | 1 | Unified posting service first, then direct APIs |
| Results collector | 1 | Scheduled jobs at 24 h, 72 h and 7 days; manual entry or export upload as fallback |
| Scoreboard | 1 | Hit rate, typical error, comparison with baseline |
| Video analysis | 2 | Transcription, scene and silence detection, sampled frames |
| Edit plan and chat editing | 2 | AI produces and edits the structured plan |
| Timeline editor | 2 | Light editing on top of the edit plan |
| Renderer | 2 | Remotion or ffmpeg on servers |
| Retention collector | 2 | Retention data from each platform API, where available |

---

## Risks added by video

| Risk | Why it matters | How to handle it |
|---|---|---|
| Compared with free editors (CapCut) | Users judge editing quality against free tools | Lead with the crowd test and fixes; keep editing light; export to pro editors |
| Rendering and storage costs | Video files are large and rendering uses a lot of computing | Low-resolution previews; render only on export; limits on the free tier |
| Timeline UI takes a long time to build | A good timeline takes months to make | Start with chat plus a simple timeline; push heavy edits to export |
| Music licensing | Copyright strikes and muted posts | Royalty-free library only |
| Retention data varies by platform | Calibration quality differs between platforms | Start with YouTube and Reels; check TikTok |
| Change of audience | Job seekers rarely post video; creators do | Phase 2 targets creators and small businesses |

---

## How we'd know it works
- Typical prediction error per user, falling over time and below the user's own baseline.
- Hit rate of predicted ranges.
- Share of suggestions and fixes accepted.
- Results of posts with fixes vs without.
- Posts made through Dry Run per user per week.
- Users who stay past 30 and 90 days.
- *(Phase 2)* Gap between predicted and actual retention, and the share of videos edited in Dry Run vs only tested.

---

## Open questions
- Which audience first: job seekers or consultants?
- Unified posting service or direct APIs from day one?
- Can the LinkedIn API or Ayrshare return historical results for personal profiles?
- Pricing compared with FeedHive, Buffer and Taplio, and whether video is a higher tier.
- Whether to offer "test only" (no posting) as the free entry point.
- *(Phase 2)* Remotion or ffmpeg for rendering; how much retention detail TikTok's API exposes; whether CapCut can import an edit plan.
