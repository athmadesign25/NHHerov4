import type { Metadata } from "next";
import HomeComposition from "@/components/layout/HomeComposition";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function IslandActionsPreviewPage() {
  return <HomeComposition islandActionsPreview />;
}
