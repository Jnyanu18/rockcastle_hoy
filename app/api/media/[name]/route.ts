import { readLocalMedia } from "@/lib/site-store";

export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const bytes = await readLocalMedia(name);
  if (!bytes) return new Response(null, { status: 404 });
  const extension = name.split(".").pop();
  const mime = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", mp4: "video/mp4", webm: "video/webm" }[extension ?? ""] ?? "application/octet-stream";
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": mime, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
