"use client";
import { createContext, useContext } from "react";
import type { SiteData } from "@/lib/site-data";

const Context = createContext<SiteData | null>(null);
export function SiteDataProvider({ data, children }: { data: SiteData; children: React.ReactNode }) {
  return <Context.Provider value={data}>{children}</Context.Provider>;
}
export function useSiteData() {
  const value = useContext(Context);
  if (!value) throw new Error("SiteDataProvider is required");
  return value;
}
