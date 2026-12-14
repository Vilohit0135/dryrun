import { claudeConfigured } from "@/lib/ai";
import { linkedinConfigured } from "@/lib/linkedin";
import { publishDue, toClient } from "@/lib/rehearse";
import { badRequest, readJson } from "@/lib/route-helpers";
import { ensureSessionId } from "@/lib/session";
import { updateSession } from "@/lib/store";

const config = () => ({ linkedin: linkedinConfigured(), claude: claudeConfigured() });

/** The session's connection, posts and calibrated model. Publishes any scheduled post that's due. */
export async function GET() {
  const id = await ensureSessionId();
  const now = new Date();
  const state = await updateSession(id, now, async (s) => {
    await publishDue(s, now);
    return toClient(s, now, config());
  });
  return Response.json(state);
}

/** Update the headline shown in the preview, or the saved audiences. */
export async function PATCH(request: Request) {
  const body = await readJson<{ headline?: string; audiences?: string[] }>(request);
  if (!body) return badRequest("Send a headline or audiences.");
  if (body.headline !== undefined && (typeof body.headline !== "string" || body.headline.length > 220)) return badRequest("Keep the headline under 220 characters.");
  if (body.audiences !== undefined && (!Array.isArray(body.audiences) || body.audiences.some((a) => typeof a !== "string" || !a.trim() || a.length > 200) || body.audiences.length > 8))
    return badRequest("Up to 8 audiences, each under 200 characters.");
  const id = await ensureSessionId();
  const now = new Date();
  const state = await updateSession(id, now, (s) => {
    if (body.headline !== undefined) s.headline = body.headline.trim();
    if (body.audiences) s.audiences = body.audiences.map((a) => a.trim());
    return toClient(s, now, config());
  });
  return Response.json(state);
}
