// The numbers layer. The crowd (AI or offline) explains a post and scores it;
// this per-user model turns those scores into a reach range, and every real
// result recalibrates it. Plain code, no AI: every number here is checkable.
//
//   log(reach) = log(your baseline) + bias + Σ weight_k × (score_k − 5) / 5 + timing
//
// - baseline: the median reach of your recent posts (the bar to beat)
// - bias, weights: learned from the gap between prediction and reality
// - range: ± 1.28 σ, where σ shrinks as the model sees more of your results

import { SCORE_KEYS, type ModelState, type PostRecord, type Prediction, type Scoreboard, type ScoredPost, type Scores } from "./types";

export const DEFAULT_WEIGHTS: Scores = { hook: 0.5, clarity: 0.15, fit: 0.3, credibility: 0.2, cta: 0.15 };
/** Used until a user has any results of their own */
export const DEFAULT_BASELINE = 800;

const PRIOR_SIGMA = 0.6;
const PRIOR_K = 3;
const BIAS_RATE = 0.3;
const WEIGHT_RATE = 0.25;
const Z80 = 1.28; // 80% range

export function newModel(): ModelState {
  return { bias: 0, weights: { ...DEFAULT_WEIGHTS }, sigma: PRIOR_SIGMA, n: 0, sumSq: 0 };
}

const centered = (s: Scores): Scores => ({
  hook: (s.hook - 5) / 5,
  clarity: (s.clarity - 5) / 5,
  fit: (s.fit - 5) / 5,
  credibility: (s.credibility - 5) / 5,
  cta: (s.cta - 5) / 5,
});

export function contentEffect(scores: Scores, weights: Scores): number {
  const x = centered(scores);
  return SCORE_KEYS.reduce((sum, k) => sum + weights[k] * x[k], 0);
}

export type Timing = { day: number; hour: number }; // day 0 = Sunday, local to the audience

export function timingOf(date: Date): Timing {
  return { day: date.getDay(), hour: date.getHours() + date.getMinutes() / 60 };
}

/** Weekday mornings help professional feeds; late nights and weekends cost reach. */
export function timingEffect(t?: Timing): number {
  if (!t) return 0;
  let e = 0;
  if (t.day === 0 || t.day === 6) e -= 0.25;
  else if (t.day >= 2 && t.day <= 4) e += 0.07;
  if (t.hour >= 7 && t.hour < 10) e += 0.1;
  else if (t.hour >= 11.5 && t.hour < 13.5) e += 0.03;
  else if (t.hour >= 21 || t.hour < 6) e -= 0.2;
  return e;
}

function sigmaOf(state: ModelState) {
  return Math.sqrt((PRIOR_SIGMA ** 2 * PRIOR_K + state.sumSq) / (PRIOR_K + state.n));
}

/** Round to a figure that doesn't pretend to more precision than it has. */
export function roundReach(v: number) {
  if (v < 100) return Math.round(v / 5) * 5;
  if (v < 1000) return Math.round(v / 10) * 10;
  if (v < 10000) return Math.round(v / 50) * 50;
  return Math.round(v / 500) * 500;
}

export function predict(scores: Scores, state: ModelState, baseline: number, timing?: Timing): Prediction {
  const ce = contentEffect(scores, state.weights);
  const te = timingEffect(timing);
  const mu = Math.log(baseline) + state.bias + ce + te;
  const sigma = sigmaOf(state);
  const x = centered(scores);
  const factors = [
    ...SCORE_KEYS.map((k) => ({ label: k, effect: Math.exp(state.weights[k] * x[k]) - 1 })),
    { label: "timing", effect: Math.exp(te) - 1 },
    { label: "your history", effect: Math.exp(state.bias) - 1 },
  ];
  return {
    likely: roundReach(Math.exp(mu)),
    low: roundReach(Math.exp(mu - Z80 * sigma)),
    high: roundReach(Math.exp(mu + Z80 * sigma)),
    baseline: roundReach(baseline),
    factors,
  };
}

