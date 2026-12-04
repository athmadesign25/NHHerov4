import type { ReactNode } from "react";
import ClinicalScrimPreview from "@/components/ui/ClinicalScrimPreview";

export default function ClinicalScrimPreviewLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV === "development") {
    return <ClinicalScrimPreview>{children}</ClinicalScrimPreview>;
  }
  return children;
}
