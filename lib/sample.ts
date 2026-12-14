// Made-up example data: Maya Okafor, a career coach in Austin.
// Her post history is invented; the scores, predictions and accuracy shown
// for it are computed by the real engine (lib/crowd.ts + lib/model.ts),
// back-testing each post using only the posts before it.

import { scorePost, simulateCrowd } from "./crowd";
import { accuracyOf, applyScoreChange, predict, replay, scoreboard, timingOf } from "./model";
import { hashString, resultsFor, trueReach } from "./simulate";
import type { ChannelId } from "./channels";
import type { PostRecord } from "./types";

export const SAMPLE_PERSON = {
  name: "Maya Okafor",
  firstName: "Maya",
  role: "Career coach for data analysts",
  city: "Austin, Texas",
  initials: "MO",
};

export const SAMPLE_AUDIENCES = [
  "Data analysts looking for their next role",
  "Recruiters and hiring managers in tech, Austin",
  "Career changers moving into data",
];

/** Posts Maya published before she started using Dry Run (imported on sign-up). */
const LINKEDIN_HISTORY: { text: string; day: number; hour: number }[] = [
  { text: "Excited to share that my coaching program is open for the fall.\nI'll be working with 12 analysts this round.\nDM me if you're interested.", day: 1, hour: 18 },
  { text: "Your resume has 6 seconds.\nThat's how long a recruiter spends on the first pass.\nPut your strongest number in the top third.", day: 2, hour: 8.2 },
  { text: "A thought on SQL interviews.\nMost people practise syntax.\nInterviewers are testing whether you ask what the data means.\nAsk one clarifying question before you write a line.", day: 4, hour: 12.3 },
  { text: "I'm so proud of my client Dev.\nAfter a long search he landed a role.\nHard work pays off!\n#success #motivation #career #growth #hiring", day: 6, hour: 10 },
  { text: "3 portfolio projects that got my clients interviews this year:\n1. A churn analysis with a clear recommendation\n2. A dashboard someone actually used\n3. A cleaned public dataset with a write-up\nWhich would you build first?", day: 2, hour: 8 },
  { text: "Happy Friday everyone!\nRemember to rest this weekend.\nThe job search is a marathon.", day: 5, hour: 16 },
  { text: "212 applications. 9 interviews. 2 offers.\nThat was my client Ana's search.\nThe change that mattered: every cover letter opened with a result.\nWhat's the one number you'd lead with?", day: 3, hour: 8.1 },
  { text: "It's been a while since I posted.\nLots going on.\nWill share more soon.", day: 0, hour: 21.5 },
  { text: "Stop writing 'responsible for' on your resume.\nWrite what changed because you were there.\n'Responsible for reporting' → 'Cut reporting time from 3 days to 4 hours'.\nWhat line would you rewrite?", day: 2, hour: 7.9 },
  { text: "I wanted to share some reflections on coaching after five years.\nIt has been a journey with many lessons and many people who taught me a lot about patience, about listening, about what it really takes to change careers in a field that moves this fast, and I am grateful for every one of them.\nThank you all.", day: 4, hour: 19 },
  { text: "Recruiters in Austin: what's the one thing that makes you open a junior analyst's portfolio?\nI'll share the answers with my group.", day: 2, hour: 8.5 },
  { text: "A hiring manager told me she rejects 80% of analyst applications in the first 10 seconds.\nThe reason was the same every time: no numbers.\nYour work moved something. Say what.", day: 3, hour: 8.3 },
  { text: "New blog post is up.\nLink in comments.\n#datascience #analytics #career #jobs #learning #tips", day: 1, hour: 13 },
  { text: "Two of my clients got offers this week.\nBoth rewrote their LinkedIn headline from a job title to a result.\nBefore: 'Data Analyst | SQL | Python'\nAfter: 'I help ops teams cut reporting time in half'\nTry it and tell me what you'd write.", day: 2, hour: 8.1 },
  { text: "Networking tip: don't ask for a job.\nAsk for 15 minutes about one problem their team has.\nPeople love talking about their problems.", day: 4, hour: 12 },
  { text: "Thrilled to announce I'm speaking at a local meetup next month!\nMore details to come.", day: 6, hour: 9 },
  { text: "The take-home assignment that got my client hired:\nShe answered the question in the first slide.\nThen showed the work.\nMost candidates do the opposite.\nWhich order do you use?", day: 2, hour: 8.2 },
  { text: "47 applications, 0 callbacks.\nThen we changed one thing: she applied to 10 roles with a tailored first line instead of 50 generic ones.\n4 callbacks in two weeks.\nQuality beats volume. What's your ratio?", day: 3, hour: 7.8 },
  { text: "Some personal news.\nI'm taking a short break over the holidays.\nSee you in January.", day: 5, hour: 17 },
  { text: "Salary negotiation for analysts, in one line:\nName the range after they've said they want you, not before.\nWhat's the best negotiation advice you've had?", day: 2, hour: 8.4 },
];

