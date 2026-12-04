"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";

export const scrimVersions = {
  v1: "White scrim",
  v2: "Navy scrim",
  v3: "Lighter navy scrim",
  v4: "Full-fold blur",
  v5: "Full-fold black blur and fold blend",
} as const;
type ScrimVersion = keyof typeof scrimVersions;

const ScrimContext = createContext<ScrimVersion | null>(null);

export function usePreviewScrim() {
  return useContext(ScrimContext);
}

export function useClinicalScrim() {
  return usePreviewScrim() ?? "v5";
}

function isScrimVersion(value: string | null): value is ScrimVersion {
  return value !== null && Object.hasOwn(scrimVersions, value);
}

export default function ClinicalScrimPreview({ children }: { children: ReactNode }) {
  const requested = useSearchParams().get("scrim");
  return (
    <ScrimContext.Provider value={isScrimVersion(requested) ? requested : "v5"}>
      {children}
    </ScrimContext.Provider>
  );
}
