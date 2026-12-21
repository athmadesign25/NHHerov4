"use client";

import { useLayoutEffect } from "react";
import { scrollPageToTop } from "@/lib/scrollPageToTop";

export default function ProfileEntryScroll() {
  useLayoutEffect(() => {
    if (window.location.hash) return;
    scrollPageToTop();
    // Finish after the router and outgoing overlays have restored their scroll state.
    const frame = requestAnimationFrame(() => {
      if (!window.location.hash) scrollPageToTop();
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}
