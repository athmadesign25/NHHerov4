"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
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
    const frame = requestAnimationFrame(scrollHealthToTop);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  return <HealthMemberContext.Provider value={{ rememberAddOrigin, takeAddOrigin, ready, confirmMember: () => setReady(true), selection, rememberSelection }}>
    {children}
  </HealthMemberContext.Provider>;
}
