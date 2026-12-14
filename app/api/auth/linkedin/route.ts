import { authorizeUrl, linkedinConfigured } from "@/lib/linkedin";
import { ensureSessionId, setOAuthState } from "@/lib/session";

/** Start "Sign in with LinkedIn": remember a random state, then send the browser to LinkedIn. */
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  if (!linkedinConfigured()) return Response.redirect(`${origin}/rehearse?error=not_configured`, 303);
  await ensureSessionId();
  const state = crypto.randomUUID();
  await setOAuthState(state);
  return Response.redirect(authorizeUrl(origin, state), 303);
}
