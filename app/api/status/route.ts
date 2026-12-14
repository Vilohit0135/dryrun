import { connection } from "next/server";
import { claudeConfigured } from "@/lib/ai";
import { linkedinConfigured } from "@/lib/linkedin";

/** Tells the UI whether the crowd runs on Claude and whether real LinkedIn sign-in is set up. */
export async function GET() {
  await connection();
  return Response.json({ claude: claudeConfigured(), linkedin: linkedinConfigured() });
}
