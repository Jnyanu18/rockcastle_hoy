import { checkCredentials, checkOrigin, clearSession, createSession, currentAdmin } from "@/lib/admin-auth";

const attempts = new Map<string, { count: number; until: number }>();
export async function GET() { return Response.json({ email: await currentAdmin() }); }

export async function POST(request: Request) {
  try {
    await checkOrigin(request);
    const key = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const previous = attempts.get(key);
    if (previous && previous.count >= 8 && previous.until > Date.now()) return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
    const body = await request.json() as { email?: unknown; password?: unknown };
    const email = typeof body.email === "string" ? body.email.slice(0, 254) : "";
    const password = typeof body.password === "string" ? body.password.slice(0, 1024) : "";
    if (!checkCredentials(email, password)) {
      attempts.set(key, { count: (previous?.until ?? 0) > Date.now() ? previous!.count + 1 : 1, until: Date.now() + 15 * 60_000 });
      return Response.json({ error: "Invalid email or password." }, { status: 401 });
    }
    attempts.delete(key);
    await createSession(email.toLowerCase());
    return Response.json({ email });
  } catch (error) { return Response.json({ error: (error as Error).message }, { status: 400 }); }
}

export async function DELETE(request: Request) {
  try { await checkOrigin(request); await clearSession(); return Response.json({ ok: true }); }
  catch (error) { return Response.json({ error: (error as Error).message }, { status: 400 }); }
}
