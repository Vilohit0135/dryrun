import { claudeConfigured } from "@/lib/ai";
import { linkedinConfigured } from "@/lib/linkedin";
import { publish, toClient } from "@/lib/rehearse";
import { badRequest, readJson } from "@/lib/route-helpers";
import { sessionId } from "@/lib/session";
import { getSession, updateSession } from "@/lib/store";
import { SCORE_KEYS, type AiSource, type Prediction, type Scores } from "@/lib/types";

type Body = { text?: string; audience?: string; scores?: Scores; prediction?: Prediction; crowdSource?: AiSource; publishAt?: string | null };

function validScores(s: unknown): s is Scores {
  return typeof s === "object" && s !== null && SCORE_KEYS.every((k) => typeof (s as Record<string, unknown>)[k] === "number");
}

/** Post now or schedule. The prediction made before posting is stored with it, so it can be checked later. */
export async function POST(request: Request) {
  const id = await sessionId();
  const session = id ? await getSession(id) : null;
  if (!id || !session?.connection) return badRequest("Connect LinkedIn (or the demo account) first.", 401);
  const body = await readJson<Body>(request);
  const text = body?.text?.trim() ?? "";
  if (!text) return badRequest("Write a post first.");
  if (text.length > 3000) return badRequest("LinkedIn posts can be up to 3,000 characters.");
  if (!body?.audience?.trim()) return badRequest("Pick who's reading.");
  if (!validScores(body.scores) || !body.prediction || typeof body.prediction.likely !== "number") return badRequest("Run the crowd before posting, so there's a prediction to check.");
  const now = new Date();
  let at: Date | null = null;
  if (body.publishAt) {
    at = new Date(body.publishAt);
    if (Number.isNaN(at.getTime())) return badRequest("That schedule time isn't a valid date.");
    if (at.getTime() < now.getTime() + 30_000) return badRequest("Pick a time at least a minute from now.");
    if (at.getTime() > now.getTime() + 90 * 86_400_000) return badRequest("Schedule up to 90 days ahead.");
  }
  const result = await updateSession(id, now, async (s) => {
    const post = {
      id: crypto.randomUUID(),
      text,
      audience: body.audience!.trim(),
      createdAt: now.toISOString(),
      publishAt: (at ?? now).toISOString(),
      status: "scheduled" as const,
      scores: body.scores!,
      crowdSource: body.crowdSource === "claude" ? ("claude" as const) : ("demo" as const),
      prediction: body.prediction!,
      results: [],
    };
    s.posts.push(post);
    if (!at) await publish(s, s.posts[s.posts.length - 1], now);
    return { post: s.posts[s.posts.length - 1], state: toClient(s, now, { linkedin: linkedinConfigured(), claude: claudeConfigured() }) };
  });
  if (result.post.status === "failed") return Response.json({ ...result, error: result.post.error }, { status: 502 });
  return Response.json(result);
}
