import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

const cookieName = "rc_admin";
const lifetime = 60 * 60 * 12;

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters.");
  return value;
}

function signature(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function checkCredentials(email: string, password: string) {
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const stored = process.env.ADMIN_PASSWORD_HASH;
  if (!expectedEmail || !stored) throw new Error("Admin credentials are not configured.");
  const [salt, hash] = stored.split(":");
  if (!/^[a-f0-9]{32}$/.test(salt ?? "") || !/^[a-f0-9]{128}$/.test(hash ?? "")) throw new Error("Invalid ADMIN_PASSWORD_HASH format.");
  const candidate = scryptSync(password, Buffer.from(salt, "hex"), 64);
  const valid = timingSafeEqual(candidate, Buffer.from(hash, "hex"));
  return valid && email.trim().toLowerCase() === expectedEmail;
}

export async function createSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ email, expires: Date.now() + lifetime * 1000 })).toString("base64url");
  (await cookies()).set(cookieName, `${payload}.${signature(payload)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: lifetime,
  });
}

export async function clearSession() { (await cookies()).delete(cookieName); }

export async function currentAdmin() {
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return null;
  const [payload, signed] = value.split(".");
  if (!payload || !signed) return null;
  const good = Buffer.from(signature(payload));
  const actual = Buffer.from(signed);
  if (good.length !== actual.length || !timingSafeEqual(good, actual)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString()) as { email: string; expires: number };
    return session.expires > Date.now() && session.email === process.env.ADMIN_EMAIL?.trim().toLowerCase() ? session.email : null;
  } catch { return null; }
}

export async function requireAdmin() {
  const email = await currentAdmin();
  if (!email) throw new Error("Unauthorized");
  return email;
}

export async function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = (await headers()).get("host");
  if (!origin || !host || new URL(origin).host !== host) throw new Error("Invalid request origin");
}
