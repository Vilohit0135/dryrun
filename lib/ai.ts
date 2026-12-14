// Server-only: the Claude crowd, with the offline crowd as its fallback so the POC always works.
// The rule: the AI reads, reacts and explains. Plain code (lib/model.ts) decides every reach number.
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import * as z from "zod/v4";
import { simulateCrowd, splitLines } from "./crowd";
import { SCORE_KEYS, type CrowdResult, type Scores } from "./types";

const MODEL = "claude-opus-5-5";

/** Claude is used when credentials are configured; otherwise the crowd runs offline in demo mode. */
export function claudeConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.DRYRUN_USE_CLAUDE === "1");
}

let client: Anthropic | null = null;
function getClient() {
  client ??= new Anthropic();
  return client;
}

const ScoreSchema = z.object({
  hook: z.number().describe("0–10: does the first line make this audience read the second?"),
  clarity: z.number().describe("0–10: is the point easy to follow on a phone?"),
  fit: z.number().describe("0–10: does this matter to this specific audience?"),
  credibility: z.number().describe("0–10: specifics, numbers, proof rather than claims"),
  cta: z.number().describe("0–10: does it invite a specific reply?"),
});

const CrowdSchema = z.object({
  readThrough: z
    .array(z.number())
    .describe("One entry per numbered line, in order: the percent of the crowd still reading at that line. The first is 100. Never increases."),
  verdict: z.string().describe("One plain sentence naming where and why the crowd stops, e.g. 'Recruiters stop reading at line 3, before they reach the result.'"),
  segments: z
    .array(z.object({ name: z.string(), share: z.number().describe("0–1; shares add up to 1"), note: z.string() }))
    .describe("2 to 4 groups that make up this crowd"),
  comments: z
    .array(
      z.object({
        persona: z.string().describe("Who says it, e.g. 'Tech recruiter, Series B startup'"),
        text: z.string().describe("The comment as they would write it"),
        tone: z.enum(["positive", "negative", "question"]),
        line: z.number().describe("The 1-based line that prompted it"),
      }),
    )
    .describe("3 or 4 likely comments, including at least one critical one if the post has a weakness"),
  scores: ScoreSchema,
  suggestions: z
    .array(
      z.object({
        kind: z.enum(["opening", "cut", "cta", "tags", "format"]),
        title: z.string().describe("Imperative, under 8 words"),
        detail: z.string().describe("Why, in one or two sentences, referring to the crowd's behaviour"),
        rewrite: z.string().nullable().describe("The whole post with only this change applied, in the author's voice. Null if not a text change."),
        scoreChange: ScoreSchema.describe("Expected change to each score if applied; 0 where it doesn't change"),
      }),
    )
    .describe("Up to 4 changes, most valuable first"),
  tags: z
    .array(z.object({ tag: z.string().describe("Without #"), verdict: z.enum(["helps", "no effect", "hurts"]), reason: z.string() }))
    .describe("A verdict for each hashtag in the post; empty if none"),
  bestTime: z.object({
    day: z.string(),
    time: z.string().describe("e.g. 8:10 am"),
    timezone: z.string().describe("The audience's time zone in words, e.g. 'Central time'"),
    reason: z.string(),
  }),
});

const SYSTEM = `You are Dry Run's crowd: about 500 people who match a target audience, reading one social media post in their feed before the author publishes it.

React the way this audience really would, not the way a writing teacher would:
- Most people decide by line 2 whether to keep reading. Generic openers ("Some personal news", "Excited to share") lose people; a concrete result or a sharp question keeps them.
- Readers drop off line by line. Be specific about where and why.
- Comments sound like real people of this audience, in their words, including the skeptical ones.

Rules you always follow:
- Never invent facts. Rewrites may only reorder, cut or rephrase what the author wrote, or add a closing question. Never add numbers, names, results or claims that aren't in the post.
- Keep the author's voice. Plain words, no buzzwords, no emoji unless the author uses them.
- Never promise virality or a guaranteed outcome.
- Don't give reach numbers. A separate model calibrated on the author's real results does that from your scores.`;

function clampScores(s: Scores): Scores {
  const out = { ...s };
  for (const k of SCORE_KEYS) out[k] = Math.round(Math.max(0, Math.min(10, Number(s[k]) || 0)) * 10) / 10;
  return out;
}

/** Make the read-through curve well-formed, whatever came back. */
function normalizeReadThrough(values: number[], n: number): number[] {
  const out: number[] = [];
  let prev = 100;
  for (let i = 0; i < n; i++) {
    const raw = i === 0 ? 100 : (values[i] ?? values[values.length - 1] ?? prev);
    const v = Math.round(Math.max(0, Math.min(prev, raw)));
    out.push(v);
    prev = v;
  }
  return out;
}

function biggestDrop(rt: number[]) {
  let at = 1;
  let worst = -1;
  for (let i = 1; i < rt.length; i++) {
    if (rt[i - 1] - rt[i] > worst) {
      worst = rt[i - 1] - rt[i];
      at = i + 1;
    }
  }
  return at;
}

export async function runCrowd(input: { text: string; audience: string; platform: string }, forceDemo = false): Promise<CrowdResult> {
  if (forceDemo || !claudeConfigured()) return simulateCrowd(input.text, input.audience, input.platform);

  const lines = splitLines(input.text);
  const numbered = lines.map((l, i) => `${i + 1}. ${l}`).join("\n");
  const res = await getClient().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Platform: ${input.platform}\nTarget audience: ${input.audience}\n\nThe post, one numbered line per line as it appears in the feed:\n${numbered}\n\nThe full post text, for rewrites:\n"""\n${input.text}\n"""`,
      },
    ],
    output_config: { format: betaZodOutputFormat(CrowdSchema), effort: "medium" },
  });
  if (res.stop_reason === "refusal") throw new Error("Claude declined this post.");
  if (res.stop_reason === "max_tokens") throw new Error("The crowd's answer was cut off.");
  const out = res.parsed_output;
  if (!out) throw new Error("The crowd's answer could not be read.");

  const readThrough = normalizeReadThrough(out.readThrough, lines.length);
  const totalShare = out.segments.reduce((s, x) => s + Math.max(0, x.share), 0) || 1;
  return {
    source: "claude",
    audience: input.audience,
    platform: input.platform,
    lines,
    readThrough,
    dropLine: biggestDrop(readThrough),
    verdict: out.verdict,
    segments: out.segments.map((s) => ({ ...s, share: Math.max(0, s.share) / totalShare })),
    comments: out.comments.map((c) => ({ ...c, line: Math.max(1, Math.min(lines.length, Math.round(c.line))) })),
    scores: clampScores(out.scores),
    suggestions: out.suggestions.slice(0, 4).map((s, i) => ({
      id: `${s.kind}-${i}`,
      kind: s.kind,
      title: s.title,
      detail: s.detail,
      rewrite: s.rewrite ?? undefined,
      scoreChange: s.scoreChange,
    })),
    tags: out.tags,
    bestTime: out.bestTime,
  };
}