/** Dry Run went live for Maya after her imported history. These posts were predicted before publishing. */
const LINKEDIN_LIVE: { text: string; day: number; hour: number }[] = [
  { text: "Your first 90 days as an analyst, in 3 numbers:\n10 stakeholders met\n3 recurring reports understood\n1 small win shipped\nWhat would you add?", day: 2, hour: 8.1 },
  { text: "The interview question that trips up most analysts: 'Tell me about a time your analysis was wrong.'\nHave a real answer ready, with what you changed after.\nWhat's yours?", day: 4, hour: 8.3 },
  { text: "9 of 14 people in my group got interviews in three weeks.\nThe only change: every cover letter opened with one result.\nNot a story. A number.\nWhat's the number you'd lead with?", day: 2, hour: 8.1 },
  { text: "Career changers: you already have analyst experience.\nThe teacher who tracked test scores. The nurse who audited shift data.\nName it in the first line of your resume.\nWhat did you measure in your last job?", day: 3, hour: 8 },
];

const WEEK = 7 * 24 * 3600_000;
const START = Date.UTC(2026, 8, 14, 0, 0, 0); // Monday 14 September 2026

function dateFor(index: number, day: number, hour: number) {
  // two posts a week; slot into the right weekday and hour
  const week = Math.floor(index / 2);
  const base = new Date(START + week * WEEK);
  const d = new Date(base);
  d.setUTCDate(base.getUTCDate() + ((day + 6) % 7)); // START is Monday
  d.setUTCHours(Math.floor(hour), Math.round((hour % 1) * 60), 0, 0);
  // Store as a local wall time in the audience's zone: we treat UTC fields as local
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes());
}

function buildLinkedIn(): PostRecord[] {
  const audience = SAMPLE_AUDIENCES[0];
  const all = [...LINKEDIN_HISTORY.map((p) => ({ ...p, live: false })), ...LINKEDIN_LIVE.map((p) => ({ ...p, live: true }))];
  const posts: PostRecord[] = [];
  all.forEach((p, i) => {
    const when = dateFor(i, p.day, p.hour);
    const scores = scorePost(p.text, audience);
    const seed = hashString(p.text);
    const reach = trueReach(scores, timingOf(when), seed);
    const record: PostRecord = {
      id: `li-${i + 1}`,
      text: p.text,
      audience,
      createdAt: when.toISOString(),
      publishAt: when.toISOString(),
      status: p.live ? "posted" : "history",
      scores,
      crowdSource: "demo",
      results: resultsFor(reach, scores, when, seed, false),
      demo: true,
    };
    if (p.live) {
      // predicted at the time, from only the posts before it
      const before = replay(posts);
      record.prediction = predict(scores, before.state, before.baseline, timingOf(when));
    }
    posts.push(record);
  });
  return posts;
}

export const SAMPLE_LINKEDIN_POSTS: PostRecord[] = buildLinkedIn();

export const SAMPLE_DRAFT = `Some news from my coaching group this month.
After six weeks of rewriting resumes together, we tried something different.
I asked each person to open their cover letter with one result.
Of 14 people, 9 got interviews within three weeks.
The difference wasn't the resume. It was the first sentence.
If you're applying right now, lead with a number you moved.
#careeradvice #jobsearch #motivation #success #hiring`;

