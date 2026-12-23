import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import LoginForm from "./LoginForm";
import "../admin.css";

export const dynamic = "force-dynamic";
export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  return <main className="admin-login"><LoginForm /></main>;
}
