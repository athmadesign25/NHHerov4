"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import AnimatedGradientWaves from "./AnimatedGradientWaves";
import SkeletonResultsCanvas from "./SkeletonResultsCanvas";
import SearchResultsCanvas from "./SearchResultsCanvas";
import { SearchBookingVariantProvider, SearchBookingVariantSwitcher } from "./searchBookingVariant";
import { CARDIOLOGY_RESULTS, getSearchResults, type SearchResultsData } from "./searchData";
import { extractCurrentPageContext, type PagePulseContext } from "./pageContext";
import styles from "./NHSearchExperience.module.css";

interface PagePulseModalProps {
  onClose: () => void;
  conditionTitle?: string;
  pulseQuery?: string;
  initialLocation?: string;
}

function hasActiveExternalModal(target?: EventTarget | null): boolean {
  const modalSelectors =
    '[data-design-a-booking-layer], [data-booking-focus], [data-booking-active="true"], [role="dialog"][aria-modal="true"]:not(#nh-active-search-modal), dialog[open], :popover-open';
  if (target instanceof Element && target.closest(modalSelectors)) return true;
  return Boolean(document.querySelector(modalSelectors));
}

/**
 * Unified Search Pulse overlay triggered from detail/content page FABs.
 * Uses the exact same white frosted Search Results Pulse UI shell, live API
 * specialist lookup, in-place V2 booking, and page-aware summarization.
 */