/** Learn from one real result. */
export function calibrate(state: ModelState, scores: Scores, baseline: number, actual: number, timing?: Timing): ModelState {
  const predicted = Math.log(baseline) + state.bias + contentEffect(scores, state.weights) + timingEffect(timing);
  const r = Math.log(Math.max(actual, 1)) - predicted;
  const x = centered(scores);
  const weights = { ...state.weights };
  for (const k of SCORE_KEYS) weights[k] = Math.max(0, Math.min(1.4, weights[k] + WEIGHT_RATE * r * x[k]));
  const next: ModelState = {
    bias: state.bias + BIAS_RATE * r,
    weights,
    sigma: state.sigma,
    n: state.n + 1,
    sumSq: state.sumSq + r * r,
  };
  next.sigma = sigmaOf(next);
  return next;
}

export function median(xs: number[]): number {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** The best result we have for a post: 7 days, else 72 hours, else 24 hours. */
export function finalReach(post: Pick<PostRecord, "results">): number | undefined {
  for (const c of ["7d", "72h", "24h"] as const) {
    const r = post.results.find((x) => x.checkpoint === c);
    if (r) return r.impressions;
  }
  return undefined;
}

/** Your average post: median reach of your last 20 posts with results. */
export function baselineFrom(actuals: number[]): number {
  return actuals.length ? Math.round(median(actuals.slice(-20))) : DEFAULT_BASELINE;
}

/** Accuracy of one prediction: the smaller of predicted and actual over the larger. 100 = exact. */
export function accuracyOf(predicted: number, actual: number) {
  if (predicted <= 0 || actual <= 0) return 0;
  return Math.round((100 * Math.min(predicted, actual)) / Math.max(predicted, actual));
}

/**
 * Walk a user's posts in order. Posts predicted live keep the prediction they
 * were given at the time; imported history is back-tested (predicted from only
 * what came before it). Each result then calibrates the model.
 */
export function replay(posts: PostRecord[]): { state: ModelState; baseline: number; scored: ScoredPost[] } {
  const ordered = [...posts].sort((a, b) => a.publishAt.localeCompare(b.publishAt));
  let state = newModel();
  const actuals: number[] = [];
  const scored: ScoredPost[] = [];
  ordered.forEach((p) => {
    const actual = finalReach(p);
    if (actual === undefined) return;
    const baseline = baselineFrom(actuals);
    const timing = timingOf(new Date(p.publishAt));
    const pred = p.prediction ?? predict(p.scores, state, baseline, timing);
    scored.push({
      id: p.id,
      label: new Date(p.publishAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      predicted: pred.likely,
      low: pred.low,
      high: pred.high,
      actual,
      baseline: pred.baseline,
      accuracy: accuracyOf(pred.likely, actual),
      baselineAccuracy: accuracyOf(pred.baseline, actual),
      inRange: actual >= pred.low && actual <= pred.high,
    });
    state = calibrate(state, p.scores, baseline, actual, timing);
    actuals.push(actual);
  });
  return { state, baseline: baselineFrom(actuals), scored };
}

export function scoreboard(scored: ScoredPost[], window = 8): Scoreboard {
  if (!scored.length) return { posts: [], accuracy: null, firstAccuracy: null, baselineAccuracy: null, hitRate: null, trend: [] };
  const recent = scored.slice(-window);
  const first = scored.slice(0, window);
  // Same window as the headline numbers, so the line starts at "when you started" and ends at "now".
  const start = scored.length >= window ? window - 1 : 0;
  const trend = scored.slice(start).map((_, j) => {
    const i = start + j;
    const w = scored.slice(Math.max(0, i - window + 1), i + 1);
    return { label: `Post ${i + 1}`, value: Math.round(median(w.map((s) => s.accuracy))) };
  });
  return {
    posts: scored,
    accuracy: Math.round(median(recent.map((s) => s.accuracy))),
    firstAccuracy: scored.length >= window * 2 ? Math.round(median(first.map((s) => s.accuracy))) : null,
    baselineAccuracy: Math.round(median(recent.map((s) => s.baselineAccuracy))),
    hitRate: Math.round((100 * recent.filter((s) => s.inRange).length) / recent.length),
    trend,
  };
}

/** Apply a suggestion's expected score change. */
export function applyScoreChange(scores: Scores, change: Partial<Scores>): Scores {
  const out = { ...scores };
  for (const k of SCORE_KEYS) if (change[k]) out[k] = Math.max(0, Math.min(10, out[k] + (change[k] ?? 0)));
  return out;
}
