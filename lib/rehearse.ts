// Server-only: the live loop. Publish (or schedule) through LinkedIn, record
// results, and replay the session's posts to calibrate its model.

import { LinkedInError, createPost } from "./linkedin";
import { finalReach, replay, scoreboard } from "./model";
import { hashString, resultsFor, trueReach } from "./simulate";
import { scorePost } from "./crowd";
import { timingOf } from "./model";
import type { Session } from "./store";
import type { ModelState, PostRecord, PostResult, ResultCheckpoint, Scoreboard } from "./types";

export type ClientConnection = { kind: "linkedin" | "demo"; name: string; picture?: string; email?: string; expiresAt?: string; expired?: boolean } | null;

export type RehearseState = {
  connection: ClientConnection;
  headline: string;
  audiences: string[];
  posts: PostRecord[];
  model: { state: ModelState; baseline: number };
  board: Scoreboard;
  config: { linkedin: boolean; claude: boolean };
};

export function toClient(s: Session, now: Date, config: RehearseState["config"]): RehearseState {
  const c = s.connection;
  const { state, baseline, scored } = replay(s.posts);
  return {
    connection: !c
      ? null
      : c.kind === "demo"
        ? { kind: "demo", name: c.name }
        : { kind: "linkedin", name: c.name, picture: c.picture, email: c.email, expiresAt: c.expiresAt, expired: new Date(c.expiresAt) <= now },
    headline: s.headline ?? "",
    audiences: s.audiences,
    posts: [...s.posts].sort((a, b) => b.publishAt.localeCompare(a.publishAt)),
    model: { state, baseline },
    board: scoreboard(scored),
    config,
  };
}

/** Send one post out through the session's connection. Mutates the post. */
export async function publish(s: Session, post: PostRecord, now: Date) {
  const c = s.connection;
  if (!c) {
    post.status = "failed";
    post.error = "No account is connected.";
    return;
  }
  if (c.kind === "demo") {
    post.status = "posted";
    post.demo = true;
    post.publishAt = now.toISOString();
    return;
  }
  if (new Date(c.expiresAt) <= now) {
    post.status = "failed";
    post.error = "Your LinkedIn sign-in expired. Connect again, then retry.";
    return;
  }
  try {
    const { urn, url } = await createPost(c.accessToken, c.sub, post.text);
    post.status = "posted";
    post.linkedinUrn = urn;
    post.linkedinUrl = url;
    post.publishAt = now.toISOString();
    post.error = undefined;
  } catch (e) {
    post.status = "failed";
    post.error = e instanceof LinkedInError ? e.message : "LinkedIn couldn't be reached. Try again.";
  }
}

/** Publish every scheduled post whose time has come. Returns how many went out. */
export async function publishDue(s: Session, now: Date): Promise<number> {
  let n = 0;
  for (const p of s.posts) {
    if (p.status === "scheduled" && new Date(p.publishAt) <= now) {
      await publish(s, p, now);
      n++;
    }
  }
  return n;
}

const CHECKPOINTS: ResultCheckpoint[] = ["24h", "72h", "7d"];

export function isCheckpoint(v: unknown): v is ResultCheckpoint {
  return typeof v === "string" && (CHECKPOINTS as string[]).includes(v);
}

export function recordResult(post: PostRecord, r: Omit<PostResult, "recordedAt">, now: Date) {
  post.results = post.results.filter((x) => x.checkpoint !== r.checkpoint);
  post.results.push({ ...r, recordedAt: now.toISOString() });
  post.results.sort((a, b) => CHECKPOINTS.indexOf(a.checkpoint) - CHECKPOINTS.indexOf(b.checkpoint));
}

/** Demo connection only: what an audience like the example's might have done. */
export function simulateResults(post: PostRecord) {
  const seed = hashString(post.id + post.text);
  const when = new Date(post.publishAt);
  const reach = trueReach(post.scores, timingOf(when), seed);
  post.results = resultsFor(reach, post.scores, when, seed, true);
}

/**
 * Import past posts so the first prediction isn't a cold guess. Each line:
 * date, impressions, the post's first line (or the whole post, quoted).
 */
export function parseHistory(csv: string, audience: string, now: Date): { posts: PostRecord[]; skipped: number } {
  const posts: PostRecord[] = [];
  let skipped = 0;
  for (const raw of csv.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || /^date\s*,/i.test(line)) continue;
    const m = line.match(/^([^,]+),\s*"?(\d{1,3}(?:,\d{3})+|\d+)"?\s*,\s*(.+)$/);
    const date = m ? new Date(m[1].trim()) : null;
    const impressions = m ? Number(m[2].replace(/,/g, "")) : NaN;
    if (!m || !date || Number.isNaN(date.getTime()) || !(impressions > 0) || date > now) {
      skipped++;
      continue;
    }
    const text = m[3].trim().replace(/^"([\s\S]*)"$/, "$1").replace(/""/g, '"');
    const at = date.toISOString();
    posts.push({
      id: `h-${hashString(at + text).toString(36)}`,
      text,
      audience,
      createdAt: now.toISOString(),
      publishAt: at,
      status: "history",
      scores: scorePost(text, audience),
      results: [{ checkpoint: "7d", impressions: Math.round(impressions), reactions: 0, comments: 0, reposts: 0, recordedAt: now.toISOString() }],
    });
  }
  return { posts, skipped };
}

/** Demo connection only: twelve weeks of plausible past posts. */
export function demoHistory(audience: string, now: Date): PostRecord[] {
  const lines = [
    "Three things I learned shipping my first dashboard to 200 people.",
    "Hot take: most resumes bury the result.",
    "We cut our weekly report from 3 days to 4 hours. Here's the query.",
    "Some personal news: I'm starting a new role next month.",
    "The question I ask in every interview, and why.",
    "Excited to share that our team hit a milestone this quarter!",
    "One chart that changed how our team plans the week.",
    "If you're hiring analysts: here's what I look for in a take-home.",
    "I asked 40 hiring managers what they read first. 31 said the same thing.",
    "Lessons from a failed A/B test.",
    "What I'd tell myself on day one as an analyst.",
    "My portfolio got 3 interviews after I cut it to 3 projects.",
  ];
  return lines.map((text, i) => {
    const at = new Date(now);
    at.setDate(at.getDate() - (lines.length - i) * 7);
    at.setHours(i % 3 === 0 ? 20 : 8, 15, 0, 0);
    const post: PostRecord = {
      id: `d-${i}-${hashString(text).toString(36)}`,
      text,
      audience,
      createdAt: now.toISOString(),
      publishAt: at.toISOString(),
      status: "history",
      scores: scorePost(text, audience),
      results: [],
      demo: true,
    };
    simulateResults(post);
    return post;
  });
}

export function hasResult(p: PostRecord) {
  return finalReach(p) !== undefined;
}
