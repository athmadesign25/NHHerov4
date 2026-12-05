"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";

export default function SmoothScroll() {
  const pathname = usePathname();
  useEffect(() => {
    const scrollWindow = window as unknown as { lenis?: Lenis; __lenis?: Lenis };
    let active = true;
    let lenis: Lenis | undefined;
    let rafId = 0;

    async function initLenis() {
      const { default: SmoothScroller } = await import("lenis");
      // An effect can be cleaned up before its import resolves, including during a development remount.
      if (!active) return;
      // Landing-page choreography follows native wheel movement rather than
      // adding a second, delayed scroll animation to every gesture.
      const nativeWheel = Boolean(document.getElementById("hero-section-search-first"));
      const instance = new SmoothScroller({
        smoothWheel: !nativeWheel,
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        touchMultiplier: 2,
        infinite: false,
      });
      lenis = instance;
      scrollWindow.lenis = instance;
      scrollWindow.__lenis = instance;

      function raf(time: number) {
        if (!active) return;
        instance.raf(time);
        rafId = requestAnimationFrame(raf);
      }
      rafId = requestAnimationFrame(raf);
    }

    void initLenis();
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      lenis?.destroy();
      if (scrollWindow.lenis === lenis) delete scrollWindow.lenis;
      if (scrollWindow.__lenis === lenis) delete scrollWindow.__lenis;
    };
  }, [pathname]);

  return null;
}
