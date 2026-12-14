import { claudeConfigured } from "@/lib/ai";
import { linkedinConfigured } from "@/lib/linkedin";
import { simulateResults, toClient } from "@/lib/rehearse";
import { badRequest } from "@/lib/route-helpers";
import { sessionId } from "@/lib/session";
import { getSession, updateSession } from "@/lib/store";

/** Demo account only: fill in results a week early, from a simulated audience, to see the loop close. */
export async function POST(_request: Request, ctx: RouteContext<"/api/rehearse/posts/[id]/simulate">) {
  const { id: postId } = await ctx.params;
  const id = await sessionId();
  const session = id ? await getSession(id) : null;
  if (!id || session?.connection?.kind !== "demo") return badRequest("Simulated results are only for the demo account. Enter real results from LinkedIn instead.", 403);
  const now = new Date();
  const out = await updateSession(id, now, (s) => {
    const post = s.posts.find((p) => p.id === postId && p.status === "posted");
    if (!post) return null;
    simulateResults(post);
    return toClient(s, now, { linkedin: linkedinConfigured(), claude: claudeConfigured() });
  });
  if (!out) return badRequest("Only posted posts can get results.", 404);
  return Response.json(out);
}
