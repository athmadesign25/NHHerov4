"use client";

import { useEffect, useState } from "react";
import { useMotionValue, useReducedMotion, useSpring, useTransform, type MotionStyle } from "framer-motion";

/** Same scroll range, spring and colour stops as the shared listing heroes. */
export function useDiscoveryHeroMotion(enabled: boolean) {
  const reducedMotion = useReducedMotion();
  const [desktop, setDesktop] = useState(false);
  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 220, damping: 32, mass: .45, restDelta: .001,
  });
  useEffect(() => {
    if (!enabled) return;
    const media = window.matchMedia("(min-width: 901px)");
    const sync = () => {
      setDesktop(media.matches);
      const next = Math.min(1, Math.max(0, (window.scrollY - 8) / 272));
      rawProgress.set(next);
      if (reducedMotion) smoothProgress.jump(next);
    };
    sync();
    // Restored routes must start at their actual colour, without a dark flash.
    smoothProgress.jump(rawProgress.get());
    window.addEventListener("scroll", sync, { passive: true });
    media.addEventListener("change", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      media.removeEventListener("change", sync);
    };
  }, [enabled, rawProgress, reducedMotion, smoothProgress]);

  const backgroundColor = useTransform(smoothProgress, [0, .22, .65, 1], ["#060c18", "#0b1426", "#eef3f9", "#ffffff"]);
  const heroBackground = useTransform(smoothProgress, [0, .16, .55, 1], ["rgba(6,14,27,0)", "#060e1b", "#060e1b", "#060e1b"]);
  const scale = useTransform(smoothProgress, [0, .9], [1, .92]);
  const borderRadius = useTransform(smoothProgress, [0, .9], [0, 22]);
  const boxShadow = useTransform(smoothProgress, [0, .25, .9], [
    "0 0px 0px 0px rgba(3,18,36,0), 0 0px 0px 0px rgba(3,18,36,0)",
    "0 10px 28px -8px rgba(3,18,36,.20), 0 0px 0px 0px rgba(3,18,36,0)",
    "0 20px 50px -10px rgba(3,18,36,.30), 0 10px 20px -5px rgba(3,18,36,.16)",
  ]);
  const text = useTransform(smoothProgress, [0, .2, .52, 1], ["rgba(255,255,255,.88)", "rgba(255,255,255,.88)", "#334155", "#334155"]);
  const border = useTransform(smoothProgress, [0, .2, .52, 1], ["rgba(255,255,255,.22)", "rgba(255,255,255,.22)", "#cbd5e1", "#cbd5e1"]);
  const surface = useTransform(smoothProgress, [0, .2, .52, 1], ["rgba(255,255,255,.08)", "rgba(255,255,255,.08)", "#ffffff", "#ffffff"]);
  const hover = useTransform(smoothProgress, [0, .2, .52, 1], ["rgba(255,255,255,.12)", "rgba(255,255,255,.12)", "#f8fafc", "#f8fafc"]);
  const ink = useTransform(smoothProgress, [0, .2, .52, 1], ["#ffffff", "#ffffff", "#0f172a", "#0f172a"]);
  const placeholder = useTransform(smoothProgress, [0, .2, .52, 1], ["rgba(255,255,255,.78)", "rgba(255,255,255,.78)", "#475569", "#475569"]);
  const selectedText = useTransform(smoothProgress, [0, .2, .52, 1], ["#ff8a90", "#ff8a90", "#b91c1c", "#b91c1c"]);
  const selectedSurface = useTransform(smoothProgress, [0, .2, .52, 1], ["rgba(248,113,113,.16)", "rgba(248,113,113,.16)", "#fef2f2", "#fef2f2"]);

  return {
    pageStyle: { backgroundColor } as MotionStyle,
    heroStyle: {
      backgroundColor: heroBackground,
      ...(desktop && !reducedMotion ? { scale, borderRadius, boxShadow } : {}),
    } as MotionStyle,
    toolbarStyle: {
      "--review-page-bg": backgroundColor,
      "--review-search-text": ink,
      "--review-placeholder": placeholder,
      "--d3-ui-text": text,
      "--d3-ui-neutral-ink": text,
      "--d3-ui-ink-hover": ink,
      "--d3-ui-border": border,
      "--d3-ui-neutral-border": border,
      "--d3-control-surface": surface,
      "--d3-control-muted": hover,
      "--d3-ui-hover": hover,
      "--d3-ui-selection-label": selectedText,
      "--d3-ui-selection": selectedText,
      "--d3-ui-selection-surface": selectedSurface,
    } as MotionStyle,
  };
}
