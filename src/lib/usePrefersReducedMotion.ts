"use client";

import { useSyncExternalStore } from "react";

const motionPreference = "(prefers-reduced-motion: reduce)";

function subscribe(update: () => void) {
  const media = window.matchMedia(motionPreference);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

const readPreference = () => window.matchMedia(motionPreference).matches;

// Hydrate using the server's initial state before applying the browser preference.
export function usePrefersReducedMotion(serverValue = false) {
  return useSyncExternalStore(subscribe, readPreference, () => serverValue);
}
