import Anthropic from "@anthropic-ai/sdk";

/** Run with Claude; if Claude fails, run the offline version and say why. */
export async function withFallback<T extends object>(run: (forceDemo: boolean) => Promise<T>): Promise<Response> {
  try {
    return Response.json(await run(false));
  } catch (error) {
    const reason = describe(error);
    try {
      const demo = await run(true);
      return Response.json({ ...demo, notice: `Claude wasn't available (${reason}), so this crowd ran offline.` });
    } catch (demoError) {
      return Response.json({ error: describe(demoError) }, { status: 400 });
    }
  }
}

export function describe(error: unknown): string {
  if (error instanceof Anthropic.AuthenticationError) return "the API key was rejected";
  if (error instanceof Anthropic.RateLimitError) return "rate limited, try again in a minute";
  if (error instanceof Anthropic.APIConnectionError) return "couldn't reach the API";
  if (error instanceof Anthropic.APIError) return `API error ${error.status ?? ""}`.trim();
  if (error instanceof Error) return error.message;
  return "unknown error";
}

export async function readJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export function badRequest(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
