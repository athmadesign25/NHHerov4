"use client";

import { useSyncExternalStore } from "react";

function sheetViewport(query: string) {
  return {
    subscribe(changed: () => void) {
      const media = window.matchMedia(query);
      media.addEventListener("change", changed);
      return () => media.removeEventListener("change", changed);
    },
    matches: () => window.matchMedia(query).matches,
  };
}

const booking = sheetViewport("(max-width: 639px)");
const summary = sheetViewport("(max-width: 767px)");
// Keep the same slot presentation on entry and edit, including a rotated phone.
export const bookingSheetQuery = "(max-width: 767px), (pointer: coarse) and (orientation: landscape) and (max-height: 480px)";
const slots = sheetViewport(bookingSheetQuery);
const serverSnapshot = () => false;

export default function useMobileBookingSheet() {
  return useSyncExternalStore(booking.subscribe, booking.matches, serverSnapshot);
}

export function useMobileSummarySheet() {
  return useSyncExternalStore(summary.subscribe, summary.matches, serverSnapshot);
}

export function useAppointmentSheetViewport() {
  return useSyncExternalStore(slots.subscribe, slots.matches, serverSnapshot);
}

const portraitViewport = sheetViewport("(min-width: 1024px) and (min-height: 481px), (min-width: 1024px) and (pointer: fine)");
export function useDesktopSlotViewport() {
  return useSyncExternalStore(portraitViewport.subscribe, portraitViewport.matches, serverSnapshot);
}
