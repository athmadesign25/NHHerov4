"use client";

import { useSyncExternalStore } from "react";

// Keep tablet and desktop on their existing expanded booking presentation.
const query = "(max-width: 639px)";
const subscribe = (changed: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", changed);
  return () => media.removeEventListener("change", changed);
};
const snapshot = () => window.matchMedia(query).matches;
const serverSnapshot = () => false;

export default function useMobileBookingSheet() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
