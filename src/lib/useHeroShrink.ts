"use client";

import { useEffect, useRef, useState } from "react";
import { useClinicalScrim } from "@/components/ui/ClinicalScrimPreview";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import type React from "react";
import { libraryHeroControls } from "./libraryHeroControls";
import {
  useMotionValue,
  useSpring,
  useTransform,
  type MotionStyle,
} from "framer-motion";

export type HeroShrinkMode = "detail" | "library";

/**
 * Permanent clean white surface & typography tokens for Detail pages.
 * Pairs with the dark inset hero card so reading content never flashes
 * from dark-to-white while scrolling.
 */
export const DETAIL_WHITE_PAGE_VARS: React.CSSProperties = {
  backgroundColor: "#ffffff",
  ["--v2-bg" as string]: "#ffffff",
  ["--v2-heading" as string]: "#0f172a",
  ["--v2-subtitle" as string]: "#64748b",
  ["--v2-body" as string]: "#374151",
  ["--v2-muted" as string]: "#64748b",
  ["--v2-toc-link" as string]: "#4b5563",
  ["--v2-toc-active" as string]: "var(--red-600)",
  ["--v2-toc-active-bg" as string]: "rgba(var(--red-600-rgb), 0.07)",
  ["--v2-border" as string]: "rgba(15, 23, 42, 0.08)",
  ["--v2-card-bg" as string]: "#ffffff",
  ["--hero-bottom-bg" as string]: "#060e1b",
  ["--summary-bg" as string]: "rgba(248, 250, 252, 0.9)",
  ["--summary-border" as string]: "rgba(15, 23, 42, 0.08)",
  ["--summary-accent" as string]: "#034EA2",
  ["--summary-text" as string]: "#1e293b",
  ["--summary-badge-bg" as string]: "#ffffff",
  ["--summary-badge-text" as string]: "#334155",
};

/**
 * Permanent crisp light-surface tokens (used on light-mode wrappers such as Blog lower bands & CSR).
 */
export const LIBRARY_WHITE_PAGE_VARS: React.CSSProperties = {
  backgroundColor: "#ffffff",
  color: "#0f172a",
  ["--dyn-heading" as string]: "#0f172a",
  ["--dyn-subtitle" as string]: "#475569",
  ["--dyn-muted" as string]: "#64748b",
  ["--dyn-eyebrow" as string]: "#64748b",
  ["--dyn-bubble-label" as string]: "#1e293b",
  ["--dyn-bubble-hover" as string]: "#0f172a",
  ["--dyn-bubble-active" as string]: "#cf171f",
  ["--dyn-bubble-border" as string]: "rgba(15, 23, 42, 0.16)",
  ["--dyn-bubble-bg" as string]: "#f8fafc",
  ["--dyn-arrow" as string]: "#334155",
  ["--dyn-arrow-hover" as string]: "#0f172a",
  ["--dyn-filter-border" as string]: "rgba(15, 23, 42, 0.16)",
  ["--dyn-filter-bg" as string]: "#ffffff",
  ["--dyn-filter-text" as string]: "#1e293b",
  ["--dyn-filter-bg-hover" as string]: "#f8fafc",
  ["--dyn-filter-text-hover" as string]: "#0f172a",
  ["--dyn-rail-all" as string]: "#1e293b",
  ["--dyn-rail-letter" as string]: "#1e293b",
  ["--dyn-rail-hover-bg" as string]: "rgba(15, 23, 42, 0.06)",
  ["--dyn-rail-hover-text" as string]: "#0f172a",
  ["--dyn-border" as string]: "rgba(15, 23, 42, 0.12)",
  ["--dyn-search-bg" as string]: "#ffffff",
  ["--dyn-search-border" as string]: "rgba(15, 23, 42, 0.18)",
  ["--dyn-search-outline-opacity" as string]: 0,
  ["--dyn-search-outline-hover-opacity" as string]: 0,
  ["--dyn-search-icon-grad-opacity" as string]: 0,
  ["--dyn-search-icon-plain-opacity" as string]: 1,
  ["--dyn-search-icon-color" as string]: "var(--slate-600)",
  ["--dyn-search-border-hover" as string]: "var(--slate-400)",
  ["--dyn-search-border-focus" as string]: "var(--blue-brand)",
  ["--dyn-search-shadow-focus" as string]: "var(--shadow-focus-ring)",
  ["--dyn-search-clear-hover-text" as string]: "var(--slate-900)",
  ["--dyn-search-clear-hover-bg" as string]: "var(--slate-100)",
  ["--dyn-search-text" as string]: "#0f172a",
  ["--dyn-search-placeholder" as string]: "#475569",
  ["--dyn-red-sel-bg" as string]: "rgba(237, 28, 36, 0.06)",
  ["--dyn-red-sel-border" as string]: "rgba(220, 38, 38, 0.65)",
  ["--dyn-red-sel-text" as string]: "#cf171f",
  ["--dyn-alpha-trigger-active-bg" as string]: "#fef2f2",
  ["--dyn-alpha-trigger-active-border" as string]: "#dc2626",
  ["--dyn-alpha-trigger-active-text" as string]: "#b91c1c",
  ["--dyn-alpha-badge-bg" as string]: "#ED1C24",
  ["--dyn-alpha-badge-color" as string]: "#ffffff",
  ["--dyn-alpha-letter-active-bg" as string]: "#fef2f2",
  ["--dyn-alpha-letter-active-text" as string]: "#b91c1c",
  ["--dyn-search-divider" as string]: "var(--color-border)",
  ["--featured-title-color" as string]: "#0f172a",
};

