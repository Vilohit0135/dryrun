// Shared types for the crowd engine, the prediction model and stored posts.

export type AiSource = "claude" | "demo";

/** The crowd's read of a post, each 0–10. These are the model's inputs. */
export type Scores = {
  hook: number; // does the first line earn the second?
  clarity: number; // is the point easy to follow?
  fit: number; // does it matter to this audience?
  credibility: number; // specifics, numbers, proof
  cta: number; // does it invite a response?
};

export const SCORE_KEYS = ["hook", "clarity", "fit", "credibility", "cta"] as const;
export type ScoreKey = (typeof SCORE_KEYS)[number];

export const SCORE_LABEL: Record<ScoreKey, string> = {
  hook: "Opening",
  clarity: "Clarity",
  fit: "Fit with audience",
  credibility: "Credibility",
  cta: "Invites a reply",
};

export type CrowdComment = {
  persona: string;
  text: string;
  tone: "positive" | "negative" | "question";
  /** 1-based line that prompted it */
  line: number;
};

export type Segment = { name: string; share: number; note: string };

export type Suggestion = {
  id: string;
  kind: "opening" | "cut" | "cta" | "tags" | "format";
  title: string;
  detail: string;
  /** the full post with this change applied, when the change is a rewrite */
  rewrite?: string;
  /** expected change in the crowd's scores if applied */
  scoreChange: Partial<Scores>;
};

export type TagVerdict = { tag: string; verdict: "helps" | "no effect" | "hurts"; reason: string };

export type BestTime = { day: string; time: string; timezone: string; reason: string };

export type CrowdResult = {
  source: AiSource;
  audience: string;
  platform: string;
  lines: string[];
  /** share of the crowd still reading at each line, 0–100, non-increasing */
  readThrough: number[];
  /** 1-based line where the biggest drop happens */
  dropLine: number;
  verdict: string;
  segments: Segment[];
  comments: CrowdComment[];
  scores: Scores;
  suggestions: Suggestion[];
  tags: TagVerdict[];
  bestTime: BestTime;
  notice?: string;
};

export type Prediction = {
  likely: number;
  low: number;
  high: number;
  /** what the user's average post gets: the bar Dry Run must beat */
  baseline: number;
  factors: { label: string; effect: number }[];
};

/** Per-user calibration. Starts generic; every real result moves it. */
export type ModelState = {
  bias: number; // log-scale offset learned from residuals
  weights: Scores; // how strongly each score moves reach for this audience
  sigma: number; // log-scale spread, sets the range width
  n: number; // results learned from
  sumSq: number; // running sum of squared residuals
};

export type ResultCheckpoint = "24h" | "72h" | "7d";

export type PostResult = {
  checkpoint: ResultCheckpoint;
  impressions: number;
  reactions: number;
  comments: number;
  reposts: number;
  recordedAt: string;
  simulated?: boolean;
};

export type PostStatus = "scheduled" | "posted" | "history" | "failed";

export type PostRecord = {
  id: string;
  text: string;
  audience: string;
  createdAt: string;
  /** when it went out (or will) */
  publishAt: string;
  status: PostStatus;
  scores: Scores;
  crowdSource?: AiSource;
  prediction?: Prediction;
  results: PostResult[];
  linkedinUrn?: string;
  linkedinUrl?: string;
  demo?: boolean;
  error?: string;
};

export type ScoredPost = {
  id: string;
  label: string;
  predicted: number;
  low: number;
  high: number;
  actual: number;
  baseline: number;
  accuracy: number; // 0–100
  baselineAccuracy: number; // 0–100
  inRange: boolean;
};

export type Scoreboard = {
  posts: ScoredPost[];
  /** median accuracy of the most recent posts */
  accuracy: number | null;
  firstAccuracy: number | null;
  baselineAccuracy: number | null;
  hitRate: number | null;
  trend: { label: string; value: number }[];
};
