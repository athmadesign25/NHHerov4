import { DEFAULT_HEALTH_DESIGN } from "@/features/health-checkups/healthDesigns";
import { redirect } from "next/navigation";

interface PageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function HealthPackagesRedirectPage({ searchParams }: PageProps) {
  const supplied = searchParams ? await searchParams : {};
  const query = new URLSearchParams({ design: DEFAULT_HEALTH_DESIGN, tab: "packages" });
  for (const key of ["q", "location", "hospital", "item"] as const) {
    const value = supplied[key];
    if (typeof value === "string" && value.trim()) query.set(key, value.trim());
  }
  redirect(`/health-checkups${query.size ? `?${query}` : ""}`);
}