/**
 * Dark atmospheric hero surface tokens applied directly on the hero card so hero headings,
 * glass search pills, and metrics stay legible light-on-dark inside both Detail & Library heroes.
 */
export const HERO_DARK_SURFACE_VARS: React.CSSProperties = {
  color: "#ffffff",
  ["--v2-heading" as string]: "#ffffff",
  ["--v2-subtitle" as string]: "rgba(255, 255, 255, 0.84)",
  ["--v2-muted" as string]: "rgba(255, 255, 255, 0.72)",
  ["--v2-border" as string]: "rgba(255, 255, 255, 0.16)",
  ["--dyn-heading" as string]: "var(--white)",
  ["--dyn-subtitle" as string]: "var(--white)",
  ["--dyn-muted" as string]: "rgba(255, 255, 255, 0.70)",
  ["--dyn-eyebrow" as string]: "rgba(255, 255, 255, 0.66)",
  ["--dyn-search-bg" as string]: "rgba(255, 255, 255, 0.09)",
  ["--dyn-search-border" as string]: "rgba(255, 255, 255, 0.28)",
  ["--dyn-search-divider" as string]: "rgba(255, 255, 255, 0.12)",
  ["--dyn-search-text" as string]: "#ffffff",
  ["--dyn-search-placeholder" as string]: "rgba(255, 255, 255, 0.78)",
  ["--dyn-red-sel-bg" as string]: "rgba(237, 28, 36, 0.16)",
  ["--dyn-red-sel-border" as string]: "rgba(248, 113, 113, 0.78)",
  ["--dyn-red-sel-text" as string]: "#ff7b82",
  ["--dyn-alpha-trigger-active-bg" as string]: "rgba(255, 255, 255, 0.16)",
  ["--dyn-alpha-trigger-active-border" as string]: "rgba(255, 255, 255, 0.45)",
  ["--dyn-alpha-trigger-active-text" as string]: "#ffffff",
  ["--dyn-alpha-badge-bg" as string]: "#ffffff",
  ["--dyn-alpha-badge-color" as string]: "#060c18",
  ["--dyn-alpha-letter-active-bg" as string]: "rgba(255, 255, 255, 0.18)",
  ["--dyn-alpha-letter-active-text" as string]: "#ffffff",
  ["--stat-num-color" as string]: "#ffffff",
  ["--stat-label-color" as string]: "rgba(255, 255, 255, 0.75)",
  ["--stat-divider-color" as string]: "rgba(255, 255, 255, 0.1)",
};

