import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import { getSiteData } from "@/lib/site-store";
import Dashboard from "./Dashboard";
import "./admin.css";

export const dynamic = "force-dynamic";
export default async function AdminPage() {
  const email = await currentAdmin();
  if (!email) redirect("/admin/login");
  return <Dashboard initial={await getSiteData()} email={email} />;
}
