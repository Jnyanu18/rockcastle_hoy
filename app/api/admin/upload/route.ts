import sharp from "sharp";
import { checkOrigin, currentAdmin } from "@/lib/admin-auth";
import { saveMedia } from "@/lib/site-store";

export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!await currentAdmin()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await checkOrigin(request);
    if (Number(request.headers.get("content-length") || 0) > 105_000_000) return Response.json({ error: "Upload exceeds 100 MB." }, { status: 413 });
    const form = await request.formData();
    const file = form.get("file");
    const alt = String(form.get("alt") ?? "").trim();
    if (!(file instanceof File) || !file.size) throw new Error("Choose a file.");
    const bytes = Buffer.from(await file.arrayBuffer());
    const image = file.type.startsWith("image/");
    if (image && (!alt || alt.length > 220)) throw new Error("Enter image alt text (up to 220 characters).");
    const supported = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"], ["video/mp4", "mp4"], ["video/webm", "webm"]]);
    const extension = supported.get(file.type);
    if (!extension || bytes.length > (image ? 20_000_000 : 100_000_000)) throw new Error("Use a JPEG, PNG or WebP under 20 MB, or an MP4 or WebM under 100 MB.");
    let width = 0, height = 0;
    if (image) {
      const meta = await sharp(bytes, { limitInputPixels: 50_000_000 }).metadata();
      if (meta.format !== (extension === "jpg" ? "jpeg" : extension)) throw new Error("File contents do not match its image type.");
      width = meta.width ?? 0; height = meta.height ?? 0;
      if (!width || !height) throw new Error("Image dimensions could not be read.");
    } else if (extension === "mp4" ? bytes.toString("ascii", 4, 8) !== "ftyp" : bytes.subarray(0, 4).toString("hex") !== "1a45dfa3") {
      throw new Error("File contents do not match its video type.");
    }
    const src = await saveMedia(bytes, file.type, extension);
    return Response.json({ src, alt: image ? alt : undefined, width, height });
  } catch (error) { return Response.json({ error: (error as Error).message }, { status: 400 }); }
}
