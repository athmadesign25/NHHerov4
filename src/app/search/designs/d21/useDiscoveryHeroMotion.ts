"use client";

import { useEffect } from "react";
import { useMotionValue, useTransform, type MotionStyle } from "framer-motion";

/** One scroll signal for the hero and search toolbar. Lenis already smooths scroll;
 * a second spring makes the palette lag behind a reversal towards the hero. */
export function useDiscoveryHeroMotion(active: boolean) {
  const progress = useMotionValue(0);
  const heroProgress = useMotionValue(0);

  useEffect(() => {
    if (!active) return;
    const staticLayout = window.matchMedia("(max-width: 768px), (prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const position = Math.max(0, Math.min(1, (window.scrollY - 16) / 404));
      // Smooth endpoints without a time-based animation chasing the scrollbar.
      const eased = position * position * (3 - 2 * position);
      progress.set(staticLayout.matches ? 1 : eased);
      heroProgress.set(staticLayout.matches ? 0 : eased);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    staticLayout.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      staticLayout.removeEventListener("change", update);
    };
  }, [active, progress, heroProgress]);

  const searchGrad1 = useTransform(progress, [0, 0.2, 0.52, 1], ["#ED1C24", "#ED1C24", "#475569", "#475569"]);
  const searchGrad2 = useTransform(progress, [0, 0.2, 0.52, 1], ["#8B5CF6", "#8B5CF6", "#475569", "#475569"]);
  const searchGrad3 = useTransform(progress, [0, 0.2, 0.52, 1], ["#00C4FF", "#00C4FF", "#475569", "#475569"]);
  const scale = useTransform(heroProgress, [0, 1], [1, 0.94]);
  const radius = useTransform(heroProgress, [0, 1], ["0px", "24px"]);

  return {
    pageStyle: {
      "--dyn-search-grad-1": active ? searchGrad1 : "",
      "--dyn-search-grad-2": active ? searchGrad2 : "",
      "--dyn-search-grad-3": active ? searchGrad3 : "",
    } as MotionStyle,
    heroStyle: { scale, borderRadius: radius, transformOrigin: "center top" } as MotionStyle,
  };
}
