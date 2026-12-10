/** The health check of the site service: 200 and a small body, nothing else.
 * It lives under `/api`, which the language proxy skips, so it never redirects
 * to `/pt-BR` or `/en` and never reads the session: a 200 means the Node process
 * is up and answering. It does not touch Supabase or the API on purpose, so a
 * database hiccup does not take the service out of rotation. */
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
}