/** Track native scroll to inset the hero as it leaves the fold. */
function useBlendScrollMetrics(mode: HeroShrinkMode) {
  const [isMobile, setIsMobile] = useState(false);
  const rawProgress = useMotionValue(0);
  const targetScaleVal = useMotionValue(mode === "detail" ? 0.88 : 0.92);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 175,
    damping: 28,
    mass: 0.45,
    restDelta: 0.001,
  });

  useEffect(() => {
    const syncMq = () => {
      if (typeof window === "undefined") return;
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile) {
        targetScaleVal.set((window.innerWidth - 32) / window.innerWidth);
      } else if (mode === "detail") {
        targetScaleVal.set(Math.min(0.92, Math.max(0.84, 1240 / window.innerWidth)));
      } else {
        targetScaleVal.set(0.92);
      }
    };
    syncMq();
    window.addEventListener("resize", syncMq, { passive: true });
    return () => window.removeEventListener("resize", syncMq);
  }, [mode, targetScaleVal]);

  useEffect(() => {
    const updateScroll = () => {
      const sy = window.scrollY || 0;
      const startScroll = 8;
      const endScroll = window.innerWidth <= 768 ? 220 : 300;
      const clamped = Math.max(0, Math.min(1, (sy - startScroll) / (endScroll - startScroll)));
      rawProgress.set(clamped);
    };

    updateScroll();
    if (typeof window !== "undefined" && window.scrollY > 8) {
      smoothProgress.jump(rawProgress.get());
    }
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [rawProgress, smoothProgress]);

  const heroScale = useTransform([smoothProgress, targetScaleVal], ([p, target]: number[]) => {
    const progress = Math.min(1, Math.max(0, p / 0.9));
    return 1 - (1 - target) * progress;
  });
  const heroRadius = useTransform(
    smoothProgress,
    [0, 0.9],
    ["0px", isMobile ? "16px" : "22px"]
  );
  const heroShadow = useTransform(
    smoothProgress,
    [0, 0.25, 0.9],
    [
      "0 0 0 rgba(0, 0, 0, 0)",
      "0 10px 28px -8px rgba(3, 18, 36, 0.20)",
      "0 20px 50px -10px rgba(3, 18, 36, 0.30), 0 10px 20px -5px rgba(3, 18, 36, 0.16)",
    ]
  );

  return {
    isMobile,
    smoothProgress,
    heroScale,
    heroRadius,
    heroShadow,
  };
}

/** Inset the detail hero over a steady white reading surface. */
export function useHeroShrink(mode: HeroShrinkMode) {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    isMobile,
    smoothProgress,
    heroScale,
    heroRadius,
    heroShadow,
  } = useBlendScrollMetrics(mode);

  const pageMotionStyle: MotionStyle = {
    ...DETAIL_WHITE_PAGE_VARS,
    backgroundColor: "#ffffff",
    color: "#374151",
    ["--featured-title-color" as string]: "#0f172a",
  };

  const wrapperStyle: React.CSSProperties = {
    position: "relative",
    backgroundColor: "#ffffff",
    width: "100%",
    overflowX: "clip",
  };

  const heroMotionStyle: MotionStyle = {
    ...HERO_DARK_SURFACE_VARS,
    position: "relative",
    zIndex: 1,
    backgroundColor: "#060e1b",
    scale: heroScale,
    borderRadius: heroRadius,
    boxShadow: heroShadow,
    overflow: "hidden",
    transformOrigin: "center top",
    willChange: "transform, border-radius",
  };

  return {
    containerRef,
    isMobile,
    progress: smoothProgress,
    wrapperStyle,
    heroMotionStyle,
    pageMotionStyle,
  };
}