/** Everything the pitch and the example dashboard show about Maya's LinkedIn, computed once. */
export function linkedInExample() {
  const { state, baseline, scored } = replay(SAMPLE_LINKEDIN_POSTS);
  const board = scoreboard(scored);
  const draftWhen = new Date(2026, 11, 15, 8, 10); // Tuesday 8:10 am
  const crowd = simulateCrowd(SAMPLE_DRAFT, SAMPLE_AUDIENCES[0]);
  const before = predict(crowd.scores, state, baseline, timingOf(draftWhen));
  const opening = crowd.suggestions.find((s) => s.kind === "opening");
  const after = opening ? predict(applyScoreChange(crowd.scores, opening.scoreChange), state, baseline, timingOf(draftWhen)) : before;
  return { state, baseline, scored, board, crowd, before, after, opening, draftWhen };
}

/* ---------- Other channels: UI previews with made-up numbers ---------- */

export type ChannelSample = {
  handle: string;
  followers: number;
  followerChange: number;
  posts: { title: string; when: string; predicted: number; actual: number; low: number; high: number; kind: string }[];
  upcoming: { title: string; when: string; predicted: number }[];
  accuracy: number;
  accuracyStart: number;
  retention?: { at: number; pct: number }[];
};

function channelPosts(id: ChannelId, titles: string[], baseline: number, kind: string): ChannelSample["posts"] {
  const records: PostRecord[] = titles.map((t, i) => {
    const when = dateFor(i + 12, i % 2 ? 4 : 2, 18 + (i % 3));
    const scores = scorePost(t, SAMPLE_AUDIENCES[0]);
    const seed = hashString(`${id}:${t}`);
    const reach = trueReach(scores, timingOf(when), seed, baseline);
    return {
      id: `${id}-${i}`,
      text: t,
      audience: SAMPLE_AUDIENCES[0],
      createdAt: when.toISOString(),
      publishAt: when.toISOString(),
      status: "posted",
      scores,
      results: resultsFor(reach, scores, when, seed, false),
    };
  });
  const { scored } = replay(records);
  return scored.map((s, i) => ({
    title: titles[i],
    when: s.label,
    predicted: s.predicted,
    actual: s.actual,
    low: s.low,
    high: s.high,
    kind,
  }));
}

function sampleFor(id: ChannelId, handle: string, followers: number, change: number, titles: string[], baseline: number, kind: string, upcoming: ChannelSample["upcoming"], retention?: ChannelSample["retention"]): ChannelSample {
  const posts = channelPosts(id, titles, baseline, kind);
  const acc = posts.map((p) => accuracyOf(p.predicted, p.actual));
  const med = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b);
    return s.length ? s[Math.floor(s.length / 2)] : 0;
  };
  return {
    handle,
    followers,
    followerChange: change,
    posts: posts.slice(-6).reverse(),
    upcoming,
    accuracy: med(acc.slice(-5)),
    accuracyStart: med(acc.slice(0, 5)),
    retention,
  };
}

const RETENTION_RESUME = [100, 97, 90, 64, 58, 55, 53, 51, 49, 47, 46, 45, 44, 42, 41, 40].map((pct, i) => ({ at: i * 2, pct }));

