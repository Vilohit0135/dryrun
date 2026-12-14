import { ensureSessionId } from "@/lib/session";
import { updateSession } from "@/lib/store";

/** A stand-in connection so the whole loop can be tried without LinkedIn keys. Nothing is posted. */
export async function POST() {
  const id = await ensureSessionId();
  const now = new Date();
  await updateSession(id, now, (s) => {
    if (s.connection?.kind === "linkedin") return;
    s.connection = { kind: "demo", name: "Demo account", connectedAt: now.toISOString() };
  });
  return Response.json({ ok: true });
}
