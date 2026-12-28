export const dynamic = "force-static";

export function GET() {
  return Response.json({ status: "ok", app: "switch40", persistence: "browser-local" });
}
