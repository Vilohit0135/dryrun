// Server-only: the browser session cookie. Only route handlers may set it.

import { cookies } from "next/headers";

export const SESSION_COOKIE = "dryrun_session";
export const STATE_COOKIE = "dryrun_oauth_state";

const secure = process.env.NODE_ENV === "production";

/** The session id from the cookie, or null. */
export async function sessionId(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

/** The session id, creating the cookie if there isn't one yet. */
export async function ensureSessionId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(SESSION_COOKIE)?.value;
  if (existing) return existing;
  const id = crypto.randomUUID();
  store.set(SESSION_COOKIE, id, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: 60 * 60 * 24 * 90 });
  return id;
}

export async function setOAuthState(state: string) {
  (await cookies()).set(STATE_COOKIE, state, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: 600 });
}

export async function takeOAuthState(): Promise<string | null> {
  const store = await cookies();
  const v = store.get(STATE_COOKIE)?.value ?? null;
  store.delete(STATE_COOKIE);
  return v;
}