export default function PagePulseModal({
  onClose,
  conditionTitle,
  pulseQuery,
  initialLocation = "Bangalore",
}: PagePulseModalProps) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [mounted, setMounted] = useState(false);
  const [winSize, setWinSize] = useState({ w: 1200, h: 800 });
  const [selectedLocation, setSelectedLocation] = useState(initialLocation);
  const [pageContext, setPageContext] = useState<PagePulseContext | null>(null);
  const [query, setQuery] = useState(conditionTitle || "");
  const [resultsData, setResultsData] = useState<SearchResultsData>(CARDIOLOGY_RESULTS);
  const [isLoading, setIsLoading] = useState(true);
  const savedScrollY = useRef(0);
  const requestId = useRef(0);

  // Sync mount + viewport metrics
  useEffect(() => {
    setMounted(true);
    const updateSize = () => {
      const vv = window.visualViewport;
      setWinSize({
        w: Math.round(vv?.width ?? window.innerWidth),
        h: Math.round(vv?.height ?? window.innerHeight),
      });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    window.visualViewport?.addEventListener("resize", updateSize);
    return () => {
      window.removeEventListener("resize", updateSize);
      window.visualViewport?.removeEventListener("resize", updateSize);
    };
  }, []);

  // Extract live page context + fetch live matching specialists for this page
  useEffect(() => {
    const ctx = extractCurrentPageContext({ pathname, conditionTitle, pulseQuery });
    setPageContext(ctx);
    setQuery(ctx.searchTopic);

    const req = ++requestId.current;
    setIsLoading(true);

    void Promise.all([
      getSearchResults(ctx.searchTopic, selectedLocation).then((res) =>
        res.doctors.length > 0 ? res : getSearchResults("cardiology", selectedLocation)
      ),
      new Promise((resolve) => setTimeout(resolve, 320)),
    ])
      .then(([res]) => {
        if (req !== requestId.current) return;
        setResultsData(res);
      })
      .catch(() => {
        // Keep graceful fallback results
      })
      .finally(() => {
        if (req === requestId.current) setIsLoading(false);
      });
  }, [pathname, conditionTitle, pulseQuery]);

  // Freeze background page scroll (Lenis + body overflow) while modal is open
  useEffect(() => {
    if (typeof window === "undefined") return;

    const getLenis = () =>
      (window as unknown as { __lenis?: { stop: () => void; start: () => void; scrollTo?: (y: number, opts?: { immediate?: boolean }) => void } }).__lenis ||
      (window as unknown as { lenis?: { stop: () => void; start: () => void; scrollTo?: (y: number, opts?: { immediate?: boolean }) => void } }).lenis ||
      null;

    savedScrollY.current = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    const lenis = getLenis();
    if (lenis && typeof lenis.stop === "function") lenis.stop();

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const preventBackdropScroll = (e: WheelEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      const modalEl = document.getElementById("nh-active-search-modal");
      if (modalEl && (modalEl === target || modalEl.contains(target))) return;
      if (hasActiveExternalModal(target)) return;
      if (e.cancelable) e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (e.defaultPrevented || hasActiveExternalModal(e.target)) return;
        onClose();
      }
    };

    window.addEventListener("wheel", preventBackdropScroll, { passive: false });
    window.addEventListener("touchmove", preventBackdropScroll, { passive: false });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("wheel", preventBackdropScroll);
      window.removeEventListener("touchmove", preventBackdropScroll);
      window.removeEventListener("keydown", handleKeyDown);

      const activeLenis = getLenis();
      if (activeLenis && typeof activeLenis.start === "function") {
        activeLenis.start();
        if (typeof activeLenis.scrollTo === "function") {
          activeLenis.scrollTo(savedScrollY.current, { immediate: true });
        }
      }
      window.scrollTo({ top: savedScrollY.current, behavior: "instant" as ScrollBehavior });
    };
  }, [onClose]);

  const handleNavigateOut = (targetHref: string) => {
    onClose();
    setTimeout(() => {
      router.push(targetHref);
    }, 180);
  };

  if (!mounted) return null;

  const isPhone = winSize.w <= 640;
  const isNarrowPhone = winSize.w <= 390;
  const isLandscapePhone = winSize.h > 0 && winSize.h <= 520;
  const isMobile = winSize.w <= 900 || isLandscapePhone;
  const modalTargetWidth = isMobile
    ? Math.max(280, winSize.w - (isNarrowPhone ? 12 : isPhone ? 16 : 28))
    : Math.min(1080, winSize.w - 48);
  const expandedModalHeight = isMobile
    ? Math.max(300, winSize.h - (isLandscapePhone ? 16 : isPhone ? 24 : 36))
    : Math.min(790, winSize.h - 48);

  return createPortal(
    <SearchBookingVariantProvider>
      <div
        id="nh-search-overlay-root"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: isLandscapePhone ? "8px 8px" : isNarrowPhone ? "10px 6px" : isPhone ? "12px 8px" : "24px 20px",
          pointerEvents: "auto",
        }}
      >
        {/* Frosted glass backdrop matching Search Results */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.1 : 0.28, ease: "easeOut" }}
          onClick={(e) => {
            if (hasActiveExternalModal(e.target)) return;
            onClose();
          }}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            background: "rgba(10, 15, 28, 0.34)",
            backdropFilter: "blur(24px) saturate(160%)",
            WebkitBackdropFilter: "blur(24px) saturate(160%)",
          }}
        />

        {/* Ambient Gradient Waves glow matching Search Results */}
        {!isMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.4, ease: "easeOut" }}
            aria-hidden="true"
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 2,
              pointerEvents: "none",
              overflow: "hidden",
            }}
          >
            <AnimatedGradientWaves
              amplitude={1.35}
              blend={0.5}
              speed={0.85}
              opacity={0.92}
            />
          </motion.div>
        )}

        {/* Main Search Pulse Modal Shell */}
        <div
          className={styles.modalWithAmbientWrap}
          style={{
            position: "relative",
            display: "flex",
            justifyContent: "center",
            width: modalTargetWidth,
            height: expandedModalHeight,
            maxHeight: expandedModalHeight,
            zIndex: 3,
          }}
        >
          <motion.div
            id="nh-active-search-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Pulse AI assistant for ${pageContext?.title || conditionTitle || "this page"}`}
            className={`${styles.searchShell} ${styles.stateResults} ${styles.themeWhite}`}
            data-search-theme="white"
            data-lenis-prevent="true"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: "relative",
              zIndex: 2,
              width: "100%",
              height: expandedModalHeight,
              maxHeight: expandedModalHeight,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              overscrollBehavior: "contain",
              margin: 0,
              boxSizing: "border-box",
              borderRadius: isPhone ? 18 : 24,
            }}
          >
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="page-pulse-skeleton"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}
                >
                  <SkeletonResultsCanvas
                    query={query || pageContext?.title || "Finding specialists..."}
                    selectedLocation={selectedLocation}
                    onClose={onClose}
                    onSelectLocation={setSelectedLocation}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="page-pulse-results"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}
                >
                  <SearchResultsCanvas
                    query={query || pageContext?.searchTopic || "cardiology"}
                    results={resultsData}
                    onEditSearch={() => undefined}
                    onClose={onClose}
                    onNavigateOut={handleNavigateOut}
                    selectedLocation={selectedLocation}
                    onSelectLocation={setSelectedLocation}
                    pageContext={pageContext ?? undefined}
                    alwaysShowPulseBar
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <SearchBookingVariantSwitcher />
      </div>
    </SearchBookingVariantProvider>,
    document.body
  );
}
