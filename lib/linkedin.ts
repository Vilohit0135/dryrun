// Server-only: LinkedIn sign-in and posting for a member.
// Self-serve products on a LinkedIn developer app:
//   - "Sign In with LinkedIn using OpenID Connect"  → scopes openid profile email
//   - "Share on LinkedIn"                            → scope w_member_social
// Reading post results needs the Member Post Analytics API (separate approval);
// until then results are entered by hand.

const AUTH_URL = "https://www.linkedin.com/oauth/v2/authorization";
const TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken";
const USERINFO_URL = "https://api.linkedin.com/v2/userinfo";
const POSTS_URL = "https://api.linkedin.com/rest/posts";
export const SCOPES = ["openid", "profile", "email", "w_member_social"];

export function linkedinConfigured(): boolean {
  return Boolean(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET);
}

/** LinkedIn's API version header (YYYYMM). Versions are retired after about a year; override with LINKEDIN_API_VERSION. */
function apiVersion() {
  return process.env.LINKEDIN_API_VERSION || "202607";
}

export function redirectUri(origin: string) {
  return process.env.LINKEDIN_REDIRECT_URI || `${origin}/api/auth/linkedin/callback`;
}

export function authorizeUrl(origin: string, state: string) {
  const p = new URLSearchParams({
    response_type: "code",
    client_id: process.env.LINKEDIN_CLIENT_ID ?? "",
    redirect_uri: redirectUri(origin),
    state,
    scope: SCOPES.join(" "),
  });
  return `${AUTH_URL}?${p.toString()}`;
}

export class LinkedInError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
  }
}

async function failure(res: Response, what: string): Promise<never> {
  let detail = "";
  try {
    const body = (await res.json()) as { message?: string; error_description?: string; error?: string };
    detail = body.message || body.error_description || body.error || "";
  } catch {
    /* not JSON */
  }
  if (res.status === 401) throw new LinkedInError("LinkedIn signed you out. Connect again.", 401);
  if (res.status === 403) throw new LinkedInError(`LinkedIn refused to ${what}. Check the app has the "Share on LinkedIn" product.${detail ? ` (${detail})` : ""}`, 403);
  if (res.status === 426 || /version/i.test(detail)) throw new LinkedInError(`LinkedIn rejected the API version ${apiVersion()}. Set LINKEDIN_API_VERSION to a current YYYYMM version.`, res.status);
  if (res.status === 429) throw new LinkedInError("LinkedIn's rate limit was hit. Try again in a few minutes.", 429);
  throw new LinkedInError(`LinkedIn couldn't ${what} (${res.status}${detail ? `: ${detail}` : ""}).`, res.status);
}

export type TokenSet = { accessToken: string; expiresAt: string; scope: string };

export async function exchangeCode(code: string, origin: string): Promise<TokenSet> {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri(origin),
      client_id: process.env.LINKEDIN_CLIENT_ID ?? "",
      client_secret: process.env.LINKEDIN_CLIENT_SECRET ?? "",
    }),
  });
  if (!res.ok) await failure(res, "finish signing you in");
  const body = (await res.json()) as { access_token: string; expires_in: number; scope?: string };
  return {
    accessToken: body.access_token,
    expiresAt: new Date(Date.now() + body.expires_in * 1000).toISOString(),
    scope: body.scope ?? "",
  };
}

export type Profile = { sub: string; name: string; email?: string; picture?: string };

export async function fetchProfile(accessToken: string): Promise<Profile> {
  const res = await fetch(USERINFO_URL, { headers: { Authorization: `Bearer ${accessToken}` } });
  if (!res.ok) await failure(res, "read your profile");
  const u = (await res.json()) as { sub: string; name?: string; given_name?: string; family_name?: string; email?: string; picture?: string };
  return {
    sub: u.sub,
    name: u.name || [u.given_name, u.family_name].filter(Boolean).join(" ") || "LinkedIn member",
    email: u.email,
    picture: u.picture,
  };
}

/**
 * LinkedIn's "little text" format treats some characters as markup; unescaped,
 * they can cut a post short. Escape them all, and write #tags as hashtag templates.
 */
export function toLittleText(text: string): string {
  const escape = (s: string) => s.replace(/[\\|{}@[\]()<>#*_~]/g, (c) => `\\${c}`);
  const parts: string[] = [];
  let last = 0;
  for (const m of text.matchAll(/(^|\s)#([\p{L}\p{N}_]+)/gu)) {
    const start = (m.index ?? 0) + m[1].length;
    parts.push(escape(text.slice(last, start)));
    parts.push(`{hashtag|\\#|${m[2]}}`);
    last = start + 1 + m[2].length;
  }
  parts.push(escape(text.slice(last)));
  return parts.join("");
}

export async function createPost(accessToken: string, personSub: string, text: string): Promise<{ urn: string; url: string }> {
  const res = await fetch(POSTS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "LinkedIn-Version": apiVersion(),
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify({
      author: `urn:li:person:${personSub}`,
      commentary: toLittleText(text),
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    }),
  });
  if (!res.ok) await failure(res, "publish the post");
  const urn = res.headers.get("x-restli-id") || res.headers.get("x-linkedin-id") || "";
  return { urn, url: urn ? `https://www.linkedin.com/feed/update/${urn}/` : "https://www.linkedin.com/in/me/recent-activity/all/" };
}