/* Palette of the speciality directory at either end of the fold transition. */
const SPECIALITY_LISTING_VARS = {
  ...LIBRARY_WHITE_PAGE_VARS,
  color: "var(--dyn-heading)",
  "--dyn-heading": "light-dark(#0f172a, #ffffff)",
  "--dyn-subtitle": "light-dark(#475569, rgba(255, 255, 255, 0.78))",
  "--dyn-muted": "light-dark(#64748b, rgba(255, 255, 255, 0.60))",
  "--dyn-eyebrow": "light-dark(#64748b, rgba(255, 255, 255, 0.58))",
  "--dyn-bubble-label": "light-dark(#1e293b, rgba(255, 255, 255, 0.86))",
  "--dyn-bubble-hover": "light-dark(#0f172a, #ffffff)",
  "--dyn-bubble-active": "light-dark(#b91c1c, #ff6b72)",
  "--dyn-bubble-border": "light-dark(#cbd5e1, rgba(255, 255, 255, 0.22))",
  "--dyn-bubble-bg": "light-dark(#f8fafc, rgba(255, 255, 255, 0.06))",
  "--dyn-arrow": "light-dark(#334155, rgba(255, 255, 255, 0.80))",
  "--dyn-search-divider": "light-dark(var(--slate-400), rgba(255, 255, 255, 0.3))",
  "--dyn-arrow-hover": "light-dark(#0f172a, #ffffff)",
  "--dyn-filter-border": "light-dark(#cbd5e1, rgba(255, 255, 255, 0.22))",
  "--dyn-filter-bg": "light-dark(#ffffff, rgba(255, 255, 255, 0.06))",
  "--dyn-filter-text": "light-dark(#334155, rgba(255, 255, 255, 0.88))",
  "--dyn-filter-bg-hover": "light-dark(#f8fafc, rgba(255, 255, 255, 0.12))",
  "--dyn-filter-text-hover": "light-dark(#0f172a, #ffffff)",
  "--dyn-rail-all": "light-dark(#1e293b, rgba(255, 255, 255, 0.82))",
  "--dyn-rail-letter": "light-dark(#334155, rgba(255, 255, 255, 0.78))",
  "--dyn-rail-hover-bg": "light-dark(rgba(15, 23, 42, 0.06), rgba(255, 255, 255, 0.10))",
  "--dyn-rail-hover-text": "light-dark(#0f172a, #ffffff)",
  "--dyn-border": "light-dark(#e2e8f0, rgba(255, 255, 255, 0.14))",
  "--dyn-search-bg": "light-dark(#ffffff, rgba(255, 255, 255, 0.08))",
  "--dyn-search-border": "light-dark(#cbd5e1, rgba(255, 255, 255, 0.26))",
  "--dyn-search-border-hover": "light-dark(#94a3b8, rgba(255, 255, 255, 0.42))",
  "--dyn-search-border-focus": "light-dark(#034EA2, rgba(255, 255, 255, 0.48))",
  "--dyn-search-text": "light-dark(#0f172a, #ffffff)",
  "--dyn-search-placeholder": "light-dark(#475569, rgba(255, 255, 255, 0.78))",
  "--dyn-search-icon-color": "light-dark(#475569, #00C4FF)",
  "--dyn-search-grad-1": "light-dark(#475569, #ED1C24)",
  "--dyn-search-grad-2": "light-dark(#475569, #8B5CF6)",
  "--dyn-search-grad-3": "light-dark(#475569, #00C4FF)",
  "--dyn-search-clear-hover-text": "light-dark(#0f172a, #ffffff)",
  "--dyn-search-clear-hover-bg": "light-dark(#f1f5f9, rgba(255, 255, 255, 0.15))",
  "--dyn-red-sel-bg": "light-dark(#fef2f2, rgba(237, 28, 36, 0.16))",
  "--dyn-red-sel-border": "light-dark(#dc2626, rgba(248, 113, 113, 0.80))",
  "--dyn-red-sel-text": "light-dark(#b91c1c, #ff8a90)",
  "--dyn-alpha-trigger-active-bg": "light-dark(#fef2f2, rgba(255, 255, 255, 0.16))",
  "--dyn-alpha-trigger-active-border": "light-dark(#dc2626, rgba(255, 255, 255, 0.45))",
  "--dyn-alpha-trigger-active-text": "light-dark(#b91c1c, #ffffff)",
  "--dyn-alpha-badge-bg": "light-dark(#ED1C24, #ffffff)",
  "--dyn-alpha-badge-color": "light-dark(#ffffff, #060c18)",
  "--dyn-alpha-letter-active-bg": "light-dark(#fef2f2, rgba(255, 255, 255, 0.18))",
  "--dyn-alpha-letter-active-text": "light-dark(#b91c1c, #ffffff)",
  "--featured-title-color": "light-dark(#0f172a, #ffffff)",
};

