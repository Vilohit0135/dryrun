import { claudeConfigured } from "@/lib/ai";
import { linkedinConfigured } from "@/lib/linkedin";
import { publish, toClient } from "@/lib/rehearse";
import { badRequest } from "@/lib/route-helpers";
import { sessionId } from "@/lib/session";
import { updateSession } from "@/lib/store";

/** Try a failed post again, now. */
export async function POST(_request: Request, ctx: RouteContext<"/api/rehearse/posts/[id]/retry">) {
  const { id: postId } = await ctx.params;
  const id = await sessionId();
  if (!id) return badRequest("No session.", 401);
  const now = new Date();
  const out = await updateSession(id, now, async (s) => {
    const post = s.posts.find((p) => p.id === postId && p.status === "failed");
    if (!post) return null;
    await publish(s, post, now);
    return { post, state: toClient(s, now, { linkedin: linkedinConfigured(), claude: claudeConfigured() }) };
  });
  if (!out) return badRequest("Only a failed post can be retried.", 404);
  if (out.post.status === "failed") return Response.json({ ...out, error: out.post.error }, { status: 502 });
  return Response.json(out);
}
