"use client";

import { createContext, Suspense, useContext, useLayoutEffect, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export type ScrimVersion = "v1" | "v2" | "v3";
const ScrimContext = createContext<ScrimVersion>("v2");

function PreviewQuery({ select }: { select: (version: ScrimVersion) => void }) {
  const params = useSearchParams();
  const requested = params.get("scrim");
  const version = requested === "v1" || requested === "v3" ? requested : "v2";
  useLayoutEffect(() => select(version), [select, version]);
  return null;
}

export function useClinicalScrim() {
  return useContext(ScrimContext);
}

export default function ClinicalScrimPreview({ children }: { children: ReactNode }) {
  const [version, select] = useState<ScrimVersion>("v2");
  const section = usePathname().split("/")[1];
  const previewEnabled = section !== "specialities" && section !== "centre-of-excellence";
  return (
    <ScrimContext.Provider value={previewEnabled ? version : "v2"}>
      {previewEnabled && <Suspense fallback={null}><PreviewQuery select={select} /></Suspense>}
      {children}
    </ScrimContext.Provider>
  );
}
