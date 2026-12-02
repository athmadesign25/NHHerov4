import type { Metadata } from "next";
import HomeComposition from "@/components/layout/HomeComposition";

export const metadata: Metadata = {
  title: "Services Navigation Preview | Narayana Health",
  robots: { index: false, follow: false },
};

export default function ServicesNavigationPreviewPage() {
  return <HomeComposition />;
}
