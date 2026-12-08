"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

/** Clear the discovery action only after dismissal, so hydration and member changes keep the flow open. */
export function finishProfileBookingEntry() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("startBooking")) return;
  url.searchParams.delete("startBooking");
  window.history.replaceState(null, "", url.pathname + url.search + url.hash);
}

export default function useProfileBookingEntry(bookable: boolean) {
  const intent = useSearchParams().get("startBooking");
  const [openRequest, setOpenRequest] = useState(0);
  const requestBooking = useCallback(() => setOpenRequest(value => value + 1), []);

  const opened = useRef(false);
  useEffect(() => {
    if (intent !== "1") {
      opened.current = false;
      return;
    }
    if (opened.current) return;
    opened.current = true;
    if (bookable) {
      requestBooking();
      return;
    }
    // Profiles without online availability use their existing assisted booking options.
    const help = document.getElementById("profile-help");
    const contact = help?.querySelector<HTMLElement>('a[href^="tel:"]')
      ?? document.querySelector<HTMLElement>("[data-profile-hero-action] a");
    requestAnimationFrame(() => {
      help?.scrollIntoView({ block: "center", behavior: "instant" });
      contact?.focus({ preventScroll: true });
    });
  }, [intent, bookable, requestBooking]);

  return [openRequest, requestBooking] as const;
}