export const CHANNEL_SAMPLES: Partial<Record<ChannelId, ChannelSample>> = {
  instagram: sampleFor(
    "instagram",
    "@maya.coaches.data",
    8420,
    312,
    [
      "Resume before and after: 3 lines that changed",
      "POV: your first SQL interview question",
      "What recruiters see in 6 seconds",
      "Day in the life of a data analyst",
      "3 portfolio projects that get interviews",
      "Salary negotiation script, 15 seconds",
      "The one line to cut from every resume",
      "Career change into data: 5 steps",
      "Cover letter opener that got 9 interviews",
      "Mock interview: tell me about a time you were wrong",
    ],
    2400,
    "Reel",
    [
      { title: "Your LinkedIn headline, rewritten live", when: "Thu 6:30 pm", predicted: 3200 },
      { title: "3 numbers for your first 90 days", when: "Sat 10:00 am", predicted: 2100 },
    ],
    RETENTION_RESUME,
  ),
  tiktok: sampleFor(
    "tiktok",
    "@mayaokafor.data",
    21600,
    1870,
    [
      "Resume teardown in 30 seconds",
      "Recruiter reacts to analyst resumes",
      "Stop saying 'responsible for'",
      "The SQL question everyone gets wrong",
      "I got 9 of 14 clients interviews. Here's how",
      "Salary range: when to say it",
      "Career change into data at 35",
      "Your portfolio needs only 3 projects",
      "What 212 applications taught my client",
      "Take-home tips in 20 seconds",
    ],
    6800,
    "Video",
    [
      { title: "Resume teardown #14: marketing to data", when: "Wed 7:30 pm", predicted: 9400 },
      { title: "One interview question, three answers", when: "Fri 7:00 pm", predicted: 7100 },
    ],
    RETENTION_RESUME,
  ),
  youtube: sampleFor(
    "youtube",
    "Maya Okafor, Data Careers",
    5310,
    140,
    [
      "Resume teardown in 30 seconds",
      "SQL interview: the clarifying question",
      "Portfolio projects that get interviews",
      "How to answer 'tell me about yourself'",
      "Career change into data: honest timeline",
      "Negotiating your first analyst offer",
      "LinkedIn headline rewrite, live",
      "What a hiring manager rejects in 10 seconds",
    ],
    1900,
    "Short",
    [{ title: "Resume teardown #14: marketing to data", when: "Wed 7:30 pm", predicted: 2600 }],
    RETENTION_RESUME,
  ),
  x: sampleFor(
    "x",
    "@mayaokafor",
    2980,
    45,
    [
      "Your resume has 6 seconds. Put your best number in the top third.",
      "Analysts: ask one clarifying question before writing any SQL.",
      "212 applications, 9 interviews, 2 offers. The change: lead with a result.",
      "Stop writing 'responsible for'. Write what changed.",
      "Career changers already have analyst experience. Name it.",
      "Quality beats volume: 10 tailored applications > 50 generic ones.",
      "Negotiation rule: range after they want you, not before.",
      "The take-home that got my client hired answered the question on slide one.",
    ],
    700,
    "Post",
    [{ title: "Thread: 5 resume lines I'd cut today", when: "Tue 8:00 am", predicted: 1100 }],
  ),
  facebook: sampleFor(
    "facebook",
    "Maya Okafor Coaching",
    1240,
    38,
    [
      "Free resume review night at the Austin public library, Thursday 6 pm",
      "Client win: from retail manager to data analyst in 7 months",
      "Three questions to ask before accepting an analyst offer",
      "Group coaching starts in January. Four seats left.",
      "What a hiring manager told me about career changers",
      "Your LinkedIn photo matters less than your first line",
    ],
    420,
    "Post",
    [{ title: "January group coaching: last call", when: "Sat 9:00 am", predicted: 610 }],
  ),
};

/** The video studio's example clip and the edit plan the chat would produce. */
export const SAMPLE_CLIP = {
  title: "Resume teardown in 30 seconds",
  duration: 30,
  transcript: [
    { from: 0, to: 2, text: "Hey everyone, it's Maya." },
    { from: 2, to: 6, text: "So today I wanted to talk a little bit about resumes, which I get asked about a lot." },
    { from: 6, to: 11, text: "This resume got zero callbacks. Look at the top third." },
    { from: 11, to: 18, text: "'Responsible for reporting.' Responsible how? What changed?" },
    { from: 18, to: 25, text: "Rewrite: 'Cut reporting time from 3 days to 4 hours.' Same job. Now it's a result." },
    { from: 25, to: 30, text: "Rewrite one line today and send me the before and after." },
  ],
  editPlan: {
    format: "9:16",
    clips: [
      { source: "upload-1", in: 0.0, out: 2.0 },
      { source: "upload-1", in: 6.0, out: 30.0, transitionIn: { type: "crossfade", duration: 0.4 } },
    ],
    text: [{ content: "0 callbacks → 3 interviews", start: 0.2, end: 2.6, position: "top-safe", style: "bold" }],
    audio: [{ track: "library:upbeat-03", start: 0, volume: 0.25, duckUnderSpeech: true }],
    captions: { enabled: true, style: "word-highlight" },
  },
  request:
    "Cut from 0:02 to 0:06 with a smooth transition, put “0 callbacks → 3 interviews” on screen for the first two seconds, add quiet upbeat music under my voice, and turn on captions.",
};
