import { publishDue } from "@/lib/rehearse";
import { allSessionIds, updateSession } from "@/lib/store";

/**
 * Publish every session's due posts. Opening the dashboard does this too; call
 * this from a cron job (every minute or so) so posts go out with the tab closed.
 * Set CRON_SECRET and send it as "Authorization: Bearer <secret>".
 */
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)
    return Response.json({ error: "Set CRON_SECRET and send it as a bearer token." }, { status: 401 });
  const now = new Date();
  let published = 0;
  for (const id of await allSessionIds()) published += await updateSession(id, now, (s) => publishDue(s, now));
  return Response.json({ published });
}
