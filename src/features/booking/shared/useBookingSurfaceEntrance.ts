"use client";

import { useLayoutEffect, useRef } from "react";
import { duration, ease } from "@/lib/motion";

/** The same vertical entrance for summary and outcome containers. */
export default function useBookingSurfaceEntrance(entranceKey?: string) {
  const container = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const surface = container.current;
    if (!surface || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const entrance = surface.animate([
      { transform: "translateY(24px) scale(.98)", opacity: 0 },
      { transform: "none", opacity: 1 },
    ], {
      duration: duration.slow * 1000,
      easing: `cubic-bezier(${ease.out.join(",")})`,
    });
    // Leave no transformed ancestor behind for fixed mobile controls.
    return () => entrance.cancel();
  }, [entranceKey]);
  return container;
}
