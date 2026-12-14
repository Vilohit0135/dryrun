// Simulated real-world results, used only where real results don't exist yet:
// the example creator's made-up history, and the demo LinkedIn connection.
// The "true audience" differs from the model's generic starting point on
// purpose (it rewards openings more, and reaches further), so you can watch
// calibration close the gap. Every simulated result is labeled as simulated.

import { contentEffect, timingEffect, type Timing } from "./model";
import type { PostResult, Scores } from "./types";

export function seeded(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Normal(0,1) from a uniform source */
function gaussian(rand: () => number) {
  const u = Math.max(rand(), 1e-9);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export const TRUE_AUDIENCE = {
  baseline: 1150,
  bias: 0.3,
  weights: { hook: 1.15, clarity: 0.05, fit: 0.2, credibility: 0.5, cta: 0.5 } as Scores,
  noise: 0.16,
};

/** 7-day reach the "real" audience gives a post. */
export function trueReach(scores: Scores, timing: Timing | undefined, seed: number, baseline = TRUE_AUDIENCE.baseline) {
  const rand = seeded(seed);
  const mu = Math.log(baseline) + TRUE_AUDIENCE.bias + contentEffect(scores, TRUE_AUDIENCE.weights) + timingEffect(timing);
  return Math.round(Math.exp(mu + TRUE_AUDIENCE.noise * gaussian(rand)));
}

/** Results at 24 h, 72 h and 7 days for a post whose 7-day reach is known. */
export function resultsFor(reach7d: number, scores: Scores, publishAt: Date, seed: number, simulated = true): PostResult[] {
  const rand = seeded(seed ^ 0x9e3779b9);
  const reactRate = 0.012 + 0.0015 * scores.hook + 0.001 * scores.cta;
  const commentRate = 0.0015 + 0.0006 * scores.cta;
  const at = (hours: number) => new Date(publishAt.getTime() + hours * 3600_000).toISOString();
  const mk = (checkpoint: PostResult["checkpoint"], share: number, hours: number): PostResult => {
    const impressions = Math.round(reach7d * share);
    return {
      checkpoint,
      impressions,
      reactions: Math.round(impressions * reactRate * (0.9 + 0.2 * rand())),
      comments: Math.round(impressions * commentRate * (0.8 + 0.4 * rand())),
      reposts: Math.round(impressions * 0.0012 * rand()),
      recordedAt: at(hours),
      simulated,
    };
  };
  return [mk("24h", 0.56, 24), mk("72h", 0.86, 72), mk("7d", 1, 168)];
}