/** Inset the hero while the surrounding listing changes colour. */
export function useLibraryHeroBlendShrink() {
  const { isMobile, smoothProgress, heroScale, heroRadius, heroShadow } = useBlendScrollMetrics("library");
  const reduceMotion = usePrefersReducedMotion();
  const version = useClinicalScrim();
  const whitePage = useTransform(smoothProgress, p =>
    `color-mix(in srgb, var(--white), var(--slate-50) ${reduceMotion ? 0 : Math.max(0, Math.min(1, p)) * 100}%)`
  );
  const specialityPage = useTransform(smoothProgress, [0, .22, .65, 1], ["#060c18", "#0b1426", "#eef3f9", "#ffffff"]);
  const surfaceLightness = useTransform(smoothProgress, [0, .18, .65, 1], [0, 8, 94, 100]);
  const softerPage = useTransform(surfaceLightness, amount =>
    `color-mix(in srgb, var(--color-library-v3-surface), var(--white) ${amount}%)`
  );
  const scheme = useTransform(smoothProgress, p => {
    const threshold = version === "v4" || version === "v5" ? .32 : version === "v3" ? .24 : .32;
    return p < threshold ? "dark" : "light";
  });
  const v4SurfaceLightness = useTransform(smoothProgress, [0, .1, .34, .62, .84], [0, 14, 54, 92, 100]);
  const v4Page = useTransform(v4SurfaceLightness, amount =>
    `color-mix(in srgb, var(--color-library-v3-surface), var(--white) ${amount}%)`
  );
  const v5Page = useTransform(v4SurfaceLightness, amount =>
    `color-mix(in srgb, color-mix(in srgb, var(--color-library-v3-surface) 80%, rgb(var(--color-speciality-scrim-rgb))), var(--white) ${amount}%)`
  );
  const isFullFoldVariant = version === "v4" || version === "v5";
  const isSofterFold = version === "v3" || isFullFoldVariant;
  const pageBgColor = { v1: whitePage, v2: specialityPage, v3: softerPage, v4: v4Page, v5: v5Page }[version];
  const pageMotionStyle: MotionStyle = {
    ...(version === "v1" ? LIBRARY_WHITE_PAGE_VARS : SPECIALITY_LISTING_VARS),
    ...(isFullFoldVariant && {
      "--dyn-search-bg": "light-dark(#ffffff, rgba(22, 28, 36, 0.42))",
      "--dyn-search-border": "light-dark(#cbd5e1, rgba(255, 255, 255, 0.16))",
      "--dyn-search-border-hover": "light-dark(#94a3b8, rgba(255, 255, 255, 0.30))",
      "--dyn-search-border-focus": "light-dark(#034EA2, rgba(255, 255, 255, 0.42))",
      "--dyn-search-shadow-rest": "light-dark(none, 0 16px 40px -10px rgba(0, 0, 0, 0.35), inset 0 1px 1.5px rgba(255, 255, 255, 0.14))",
      "--dyn-search-outline-opacity": "light-dark(0.38, 0.45)",
      "--dyn-search-outline-hover-opacity": "light-dark(0.56, 0.85)",
      "--dyn-filter-bg": "light-dark(#ffffff, rgba(22, 28, 36, 0.42))",
      "--dyn-filter-border": "light-dark(#cbd5e1, rgba(255, 255, 255, 0.16))",
      "--dyn-filter-bg-hover": "light-dark(#f8fafc, rgba(22, 28, 36, 0.56))",
      "--dyn-bubble-bg": "light-dark(#f8fafc, rgba(22, 28, 36, 0.42))",
      "--dyn-bubble-border": "light-dark(#cbd5e1, rgba(255, 255, 255, 0.18))",
    }),
    colorScheme: version === "v1" ? "light" : scheme,
    backgroundColor: pageBgColor,
    ["--clinical-fold-edge" as string]: version === "v5"
      ? "color-mix(in srgb, var(--color-library-v3-surface) 80%, rgb(var(--color-speciality-scrim-rgb)))"
      : isSofterFold
      ? "var(--color-library-v3-surface)"
      : "rgb(var(--color-speciality-scrim-rgb))",
    ...(isSofterFold && {
      "--scrim-foot-rgb": "var(--color-library-v3-surface-rgb)",
      "--library-hero-extension": "var(--library-title-pair)",
      "--library-search-margin": "calc(var(--hero-content-gap) - var(--hero-pad-bottom) - var(--library-title-pair) - var(--hero-dock-offset))",
      "--speciality-fold-height": "var(--library-title-pair)",
    }),
    ["--color-library-hero-base" as string]: pageBgColor,
  };

  const heroMotionStyle: MotionStyle = {
    ...HERO_DARK_SURFACE_VARS,
    position: "relative",
    zIndex: 1,
    backgroundColor: "var(--color-library-hero-base)",
    scale: reduceMotion ? 1 : heroScale,
    borderRadius: reduceMotion ? 0 : heroRadius,
    boxShadow: reduceMotion ? "none" : heroShadow,
    overflow: "hidden",
    transformOrigin: "center top",
    willChange: "transform, border-radius, box-shadow, background-color",
  };

  return {
    progress: smoothProgress,
    isMobile,
    heroScale: reduceMotion ? 1 : heroScale,
    heroRadius: reduceMotion ? 0 : heroRadius,
    heroShadow: reduceMotion ? "none" : heroShadow,
    pageMotionStyle,
    heroMotionStyle:
      version === "v4" || version === "v5"
        ? ({
            ...heroMotionStyle,
            backgroundColor: "transparent",
            boxShadow: "none",
            "--dyn-heading": "var(--white)",
            "--dyn-subtitle": "var(--white)",
            "--hero-parameter-value": "var(--white)",
            "--hero-parameter-label": "rgba(var(--white-rgb), 0.78)",
            "--stat-divider-color": "rgba(var(--white-rgb), 0.14)",
          } as MotionStyle)
        : heroMotionStyle,
    pageBgColor,
    isFullFoldStage: version === "v4" || version === "v5",
  };
}
