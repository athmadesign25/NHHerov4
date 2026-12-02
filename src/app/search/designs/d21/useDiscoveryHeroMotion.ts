"use client";

import { useEffect } from "react";
import { useMotionValue, useTransform, type MotionStyle } from "framer-motion";

// Numeric counterparts of --journey-ink-bg and --white. Motion cannot mix var().
const darkCanvas = [10, 16, 28];
const canvasChannels = (progress: number) => darkCanvas.map(channel => Math.round(channel + (255 - channel) * progress));
const luminance = (channels: number[]) => channels.map(channel => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}).reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);

/** One scroll signal for the canvas, hero and glass. Lenis already smooths scroll;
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

  const pageColor = useTransform(progress, value => `rgb(${canvasChannels(value).join(", ")})`);
  const glassLuminance = useTransform(progress, value => luminance(canvasChannels(value).map(channel => channel * 0.92 + 255 * 0.08)));
  // Match the Treatments search fill using the existing scroll signal.
  const searchAlpha = useTransform(progress, [0, 0.2, 0.52, 1], [0.08, 0.16, 1, 1]);
  const searchFill = useTransform(searchAlpha, value => `rgba(255, 255, 255, ${value})`);
  const searchLuminance = useTransform(() => luminance(canvasChannels(progress.get())
    .map(channel => channel * (1 - searchAlpha.get()) + 255 * searchAlpha.get())));
  const searchInk = useTransform(searchLuminance, value => value < 0.179 ? "var(--white)" : "var(--slate-900)");
  const searchGrad1 = useTransform(progress, [0, 0.2, 0.52, 1], ["#ED1C24", "#ED1C24", "#475569", "#475569"]);
  const searchGrad2 = useTransform(progress, [0, 0.2, 0.52, 1], ["#8B5CF6", "#8B5CF6", "#475569", "#475569"]);
  const searchGrad3 = useTransform(progress, [0, 0.2, 0.52, 1], ["#00C4FF", "#00C4FF", "#475569", "#475569"]);
  // Crossfading white text into dark text produces unreadable grey mid-scroll.
  // Choose a contrasting ink from the same canvas signal, with no theme observer.
  const ink = useTransform(glassLuminance, value => value < 0.179 ? "var(--white)"
    : value >= 0.272 ? "var(--slate-900)" : "var(--black)");
  const selectionInk = useTransform(glassLuminance, value => value < 0.1 ? "var(--red-400)"
    : value > 0.6 ? "var(--red-600)" : value < 0.179 ? "var(--white)" : "var(--black)");
  const keywordGlow = useTransform(searchLuminance, value => Math.max(0, 1 - value / 0.179));
  const opacity = useTransform(progress, value => 1 - value);
  const scale = useTransform(heroProgress, [0, 1], [1, 0.94]);
  const radius = useTransform(heroProgress, [0, 1], ["0px", "24px"]);

  return {
    pageStyle: {
      "--review-page-bg": active ? pageColor : "",
      "--review-ink": active ? ink : "",
      "--review-selection-ink": active ? selectionInk : "",
      "--review-keyword-glow": active ? keywordGlow : "",
      "--review-search-fill": active ? searchFill : "",
      "--review-search-ink": active ? searchInk : "",
      "--dyn-search-grad-1": active ? searchGrad1 : "",
      "--dyn-search-grad-2": active ? searchGrad2 : "",
      "--dyn-search-grad-3": active ? searchGrad3 : "",
    } as MotionStyle,
    backdropStyle: { opacity } as MotionStyle,
    heroStyle: { scale, borderRadius: radius, transformOrigin: "center top" } as MotionStyle,
  };
}
