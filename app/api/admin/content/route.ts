import { revalidatePath } from "next/cache";
import { checkOrigin, currentAdmin } from "@/lib/admin-auth";
import { getSiteData, saveSiteData } from "@/lib/site-store";
import { validateSiteData } from "@/lib/site-validation";
import { ZodError } from "zod";

export const dynamic = "force-dynamic";
export async function GET() {
  if (!await currentAdmin()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try { return Response.json(await getSiteData(), { headers: { "Cache-Control": "no-store" } }); }
  catch (error) { return Response.json({ error: (error as Error).message }, { status: 500 }); }
}

export async function PUT(request: Request) {
  if (!await currentAdmin()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await checkOrigin(request);
    if (Number(request.headers.get("content-length") || 0) > 2_000_000) return Response.json({ error: "Content is too large." }, { status: 413 });
    const current = await getSiteData();
    const data = validateSiteData(await request.json());
    if (data.revision !== current.revision) return Response.json({ error: "Content changed in another session. Reload and try again." }, { status: 409 });
    for (const key of ["categories", "caseStudies"] as const) {
      for (const entry of data[key]) {
        const old = current[key].find(item => item.id === entry.id);
        if (old && old.slug !== entry.slug) entry.aliases = [...new Set([...(entry.aliases ?? []), old.slug, ...(old.aliases ?? [])])];
      }
    }
    validateSiteData(data);
    const saved = await saveSiteData(data, current.revision);
    revalidatePath("/"); revalidatePath("/contact");
    for (const entry of saved.caseStudies) revalidatePath(`/case-studies/${entry.slug}`);
    for (const entry of saved.categories) revalidatePath(`/categories/${entry.slug}`);
    return Response.json(saved);
  } catch (error) {
    const message = error instanceof ZodError ? `${error.issues[0]?.path.join(".")}: ${error.issues[0]?.message}` : (error as Error).message;
    return Response.json({ error: message }, { status: 400 });
  }
}
