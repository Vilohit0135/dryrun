import { claudeConfigured } from "@/lib/ai";
import { linkedinConfigured } from "@/lib/linkedin";
import { demoHistory, parseHistory, toClient } from "@/lib/rehearse";
import { badRequest, readJson } from "@/lib/route-helpers";
import { sessionId } from "@/lib/session";
import { getSession, updateSession } from "@/lib/store";

/** Import past posts with their results so the model is calibrated before the first prediction. */
export async function POST(request: Request) {
  const id = await sessionId();
  const session = id ? await getSession(id) : null;
  if (!id || !session?.connection) return badRequest("Connect first.", 401);
  const body = await readJson<{ csv?: string; demo?: boolean; audience?: string }>(request);
  const audience = body?.audience?.trim() || session.audiences[0];
  const now = new Date();
  let imported: ReturnType<typeof parseHistory>;
  if (body?.demo) {
    if (session.connection.kind !== "demo") return badRequest("Sample history is only for the demo account.", 403);
    imported = { posts: demoHistory(audience, now), skipped: 0 };
  } else {
    const csv = body?.csv ?? "";
    if (!csv.trim()) return badRequest("Paste at least one line: date, impressions, first line of the post.");
    if (csv.length > 100_000) return badRequest("That's too much at once. Import up to about 200 posts.");
    imported = parseHistory(csv, audience, now);
    if (!imported.posts.length) return badRequest("No lines could be read. Use: 2026-11-03, 1840, First line of the post");
  }
  const state = await updateSession(id, now, (s) => {
    const ids = new Set(s.posts.map((p) => p.id));
    s.posts.push(...imported.posts.filter((p) => !ids.has(p.id)));
    return toClient(s, now, { linkedin: linkedinConfigured(), claude: claudeConfigured() });
  });
  return Response.json({ state, imported: imported.posts.length, skipped: imported.skipped });
}
