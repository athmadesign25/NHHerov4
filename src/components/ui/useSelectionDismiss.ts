"use client";

import { useLayoutEffect, useRef } from "react";
import { duration } from "@/lib/motion";

/** Commit a choice immediately, then let its tick settle before dismissing the picker. */
export default function useSelectionDismiss(open: boolean) {
  const timer = useRef<number | undefined>(undefined);
  useLayoutEffect(() => () => window.clearTimeout(timer.current), [open]);

  return (changed: boolean, dismiss: () => void) => {
    window.clearTimeout(timer.current);
    if (changed && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer.current = window.setTimeout(dismiss, duration.instant * 1000);
    } else {
      dismiss();
    }
  };
}
