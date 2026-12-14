import { LinkedInError, exchangeCode, fetchProfile } from "@/lib/linkedin";
import { ensureSessionId, takeOAuthState } from "@/lib/session";
import { updateSession } from "@/lib/store";

/** LinkedIn sends the browser back here with a code; swap it for a token and save the connection. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const back = (q: string) => Response.redirect(`${url.origin}/rehearse?${q}`, 303);
  const expected = await takeOAuthState();
  if (url.searchParams.get("error")) return back(`error=${encodeURIComponent(url.searchParams.get("error_description") || "LinkedIn sign-in was cancelled.")}`);
  const code = url.searchParams.get("code");
  if (!code || !expected || url.searchParams.get("state") !== expected) return back("error=state");
  try {
    const token = await exchangeCode(code, url.origin);
    const profile = await fetchProfile(token.accessToken);
    const id = await ensureSessionId();
    const now = new Date();
    await updateSession(id, now, (s) => {
      s.connection = {
        kind: "linkedin",
        sub: profile.sub,
        name: profile.name,
        email: profile.email,
        picture: profile.picture,
        accessToken: token.accessToken,
        expiresAt: token.expiresAt,
        connectedAt: now.toISOString(),
      };
      // a demo session's made-up posts don't belong to a real account
      s.posts = s.posts.filter((p) => !p.demo);
    });
    return back("connected=1");
  } catch (e) {
    return back(`error=${encodeURIComponent(e instanceof LinkedInError ? e.message : "LinkedIn sign-in didn't finish. Try again.")}`);
  }
}
