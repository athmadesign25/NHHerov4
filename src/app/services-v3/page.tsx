import type { Metadata } from "next";
import HomeComposition from "@/components/layout/HomeComposition";

export const metadata: Metadata = {
  title: "Services Links Preview | Narayana Health",
  robots: { index: false, follow: false },
};

export default function ServicesLinksPreviewPage() {
  return <HomeComposition />;
}
