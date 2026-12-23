import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export type EnquiryStatus = "new" | "reviewed" | "archived";

export type EnquiryRecord = {
  id: string;
  reference: string;
  submittedAt: string;
  status: EnquiryStatus;
  deliveredToWebhook: boolean;
  values: Record<string, string>;
};

const enquiryFile = path.join(process.cwd(), ".data", "enquiries.json");

export function canStoreLocally() {
  return process.env.NODE_ENV !== "production";
}

async function writeEnquiries(records: EnquiryRecord[]) {
  await mkdir(path.dirname(enquiryFile), { recursive: true });
  const temp = `${enquiryFile}.${crypto.randomUUID()}.tmp`;
  await writeFile(temp, JSON.stringify(records, null, 2));
  await rename(temp, enquiryFile);
}

export async function listEnquiries(): Promise<EnquiryRecord[]> {
  if (!canStoreLocally()) return [];
  try {
    const raw = await readFile(enquiryFile, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as EnquiryRecord[]) : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function saveLocalEnquiry(
  values: Record<string, string>,
  deliveredToWebhook: boolean,
): Promise<EnquiryRecord> {
  const id = crypto.randomUUID();
  const stamp = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const reference = `RC-${stamp}-${id.slice(0, 4).toUpperCase()}`;
  const record: EnquiryRecord = {
    id,
    reference,
    submittedAt: new Date().toISOString(),
    status: "new",
    deliveredToWebhook,
    values,
  };
  if (canStoreLocally()) {
    const existing = await listEnquiries();
    await writeEnquiries([record, ...existing].slice(0, 500));
  }
  return record;
}

export async function updateEnquiryStatus(id: string, status: EnquiryStatus): Promise<EnquiryRecord | null> {
  if (!canStoreLocally()) return null;
  const existing = await listEnquiries();
  const index = existing.findIndex(item => item.id === id);
  if (index === -1) return null;
  const updated = { ...existing[index], status };
  existing[index] = updated;
  await writeEnquiries(existing);
  return updated;
}

export async function deleteLocalEnquiry(id: string): Promise<boolean> {
  if (!canStoreLocally()) return false;
  const existing = await listEnquiries();
  const next = existing.filter(item => item.id !== id);
  if (next.length === existing.length) return false;
  await writeEnquiries(next);
  return true;
}
