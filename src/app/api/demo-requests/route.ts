import { NextResponse } from "next/server";

const API_URL = (process.env.SOREN_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const MAX_BODY = 16 * 1024;

/** Same-origin door for the landing form: forwards the demo request to the
 * backend API (`POST /api/v1/public/demo-requests`), keeping the browser IP and
 * user agent for the API rate limit and audit trail. */
export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") || "0");
  if (length > MAX_BODY) return NextResponse.json({ code: "payload_too_large" }, { status: 413 });
  const body = await request.text();
  if (body.length > MAX_BODY) return NextResponse.json({ code: "payload_too_large" }, { status: 413 });
  const hops = (request.headers.get("x-forwarded-for") || "").split(",").map((hop) => hop.trim()).filter(Boolean);
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (hops.length > 0 && hops[hops.length - 1]) headers["x-forwarded-for"] = hops[hops.length - 1]!;
  const agent = request.headers.get("user-agent");
  if (agent) headers["user-agent"] = agent;
  try {
    const upstream = await fetch(`${API_URL}/api/v1/public/demo-requests`, {
      method: "POST",
      cache: "no-store",
      headers,
      body,
    });
    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: { "content-type": upstream.headers.get("content-type") || "application/json" },
    });
  } catch {
    return NextResponse.json({ code: "service_unavailable" }, { status: 503 });
  }
}
