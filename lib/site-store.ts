import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { initialData, withSiteDefaults, type SiteData } from "./site-data";

const dataFile = path.join(process.cwd(), ".data", "site.json");
const remote = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

function supabaseHeaders(extra: Record<string, string> = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return { apikey: key, Authorization: `Bearer ${key}`, ...extra };
}

export async function getSiteData(): Promise<SiteData> {
  if (remote()) {
    const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/site_content?id=eq.site&select=body`, {
      headers: supabaseHeaders(), cache: "no-store",
    });
    if (!response.ok) throw new Error(`Content storage unavailable (${response.status})`);
    const rows = await response.json() as { body: SiteData }[];
    return withSiteDefaults(rows[0]?.body);
  }
  if (process.env.NODE_ENV === "production") throw new Error("Configure Supabase storage before starting production.");
  try { return withSiteDefaults(JSON.parse(await readFile(dataFile, "utf8")) as SiteData); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return initialData;
  }
}

export async function saveSiteData(data: SiteData, expectedRevision: number): Promise<SiteData> {
  const next = { ...data, revision: expectedRevision + 1 };
  if (remote()) {
    const base = `${process.env.SUPABASE_URL}/rest/v1/site_content`;
    const current = await getSiteData();
    if (current.revision !== expectedRevision) throw new Error("Content changed in another session. Reload and try again.");
    const absent = expectedRevision === 1 && JSON.stringify(current) === JSON.stringify(initialData);
    const response = await fetch(absent ? base : `${base}?id=eq.site&revision=eq.${expectedRevision}`, {
      method: absent ? "POST" : "PATCH",
      headers: supabaseHeaders({ "Content-Type": "application/json", Prefer: "return=representation" }),
      body: JSON.stringify(absent ? { id: "site", revision: next.revision, body: next } : { revision: next.revision, body: next }),
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`Could not save content (${response.status})`);
    const rows = await response.json() as unknown[];
    if (!rows.length) throw new Error("Content changed in another session. Reload and try again.");
    return next;
  }
  if (process.env.NODE_ENV === "production") throw new Error("Configure Supabase storage before starting production.");
  const current = await getSiteData();
  if (current.revision !== expectedRevision) throw new Error("Content changed in another session. Reload and try again.");
  await mkdir(path.dirname(dataFile), { recursive: true });
  const temp = `${dataFile}.${crypto.randomUUID()}.tmp`;
  await writeFile(temp, JSON.stringify(next, null, 2));
  await rename(temp, dataFile);
  return next;
}

export function mediaBase() {
  return remote() ? `${process.env.SUPABASE_URL}/storage/v1/object/public/rockcastle-media/` : "/api/media/";
}

export async function saveMedia(bytes: Buffer, mime: string, extension: string) {
  const name = `${crypto.randomUUID()}.${extension}`;
  if (remote()) {
    const response = await fetch(`${process.env.SUPABASE_URL}/storage/v1/object/rockcastle-media/${name}`, {
      method: "POST", headers: supabaseHeaders({ "Content-Type": mime, "x-upsert": "false" }), body: new Uint8Array(bytes),
    });
    if (!response.ok) throw new Error(`Media storage unavailable (${response.status})`);
  } else {
    if (process.env.NODE_ENV === "production") throw new Error("Configure Supabase storage before starting production.");
    const folder = path.join(process.cwd(), ".data", "uploads");
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, name), bytes, { flag: "wx" });
  }
  return `${mediaBase()}${name}`;
}

export async function readLocalMedia(name: string) {
  if (!/^[a-f\d-]{36}\.(jpg|png|webp|mp4|webm)$/i.test(name)) return null;
  try { return await readFile(path.join(process.cwd(), ".data", "uploads", name)); }
  catch { return null; }
}
