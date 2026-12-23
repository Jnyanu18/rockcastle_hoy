import { validate } from "@/lib/enquiry";
import { canStoreLocally, saveLocalEnquiry } from "@/lib/enquiry-store";

const failure = (status: number) => Response.json({ sent: false }, { status });

// The client only needs availability. Never expose the destination or token.
export function GET() {
  const available = Boolean(process.env.LEAD_WEBHOOK_URL) || canStoreLocally();
  return Response.json({ available }, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return failure(415);
  if (request.headers.get("sec-fetch-site") === "cross-site") return failure(403);
  if (Number(request.headers.get("content-length")) > 32768) return failure(413);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body) || body.website) return failure(400);

  const compact = body._compact === true;
  const { values, errors } = validate(body as Record<string, unknown>, { compact });
  if (Object.keys(errors).length) return Response.json({ sent: false, errors }, { status: 422 });

  const destination = process.env.LEAD_WEBHOOK_URL;
  if (!destination) {
    if (!canStoreLocally()) return failure(503);
    const saved = await saveLocalEnquiry(values, false);
    return Response.json({ sent: true, reference: saved.reference });
  }

  try {
    const url = new URL(destination);
    const local = url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
    if (url.protocol !== "https:" && !local) return failure(503);
    const token = process.env.LEAD_WEBHOOK_TOKEN;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      redirect: "error",
      body: JSON.stringify(values),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return failure(502);
    const saved = await saveLocalEnquiry(values, true);
    return Response.json({ sent: true, reference: saved.reference });
  } catch {
    return failure(502);
  }
}
