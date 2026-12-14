import { claudeConfigured } from "@/lib/ai";
import { linkedinConfigured } from "@/lib/linkedin";
import { isCheckpoint, recordResult, toClient } from "@/lib/rehearse";
import { badRequest, readJson } from "@/lib/route-helpers";
import { sessionId } from "@/lib/session";
import { updateSession } from "@/lib/store";

type Body = { checkpoint?: string; impressions?: number; reactions?: number; comments?: number; reposts?: number };

const count = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 1e9 ? Math.round(v) : null);

/** Record a post's results from LinkedIn's analytics (by hand until API access is approved). */
export async function POST(request: Request, ctx: RouteContext<"/api/rehearse/posts/[id]/results">) {
  const { id: postId } = await ctx.params;
  const id = await sessionId();
  if (!id) return badRequest("No session.", 401);
  const body = await readJson<Body>(request);
  if (!body || !isCheckpoint(body.checkpoint)) return badRequest("Say which checkpoint: 24h, 72h or 7d.");
  const impressions = count(body.impressions);
  if (!impressions) return badRequest("Enter the impressions LinkedIn shows for the post.");
  const reactions = count(body.reactions ?? 0);
  const comments = count(body.comments ?? 0);
  const reposts = count(body.reposts ?? 0);
  if (reactions === null || comments === null || reposts === null) return badRequest("Reactions, comments and reposts must be whole numbers, 0 or more.");
  const now = new Date();
  const out = await updateSession(id, now, (s) => {
    const post = s.posts.find((p) => p.id === postId);
    if (!post) return null;
    if (post.status === "scheduled" || post.status === "failed") return "unposted" as const;
    recordResult(post, { checkpoint: body.checkpoint as "24h" | "72h" | "7d", impressions, reactions, comments, reposts }, now);
    return toClient(s, now, { linkedin: linkedinConfigured(), claude: claudeConfigured() });
  });
  if (out === null) return badRequest("That post isn't in this session.", 404);
  if (out === "unposted") return badRequest("Results can be added once the post is live.");
  return Response.json(out);
}
