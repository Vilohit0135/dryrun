import { claudeConfigured } from "@/lib/ai";
import { linkedinConfigured } from "@/lib/linkedin";
import { toClient } from "@/lib/rehearse";
import { badRequest } from "@/lib/route-helpers";
import { sessionId } from "@/lib/session";
import { updateSession } from "@/lib/store";

/** Cancel a scheduled post, or remove a record (a post already on LinkedIn stays there). */
export async function DELETE(_request: Request, ctx: RouteContext<"/api/rehearse/posts/[id]">) {
  const { id: postId } = await ctx.params;
  const id = await sessionId();
  if (!id) return badRequest("No session.", 401);
  const now = new Date();
  const state = await updateSession(id, now, (s) => {
    s.posts = s.posts.filter((p) => p.id !== postId);
    return toClient(s, now, { linkedin: linkedinConfigured(), claude: claudeConfigured() });
  });
  return Response.json(state);
}
