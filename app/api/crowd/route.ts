import { runCrowd } from "@/lib/ai";
import { badRequest, readJson, withFallback } from "@/lib/route-helpers";

/** Run a crowd test on a draft. Claude when configured, the offline crowd otherwise. */
export async function POST(request: Request) {
  const body = await readJson<{ text?: string; audience?: string; platform?: string }>(request);
  const text = body?.text?.trim() ?? "";
  const audience = body?.audience?.trim() ?? "";
  if (!text) return badRequest("Write a draft first.");
  if (text.length > 3000) return badRequest("LinkedIn posts can be up to 3,000 characters. Shorten the draft and try again.");
  if (!audience) return badRequest("Pick who's reading.");
  if (audience.length > 200) return badRequest("Describe the audience in under 200 characters.");
  const platform = body?.platform?.trim() || "linkedin";
  return withFallback((demo) => runCrowd({ text, audience, platform }, demo));
}
