import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

/** Local development only: serves the git-ignored profile file. Always null in production. */
export async function GET() {
  if (process.env.NODE_ENV !== "development") return Response.json(null);
  try {
    const file = path.join(process.cwd(), "personal", "switch40-profile.json");
    return Response.json(JSON.parse(await readFile(file, "utf8")));
  } catch {
    return Response.json(null);
  }
}
