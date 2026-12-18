"use client";
import { isCityCatalogueDesign, resolveHealthDesign } from "./healthDesigns";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { CitySelection } from "./design12/cityCatalogue";
import { usePathname } from "next/navigation";
import { useAuthState } from "@/features/auth/hooks/useAuthState";
import { HealthMemberContext, type HealthSelection } from "./HealthMemberContext";
import { clearHealthBookingHistory } from "./healthBookingHistory";
import { scrollHealthToTop } from "./healthScroll";

export default function HealthEntryGate({ children }: { children: ReactNode }) {
  const { isUserLoggedIn, isAuthReady } = useAuthState();
  const [wasSignedIn, setWasSignedIn] = useState(isUserLoggedIn);
  const [visit, setVisit] = useState(0);
  if (wasSignedIn !== isUserLoggedIn) {
    setWasSignedIn(isUserLoggedIn);
    // Signing in adopts the guest cart. Signing out starts a fresh visit.
    if (!isUserLoggedIn) setVisit(visit + 1);
  }
  useEffect(() => {
    if (isAuthReady && !isUserLoggedIn) clearHealthBookingHistory();
  }, [isAuthReady, isUserLoggedIn]);
  return <HealthVisit key={visit}>{children}</HealthVisit>;
}

function HealthVisit({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [selection, rememberSelection] = useState<HealthSelection | null>(null);
  const [citySelection, setCitySelection] = useState<CitySelection>({ city: "", keys: [], memberId: null });
  const [unitSelection, setUnitSelection] = useState<CitySelection>({ city: "", keys: [], memberId: null });
  const pathname = usePathname();
  const detailAddOrigin = useRef<{ id: string; bounds: DOMRectReadOnly } | null>(null);
  const rememberAddOrigin = useCallback((id: string, bounds: DOMRectReadOnly) => {
    detailAddOrigin.current = { id, bounds };
  }, []);
  const takeAddOrigin = useCallback((id?: string) => {
    const source = detailAddOrigin.current;
    detailAddOrigin.current = null;
    return source && source.id === id ? source.bounds : null;
  }, []);
  useEffect(() => {
    // Detail routes own their entry scroll and preserve links to specific sections.
    if (pathname?.startsWith("/health-checkups/") && document.querySelector("[data-profile-hero-boundary]")) return;
    if (pathname === "/health-checkups" && isCityCatalogueDesign(resolveHealthDesign(new URLSearchParams(window.location.search).get("design"))) && (window.location.hash.startsWith("#health-card-") || ["#lab-tests", "#health-packages", "#packages-including-test"].includes(window.location.hash))) return;
    const frame = requestAnimationFrame(scrollHealthToTop);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  return <HealthMemberContext.Provider value={{ unitSelection, setUnitSelection, citySelection, setCitySelection, rememberAddOrigin, takeAddOrigin, ready, confirmMember: () => setReady(true), selection, rememberSelection }}>
    {children}
  </HealthMemberContext.Provider>;
}
