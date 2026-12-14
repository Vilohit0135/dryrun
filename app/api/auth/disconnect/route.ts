import { sessionId } from "@/lib/session";
import { updateSession } from "@/lib/store";

/** Forget the connection and its token. Real posts stay on LinkedIn; their records here are removed too. */
export async function POST() {
  const id = await sessionId();
  if (!id) return Response.json({ ok: true });
  await updateSession(id, new Date(), (s) => {
    s.connection = null;
    s.posts = [];
  });
  return Response.json({ ok: true });
}
