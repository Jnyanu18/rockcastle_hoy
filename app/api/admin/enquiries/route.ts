import { checkOrigin, currentAdmin } from "@/lib/admin-auth";
import { canStoreLocally, deleteLocalEnquiry, listEnquiries, updateEnquiryStatus, type EnquiryStatus } from "@/lib/enquiry-store";

export const dynamic = "force-dynamic";

const validStatuses = new Set<EnquiryStatus>(["new", "reviewed", "archived"]);

export async function GET() {
  if (!await currentAdmin()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const enquiries = await listEnquiries();
    return Response.json(
      { enquiries, localStorageEnabled: canStoreLocally() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!await currentAdmin()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await checkOrigin(request);
    const body = await request.json().catch(() => null) as { id?: unknown; status?: unknown } | null;
    if (!body || typeof body.id !== "string" || typeof body.status !== "string" || !validStatuses.has(body.status as EnquiryStatus)) {
      return Response.json({ error: "Invalid enquiry update." }, { status: 400 });
    }
    const updated = await updateEnquiryStatus(body.id, body.status as EnquiryStatus);
    if (!updated) return Response.json({ error: "Enquiry not found." }, { status: 404 });
    return Response.json({ enquiry: updated });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!await currentAdmin()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await checkOrigin(request);
    const body = await request.json().catch(() => null) as { id?: unknown } | null;
    if (!body || typeof body.id !== "string") {
      return Response.json({ error: "Invalid enquiry ID." }, { status: 400 });
    }
    const deleted = await deleteLocalEnquiry(body.id);
    if (!deleted) return Response.json({ error: "Enquiry not found." }, { status: 404 });
    return Response.json({ deleted: true });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
}
