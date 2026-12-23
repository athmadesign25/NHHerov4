"use client";

import React, { useState, useEffect, useRef, useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { bannerCollapse } from "@/components/marketing/MarketingDrawer/bannerCollapse";
import AnnouncementCenter from "@/components/marketing/AnnouncementCenter/AnnouncementCenter";
import { announcementStore } from "@/components/marketing/AnnouncementCenter/announcementStore";
import { isHomeRoute } from "@/lib/homeRoutes";
import { searchDockProgress } from "./dockProgress";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion, useMotionValue, useTransform, useMotionValueEvent, MotionValue } from "framer-motion";
import { Search, X, Mic, Sparkles } from "lucide-react";
import Lottie from "lottie-react";
import pulseAnimation from "../../../../public/assets/pulse animation.json";
import styles from "./NHSearchExperience.module.css";
import DefaultSearchPrompt from "./DefaultSearchPrompt";
import ActiveSearchCanvas from "./ActiveSearchCanvas";
import SearchResultsCanvas from "./SearchResultsCanvas";
import SkeletonResultsCanvas from "./SkeletonResultsCanvas";
import PulseAIView from "./PulseAIView";
import PulseAIWorkspace from "@/features/pulse-ai/PulseAIWorkspace";
import { SearchBookingVariantProvider, SearchBookingVariantSwitcher } from "./searchBookingVariant";
import AnimatedGradientWaves from "./AnimatedGradientWaves";
import {
  getSearchResults,
  SearchResultsData,
  CARDIOLOGY_RESULTS,
  countWords,
  enforceWordLimit,
  MAX_SEARCH_WORDS
} from "./searchData";
import { analyzePulseIntent } from "./pulseClinicalEngine";
import { playFemaleEmpatheticVoice } from "./voiceSynthesizer";

/**
 * Formal Search Experience State Machine:
 * - 'landing': Neutral default floating prompt integrated in homepage hero
 * - 'active': Expanded canvas (State 2) — empty waiting to type OR live predictive sentence completion
 * - 'skeleton': Doctor and care placeholders while the search resolves
 * - 'results': Full search results canvas with doctors, treatments, articles, and tags
 * - 'pulse': Attached Pulse AI window with navigation back to search results
 */
const ISLAND_READY_PROGRESS = 0.34;

export type SearchState = "landing" | "active" | "skeleton" | "results" | "pulse";

export interface AnchorRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface NHSearchExperienceProps {
  /** Optional callback to notify parent hero (e.g. to dim video or slide headlines) */
  onOpenChange?: (isOpen: boolean) => void;
  /** Optional initial state */
  initialState?: SearchState;
  /** Optional initial location */
  initialLocation?: string;
  /** Optional trigger when user requests deep Pulse AI assistance */
  onOpenPulseAI?: (query: string) => void;
  /** Optional scroll progress motion value to drive the continuous morph into the floating control */
  scrollProgress?: MotionValue<number>;
  /** Optional anchor rect from hero spacer */
  anchorRect?: AnchorRect;
  islandActionsPreview?: boolean;
}

function hasActiveExternalModal(target?: EventTarget | null): boolean {
  const modalSelectors =
    '[data-design-a-booking-layer], [data-booking-focus], [data-booking-active="true"], [role="dialog"][aria-modal="true"]:not(#nh-active-search-modal), dialog[open], :popover-open';
  if (target instanceof Element && target.closest(modalSelectors)) return true;
  return Boolean(document.querySelector(modalSelectors));
}

export default function NHSearchExperience({
  onOpenChange,
  initialState = "landing",
  initialLocation = "Bangalore",
  onOpenPulseAI,
  scrollProgress,
  anchorRect,
  islandActionsPreview = false,
}: NHSearchExperienceProps) {
  const prefersReducedMotion = useReducedMotion();

  // SSR-safety for window calculations
  const [mounted, setMounted] = useState(false);
  const [winSize, setWinSize] = useState({ w: 1200, h: 800 });

  // Search Experience Theme: "white" (primary Figma experience)
  const [searchTheme, setSearchTheme] = useState<"dark" | "white">("white");

  useEffect(() => {
    if (typeof window !== "undefined") {
      document.documentElement.setAttribute("data-search-theme", "white");
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    setWinSize({ w: window.innerWidth, h: window.innerHeight });

    const handleResize = () => {
      const vv = window.visualViewport;
      setWinSize({
        w: Math.round(vv?.width ?? window.innerWidth),
        h: Math.round(vv?.height ?? window.innerHeight),
      });
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    window.visualViewport?.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
    };
  }, []);

  const isPhone = winSize.w <= 640;
  const isNarrowPhone = winSize.w <= 390;
  const isLandscapePhone = winSize.h > 0 && winSize.h <= 520;
  const isMobile = winSize.w <= 900 || isLandscapePhone;
  const isMiniTab = !isPhone && !isLandscapePhone && winSize.w <= 900;
  const isShortDesktop = !isMobile && winSize.h > 0 && winSize.h <= 760;
  const router = useRouter();
  const hasHomeIslandFeather = isHomeRoute(usePathname());

  // Floating search / Pulse AI modal state (when triggered from docked control in fold 2+)
  const [isDocked, setIsDocked] = useState(false);
  const [isIslandReady, setIsIslandReady] = useState(false);
  const [isDockExitVisible, setIsDockExitVisible] = useState(false);
  const [isPulseWorkspaceOpen, setIsPulseWorkspaceOpen] = useState(false);
  const [pulseInitialQuery, setPulseInitialQuery] = useState("");
  const collapseMode = useSyncExternalStore(bannerCollapse.subscribe, bannerCollapse.get, bannerCollapse.getServerSnapshot);
  const announcements = useSyncExternalStore(announcementStore.subscribe, announcementStore.get, announcementStore.getServerSnapshot);
  const bannerBubble = announcements.length > 0;

  // Motion values for continuous morphing
  const hasScroll = Boolean(scrollProgress);
  const defaultProgress = useMotionValue(0);
  const baseProgress = scrollProgress || defaultProgress;

  // Accelerate the scroll animation on mobile so it completes in 40% of the normal distance
  // This makes the transition to bottom island feel much cleaner and more responsive
  const fastMobileProgress = useTransform(baseProgress, [0, 0.4], [0, 1]);
  // Announcements wait for the existing search morph to finish.
  const activeProgress = isMobile ? fastMobileProgress : baseProgress;
  useEffect(() => {
    setIsIslandReady(activeProgress.get() >= ISLAND_READY_PROGRESS);
  }, [activeProgress]);

  // Starting dimensions (Hero anchor)
  const startWidth = isMobile
    ? Math.min(winSize.w - (isNarrowPhone ? 24 : 32), isLandscapePhone ? 560 : 620)
    : (anchorRect?.width || Math.min(840, winSize.w - 48));
  const startHeight = isLandscapePhone
    ? 84
    : isMobile
    ? 96
    : (anchorRect ? Math.max(isShortDesktop ? 120 : 132, anchorRect.height) : 132);
  const startTop = isMobile
    ? (anchorRect?.top ?? (winSize.h > 0 ? Math.max(76, winSize.h - (isLandscapePhone ? 68 : 116) - startHeight) : 420))
    : (anchorRect ? anchorRect.top : (winSize.h > 0 ? winSize.h / 2 - 72 : 300));
  const startLeft = isMobile ? Math.round((winSize.w - startWidth) / 2) : (anchorRect?.left || Math.round((winSize.w - startWidth) / 2));

  // Apple Spotlight Bottom Floating Island Dimensions
  const bubbleGap = isNarrowPhone ? 6 : (isPhone || isLandscapePhone) ? 8 : 10;
  const defaultActionWidth = isNarrowPhone ? 58 : 65;
  const showInlineActions = islandActionsPreview && !isMobile;
  const appointmentExtraWidth = islandActionsPreview && isMobile ? 16 : 0;
  const bubbleWidth1 = showInlineActions ? 164 : defaultActionWidth + appointmentExtraWidth;
  const bubbleWidth2 = showInlineActions ? 146 : defaultActionWidth;
  const appointmentLabel = showInlineActions ? "Book Appointment" : islandActionsPreview ? "Appointments" : "Book Appt";
  const checkupsLabel = showInlineActions ? "Health Checkups" : "Checkups";
  const bubbleWidth3 = isNarrowPhone ? 42 : 46;
  const bubblesCount = bannerBubble ? 3 : 2;
  const bubblesTotalWidth = bubbleWidth1 + bubbleWidth2 + (bannerBubble ? bubbleWidth3 : 0) + bubbleGap * (bubblesCount - 1);
  const dockOuterPadding = isNarrowPhone ? 16 : isPhone ? 24 : 32;
  const mobileSpotlightMaxWidth = (isMiniTab || isLandscapePhone ? 280 : 210) - appointmentExtraWidth;

  const spotlightWidth = isMobile
    ? Math.max(108, Math.min(mobileSpotlightMaxWidth, winSize.w - dockOuterPadding - bubblesTotalWidth - bubbleGap))
    : Math.min(360, Math.max(240, winSize.w - 48 - bubblesTotalWidth - bubbleGap));
  const spotlightHeight = isLandscapePhone ? 42 : 46;
  const islandTotalWidth = spotlightWidth + bubbleGap + bubblesTotalWidth;
  const islandLeft = Math.max(8, Math.round((winSize.w - islandTotalWidth) / 2));

  // Raised above the bottom edge by the height of the compact search for an elevated floating dock
  const baseDockClearance = isLandscapePhone ? 10 : isMobile ? 16 : isShortDesktop ? 18 : 28;
  // Island actions preview: the desktop dock sits 30% closer to the viewport edge.
  const dockClearance = islandActionsPreview && !isMobile ? Math.round(baseDockClearance * 0.7) : baseDockClearance;
  const bottomClearance = dockClearance;
  // Preview blur ends at the island's mid-height on desktop and at its top edge on mobile.
  const atmosphereHeight = bottomClearance + (islandActionsPreview && isMobile ? spotlightHeight : spotlightHeight / 2);
  const targetTop = winSize.h > 0 ? Math.max(8, winSize.h - bottomClearance - spotlightHeight) : 600;
  const targetLeft = islandLeft;

  // Hero Outside Buttons Dimensions & Starting Coordinates
  const heroBtn1Width = isPhone ? 156 : 180;
  const heroBtn2Width = isPhone ? 188 : 218;
  const heroBtnGap = isPhone ? 8 : 12;
  const heroRowWidth = heroBtn1Width + heroBtnGap + heroBtn2Width;
  const heroRowLeft = Math.round(startLeft + (startWidth - heroRowWidth) / 2);

  const heroBtn1Left = heroRowLeft;
  const heroBtn2Left = heroRowLeft + heroBtn1Width + heroBtnGap;
  const heroBtnTop = startTop + startHeight + 14;
  const heroBtnHeight = isPhone ? 38 : 40;
  const heroBtnRadius = 12;

  // Docked Buttons Target Coordinates (flanking the Spotlight pill at the bottom dock)
  const dockBtn1Left = targetLeft + spotlightWidth + bubbleGap;
  const dockBtn2Left = dockBtn1Left + bubbleWidth1 + bubbleGap;
  const dockBtn3Left = dockBtn2Left + bubbleWidth2 + bubbleGap;

  const [isMorphing, setIsMorphing] = useState(false);

  useMotionValueEvent(activeProgress, "change", (latest) => {
    setIsIslandReady(latest >= ISLAND_READY_PROGRESS);
    searchDockProgress.set(latest);
    setIsMorphing(latest > 0.02 && latest < 0.35);
    const docked = latest >= 0.22;
    setIsDocked(docked);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("nh:search-docked", { detail: { isDocked: docked } }));
    }
  });

  // ── 3-Stage Choreography: Center Down -> Minimize Length -> Water-Drop Bubbles ──
  // Stage 1 (0.02 -> 0.14): Take search bar center down & round into pill
  // Stage 2 (0.14 -> 0.24): Minimize length/width & shift to left dock position
  // Stage 3 (0.22 -> 0.34): Out of the search bar, bubbles pop out like water droplets

  // Stage 1: Glides straight down to bottom center & rounds into compact pill
  const composerTop = useTransform(activeProgress, [0.02, 0.14], [startTop, targetTop]);
  const composerHeight = useTransform(activeProgress, [0.02, 0.14], [startHeight, spotlightHeight]);
  const composerRadius = useTransform(activeProgress, [0.02, 0.14], [20, 9999]);
  const atmosphereOpacity = useTransform(activeProgress, [0.18, 0.34], [0, 1]);
  const composerPaddingTop = useTransform(activeProgress, [0.02, 0.14], [isMobile ? 12 : 18, 0]);
  const composerPaddingBottom = useTransform(activeProgress, [0.02, 0.14], [isMobile ? 10 : 12, 0]);

  // Stage 2: Stays centered wide during Stage 1 (0.02 -> 0.14), then minimizes width & glides left in Stage 2 (0.14 -> 0.24)
  const composerLeft = useTransform(activeProgress, [0.02, 0.14, 0.24], [startLeft, startLeft, targetLeft]);
  const composerWidth = useTransform(activeProgress, [0.02, 0.14, 0.24], [startWidth, startWidth, spotlightWidth]);
  const composerPaddingX = useTransform(activeProgress, [0.02, 0.14, 0.24], [isMobile ? 14 : 22, isMobile ? 14 : 22, isMobile ? 10 : 14]);

  // Inside content immediately blurs & dissolves on initial scroll before shape morphs
  // Eliminates all cluttered text/buttons during transition ("kachra inside transition")
  const promptOpacity = useTransform(activeProgress, [0.005, 0.032], [1, 0]);
  const promptBlur = useTransform(activeProgress, [0.005, 0.032], ["blur(0px)", "blur(12px)"]);
  const spotlightOpacity = useTransform(activeProgress, [0.08, 0.16], [0, 1]);

  // Stage 3: WATER DROP BUBBLE EJECTION
  // Starts ONLY after search bar has minimized its length at targetLeft
  // Origin: emerging right from the right edge of the minimized search bar
  const bubbleOrigin = targetLeft + spotlightWidth - 10;

  // Water-Bubble 1 (Book Appointment): Ejects out of right edge of minimized search pill
  const btn1Top = useTransform(activeProgress, [0.22, 0.28], [targetTop, targetTop]);
  const btn1Left = useTransform(activeProgress, [0.22, 0.28], [bubbleOrigin, dockBtn1Left]);
  const btn1Opacity = useTransform(activeProgress, [0.22, 0.24], [0, 1]);
  const btn1Scale = useTransform(activeProgress, [0.22, 0.26, 0.29], [0, 1.08, 1.0]);

  // Water-Bubble 2 (Book Tests & Checkups): Ejects in synchronized wave behind Bubble 1
  const btn2Top = useTransform(activeProgress, [0.25, 0.31], [targetTop, targetTop]);
  const btn2Left = useTransform(activeProgress, [0.25, 0.31], [bubbleOrigin, dockBtn2Left]);
  const btn2Opacity = useTransform(activeProgress, [0.25, 0.27], [0, 1]);
  const btn2Scale = useTransform(activeProgress, [0.25, 0.29, 0.32], [0, 1.08, 1.0]);

  // Water-Bubble 3 (QR Code App Download): Ejects next to Bubble 2 (desktop only)

  // Secondary buttons and prompt cross-fades
  const controlsOpacity = useTransform(activeProgress, [0.02, 0.08], [1, 0]);
  const controlsHeight = useTransform(activeProgress, [0.02, 0.10], ["36px", "0px"]);
  const controlsMarginBottom = useTransform(activeProgress, [0.02, 0.10], [isMobile ? "6px" : "18px", "0px"]);

  // Moving gradient border around landing search bar edges
  const landingBorderOpacity = searchTheme === "white" ? 0.75 : 0.95;
  const gradientBorderOpacity = useTransform(activeProgress, [0.0, 0.10, 0.24], [landingBorderOpacity, 0.50, 0.18]);

  // Translucent dark glass for default landing prompt, smoothly deepening as it docks into the bottom pill
  const composerBg = useTransform(
    activeProgress,
    [0.0, 0.12, 0.24],
    [
      "rgba(22, 28, 36, 0.28)",
      "rgba(22, 28, 36, 0.36)",
      "rgba(20, 26, 36, 0.46)"
    ]
  );

  // Section-aware contextual placeholder for docked Spotlight Search
  const shortDockedCopy = isMobile && !islandActionsPreview;
  const narrowDockedCopy = shortDockedCopy && isNarrowPhone;
  const defaultDockedPlaceholder = narrowDockedCopy
    ? "Search..."
    : shortDockedCopy
    ? "Search doctors, tests..."
    : "Search doctors, symptoms, packages...";
  const [dockedPlaceholder, setDockedPlaceholder] = useState(defaultDockedPlaceholder);

  // Section theme detection: probes what section is directly underneath the docked island
  const [isDockOverDark, setIsDockOverDark] = useState(false);

  useEffect(() => {
    let rafId: number | null = null;

    const handleSectionScroll = () => {
      if (typeof window === "undefined") return;
      const vh = window.innerHeight;
      const moreLinks = document.querySelector("[data-seo-links]");
      const main = document.getElementById("main-content");
      // A fixed footer is already behind the page. Its visible entrance is
      // the foreground curtain's end, not the footer rectangle alone.
      const exitSection = isMobile ? moreLinks : document.querySelector("[data-site-footer]");
      const exitTop = exitSection ? Math.max(exitSection.getBoundingClientRect().top, main?.getBoundingClientRect().bottom ?? -Infinity) : Infinity;
      setIsDockExitVisible(exitTop < vh);

      const isAnyInView = (selector: string) =>
        Array.from(document.querySelectorAll(selector)).some((el) => {
          const rect = el.getBoundingClientRect();
          return rect.height > 0 && rect.top <= vh * 0.65 && rect.bottom >= vh * 0.25;
        });

      if (isAnyInView('[id="WhyChooseNH_section"]')) {
        setDockedPlaceholder(narrowDockedCopy ? "Hospitals..." : shortDockedCopy ? "Hospitals & care..." : "Search hospitals & network...");
      } else if (isAnyInView('[id="health-packages"]')) {
        setDockedPlaceholder(narrowDockedCopy ? "Checkups..." : shortDockedCopy ? "Checkups & tests..." : "Search health checkups & tests...");
      } else if (isAnyInView('[id="centre-of-excellence"], [class*="gridSection"]')) {
        setDockedPlaceholder(shortDockedCopy ? "Specialities..." : "Search by speciality...");
      } else {
        setDockedPlaceholder(defaultDockedPlaceholder);
      }

      // Sample theme at the exact center of the docked floating island
      const probeX = Math.round(window.innerWidth / 2);
      const probeY = Math.round(window.innerHeight - dockClearance - spotlightHeight / 2);
      const elements = document.elementsFromPoint(probeX, probeY);
      let detectedTheme = "light";

      for (const el of elements) {
        if (el.closest(`.${styles.searchExperienceWrapper}`) || el.closest("nav")) continue;
        const themeEl = el.closest("[data-nav-theme]");
        if (themeEl) {
          detectedTheme = themeEl.getAttribute("data-nav-theme") || "light";
          break;
        }
      }

      setIsDockOverDark(detectedTheme === "dark");
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        handleSectionScroll();
        rafId = null;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const resizeObserver = new ResizeObserver(onScroll);
    const main = document.getElementById("main-content");
    const moreLinks = document.querySelector("[data-seo-links]");
    if (main) resizeObserver.observe(main);
    if (moreLinks) resizeObserver.observe(moreLinks);
    const footer = document.querySelector("[data-site-footer]");
    if (footer) resizeObserver.observe(footer);
    handleSectionScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      resizeObserver.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [isMobile, narrowDockedCopy, shortDockedCopy, defaultDockedPlaceholder, dockClearance, spotlightHeight]);

  const morphShellOpacity = useTransform(activeProgress, [0.84, 0.88], [1, 1]);
  const composerOverflow = useTransform(activeProgress, (latest) => (latest > 0.02 ? "hidden" : "visible"));
  const controlsOverflow = useTransform(activeProgress, (latest) => (latest > 0.02 ? "hidden" : "visible"));

  // Primary search state
  const [searchState, setSearchState] = useState<SearchState>(initialState);
  const [query, setQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(initialLocation);
  const [activePill, setActivePill] = useState<"doctor" | "symptoms" | null>(null);
  const [attachedReportFile, setAttachedReportFile] = useState<{ name: string; size?: number } | null>(null);

  // Suggestions & Results
  const [resultsData, setResultsData] = useState<SearchResultsData>(CARDIOLOGY_RESULTS);
  const searchRequest = useRef(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const landingShellRef = useRef<HTMLDivElement>(null);
  const savedScrollY = useRef(0);
  const [originRect, setOriginRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);

  const captureOrigin = () => {
    if (landingShellRef.current) {
      const rect = landingShellRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setOriginRect({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        });
      }
    }
  };

  // Activate search (Landing → Active)
  const handleActivate = (customScroll?: number) => {
    captureOrigin();
    const currentScroll = typeof customScroll === "number"
      ? customScroll
      : (window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0);
    savedScrollY.current = currentScroll;
    setQuery(""); // Always show active empty search state when launched
    setActivePill(null);
    setSearchState("active");
    onOpenChange?.(true);
  };

  // Exit animation mode: 'collapse' (drops back down to hero search box on manual dismiss) vs 'expand' (expands forward into page upon clicking a result)
  const [exitMode, setExitMode] = useState<"collapse" | "expand">("collapse");

  // Close search manually (Active/Results → Landing via X or backdrop click)
  const handleClose = () => {
    searchRequest.current++;
    setExitMode("collapse");
    setSearchState("landing");
    setActivePill(null);
    onOpenChange?.(false);
  };

  // Navigate forward to a clinical destination (procedure, library, doctor) with an expanding forward transition
  const handleNavigateOut = (targetHref: string) => {
    setExitMode("expand");
    setSearchState("landing");
    onOpenChange?.(false);
    setTimeout(() => {
      router.push(targetHref);
    }, 200);
  };

  // Listen for global open-search event triggered from the 3rd floating action (Pulse AI Search)
  useEffect(() => {
    const handleTriggerSearch = (e: Event) => {
      const customEvent = e as CustomEvent<{ scrollY?: number }>;
      const targetScroll = (customEvent.detail && typeof customEvent.detail.scrollY === "number")
        ? customEvent.detail.scrollY
        : (window.scrollY || window.pageYOffset || 0);
      handleActivate(targetScroll);
    };
    window.addEventListener("nh:open-search", handleTriggerSearch);
    return () => window.removeEventListener("nh:open-search", handleTriggerSearch);
  }, []);

  // Sync state change with parent (e.g. to dim background video / hide hero title)
  useEffect(() => {
    const isExpanded = searchState !== "landing";
    onOpenChange?.(isExpanded);
  }, [searchState, onOpenChange]);

  // Handle global keyboard Escape to return to landing (or back to results if in pulse)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && searchState !== "landing") {
        // Keep search results open when Escape is closing an active booking or login dialog.
        if (e.defaultPrevented || hasActiveExternalModal(e.target)) {
          return;
        }
        if (searchState === "pulse") {
          setSearchState("results");
        } else {
          handleClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchState]);


  // Freeze background page scroll when search overlay is open, and restore when closed
  useEffect(() => {
    const isSearchOpen = searchState !== "landing";

    const getLenis = () => {
      if (typeof window === "undefined") return null;
      return (window as unknown as { __lenis?: { stop: () => void; start: () => void; scrollTo?: (y: number, opts?: { immediate?: boolean }) => void } }).__lenis
        || (window as unknown as { lenis?: { stop: () => void; start: () => void; scrollTo?: (y: number, opts?: { immediate?: boolean }) => void } }).lenis
        || null;
    };

    if (isSearchOpen) {
      // 1. Record current scroll position (only if not already recorded)
      const currentScroll = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      if (currentScroll > 0 && savedScrollY.current === 0) {
        savedScrollY.current = currentScroll;
      }

      // 2. Stop Lenis smooth scroll
      const lenis = getLenis();
      if (lenis && typeof lenis.stop === "function") {
        lenis.stop();
      }

      // 3. Freeze document scroll
      const originalBodyOverflow = document.body.style.overflow;
      const originalHtmlOverflow = document.documentElement.style.overflow;

      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";

      // Prevent background scrolling only when interacting outside the active modal (e.g. on backdrop)
      const preventBackdropScroll = (e: WheelEvent | TouchEvent) => {
        const target = e.target as HTMLElement | null;
        const modalEl = document.getElementById("nh-active-search-modal");

        // If event is inside the search modal or an active booking/login dialog, never intercept or block it
        if (modalEl && (modalEl === target || modalEl.contains(target))) {
          return;
        }
        if (hasActiveExternalModal(target)) {
          return;
        }

        // Outside modal (backdrop or background) — prevent background leakage
        if (e.cancelable) {
          e.preventDefault();
        }
      };

      const preventScrollKeys = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement | null;
        if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;
        // If inside modal, allow space, PageUp, PageDown, arrow keys for scrolling
        const modalEl = document.getElementById("nh-active-search-modal");
        if (modalEl && modalEl.contains(target)) return;

        if ([" ", "PageUp", "PageDown", "End", "Home"].includes(e.key)) {
          e.preventDefault();
        }
      };

      window.addEventListener("wheel", preventBackdropScroll, { passive: false });
      window.addEventListener("touchmove", preventBackdropScroll, { passive: false });
      window.addEventListener("keydown", preventScrollKeys, { passive: false });

      return () => {
        // Restore document styles
        document.body.style.overflow = originalBodyOverflow;
        document.documentElement.style.overflow = originalHtmlOverflow;

        // Remove event listeners
        window.removeEventListener("wheel", preventBackdropScroll);
        window.removeEventListener("touchmove", preventBackdropScroll);
        window.removeEventListener("keydown", preventScrollKeys);

        // Resume Lenis smooth scroll and restore exact scroll position
        const activeLenis = getLenis();
        if (activeLenis && typeof activeLenis.start === "function") {
          activeLenis.start();
          if (typeof activeLenis.scrollTo === "function") {
            activeLenis.scrollTo(savedScrollY.current, { immediate: true });
          }
        }
        window.scrollTo({ top: savedScrollY.current, behavior: "instant" as ScrollBehavior });
      };
    }
  }, [searchState !== "landing"]);

  // Handle Query typing (enforces max 500 words limit)
  const handleQueryChange = useCallback((newQuery: string) => {
    const words = countWords(newQuery);
    if (words > MAX_SEARCH_WORDS) {
      setQuery(enforceWordLimit(newQuery, MAX_SEARCH_WORDS));
    } else {
      setQuery(newQuery);
    }

    if (!newQuery.trim()) {
      setActivePill(null);
    } else {
      setActivePill((currentPill) => {
        if (!currentPill) return null;
        const lower = newQuery.toLowerCase().trim();
        if (currentPill === "doctor" && !lower.startsWith("find a doctor")) {
          return null;
        }
        if (
          currentPill === "symptoms" &&
          !lower.startsWith("i have chest pain") &&
          !lower.startsWith("book health checkup") &&
          !lower.startsWith("describe my symptom")
        ) {
          return null;
        }
        return currentPill;
      });
    }
  }, []);

  // Open Pulse AI Workspace
  const handleOpenPulse = (initialQueryText?: string) => {
    setPulseInitialQuery(initialQueryText || query || "");
    setIsPulseWorkspaceOpen(true);
    onOpenChange?.(true);
    onOpenPulseAI?.(initialQueryText || query || "");
  };

  const handleClosePulse = () => {
    setIsPulseWorkspaceOpen(false);
    onOpenChange?.(false);
  };

  // Submit query (Active → Skeleton Loading → Results)
  const handleSubmit = async (searchQuery: string, location = selectedLocation) => {
    const request = ++searchRequest.current;
    const targetQuery = enforceWordLimit(searchQuery.trim() || "I have chest pain and need a doctor", MAX_SEARCH_WORDS);
    setQuery(targetQuery);
    setActivePill(null);

    setSearchState("skeleton");

    // Leave time for the active canvas to exit and the placeholders to paint.
    const [results] = await Promise.all([
      getSearchResults(targetQuery, location),
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);

    if (request !== searchRequest.current) return;
    setResultsData(results);
    setSearchState("results");
  };

  // Voice Submit: Takes transcribed text straight into Active Search stage so user can review/edit before submitting
  const handleVoiceSubmit = (transcript: string) => {
    captureOrigin();
    const currentScroll = typeof window !== "undefined"
      ? (window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0)
      : 0;
    savedScrollY.current = currentScroll;

    const rawQuery = transcript.trim() || "I have chest pain and shortness of breath since morning";
    const targetQuery = enforceWordLimit(rawQuery, MAX_SEARCH_WORDS);
    setQuery(targetQuery);
    setPulseInitialQuery(targetQuery);
    setActivePill(null);

    setSearchState("active");
    onOpenChange?.(true);
  };

  // Document Submit: Directly opens Pulse AI to understand and explain attached health report
  const handleDocumentSubmit = async (file: { name: string; size?: number }, prompt: string) => {
    captureOrigin();
    const currentScroll = typeof window !== "undefined"
      ? (window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0)
      : 0;
    savedScrollY.current = currentScroll;

    const targetQuery = prompt || "Understand my health report";
    setQuery(targetQuery);
    setPulseInitialQuery(targetQuery);
    setAttachedReportFile(file);
    setActivePill(null);

    try {
      const triage = analyzePulseIntent(targetQuery, [], selectedLocation);
      const matchedResults = await getSearchResults(triage.searchQueryForApi || targetQuery, selectedLocation);
      if (matchedResults && matchedResults.doctors.length > 0) {
        setResultsData(matchedResults);
      }
    } catch (e) {
      console.warn("Failed fetching report matching doctors:", e);
    }

    setSearchState("pulse");
    onOpenChange?.(true);
  };

  // Edit search (Results → Active)
  const handleEditSearch = () => {
    setSearchState("active");
  };

  // Handle location change dynamically from chip
  const handleSelectLocation = (newLocation: string) => {
    // The results canvas owns the current (possibly edited) query.
    setSelectedLocation(newLocation);
    if (searchState === "skeleton") void handleSubmit(query, newLocation);
  };

  // Handle quick action pill clicks (toggle on/off)
  const handleSelectActionPill = (pill: "doctor" | "symptoms" | "checkups") => {
    if (pill === "checkups") {
      const params = new URLSearchParams();
      if (selectedLocation && selectedLocation !== "All") params.set("location", selectedLocation);
      router.push(`/health-checkups${params.size ? `?${params}` : ""}`);
      return;
    }
    captureOrigin();
    if (activePill === pill) {
      setActivePill(null);
      setQuery("");
      return;
    }
    setActivePill(pill);
    setSearchState("active");
    if (pill === "doctor") {
      setQuery("Find a doctor");
    } else {
      setQuery("I have chest pain");
    }
  };

  // Handle specialty tag click in Results
  const handleSelectSpecialtyTag = (tag: string) => {
    handleSubmit(`${tag} specialist in ${selectedLocation}`);
  };

  // Handle click outside to close active/results state
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchState === "landing") return;
      const target = e.target as Node;
      if (target instanceof Element && target.closest("[data-booking-variant-switcher]")) {
        return; // Click is inside the V1/V2 developer switcher - do not close search
      }
      if (hasActiveExternalModal(target)) {
        return; // Booking / login modal is open on top of search - never close search
      }
      const modalEl = document.getElementById("nh-active-search-modal");
      if (modalEl && modalEl.contains(target)) {
        return; // Click is inside the portaled modal - do not close
      }
      if (containerRef.current && containerRef.current.contains(target)) {
        return;
      }
      handleClose();
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchState]);

  // Handle Ask Pulse CTA: Smoothly transitions into the attached Pulse AI window
  const handleAskPulse = () => {
    const q = query && query.trim().length > 0
      ? query.trim()
      : "I have chest pain and need clinical guidance";
    setPulseInitialQuery(q);
    setSearchState("pulse");
  };

  // Back from Pulse to Results stage (preserves search query, location, and doctor matches)
  const handleBackToResults = () => {
    setSearchState("results");
  };

  // Class mapping based on state:
  const stateClass =
    searchState === "landing"
      ? styles.stateLanding
      : searchState === "active"
      ? styles.stateActive
      : searchState === "results"
      ? styles.stateResults
      : searchState === "pulse"
      ? styles.statePulse
      : styles.stateResults;

  const hideDockForFooter = hasScroll && isDocked && isDockExitVisible && searchState === "landing";

  return (
    <div
      inert={hideDockForFooter}
      aria-hidden={hideDockForFooter || undefined}
      data-more-links-hidden={hideDockForFooter}
      data-search-ready={mounted}
      className={`${styles.searchExperienceWrapper} ${searchTheme === "white" ? styles.themeWhite : styles.themeDark}`}
      data-search-theme={searchTheme}
      data-search-island={isIslandReady}
      data-island-actions={islandActionsPreview ? (showInlineActions ? "inline" : "stacked") : undefined}
      ref={containerRef}
      style={
        hasScroll
          ? {
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              pointerEvents: searchState === "landing" ? "none" : "auto",
              zIndex: 9990,
            }
          : undefined
      }
    >
      {hasScroll && searchState === "landing" && <motion.div
        className={styles.islandAtmosphere} data-island-atmosphere aria-hidden="true"
        data-island-feather={hasHomeIslandFeather || undefined}
        data-dock-theme={isDockOverDark ? "dark" : "light"}
        data-island-blur={islandActionsPreview ? (isMobile ? "mobile" : "desktop") : undefined}
        style={{ height: atmosphereHeight, opacity: atmosphereOpacity }}
      />}
      {/* Landing / Hero search composer (morphs to floating dock on scroll) */}
      <motion.div
        ref={landingShellRef}
        className={`${styles.searchShell} ${styles.stateLanding} ${isMorphing ? styles.searchShellMorphing : ""} ${isDocked ? styles.searchShellDocked : ""} ${isDocked ? (isDockOverDark ? styles.dockThemeDark : styles.dockThemeLight) : ""} ${styles.themeDark}`}
        data-search-theme="dark"
        data-dock-theme={isDocked ? (isDockOverDark ? "dark" : "light") : undefined}
        onClick={() => {
          if (hasScroll) {
            handleActivate();
          }
        }}
        style={
          searchState !== "landing"
            ? {
                visibility: "hidden",
                pointerEvents: "none",
                opacity: 0,
              }
            : hasScroll
            ? {
                position: "fixed",
                top: composerTop,
                left: composerLeft,
                width: composerWidth,
                height: composerHeight,
                borderRadius: composerRadius,
                paddingLeft: composerPaddingX,
                paddingRight: composerPaddingX,
                paddingTop: composerPaddingTop,
                paddingBottom: composerPaddingBottom,
                opacity: isMobile ? 1 : morphShellOpacity,
                maxWidth: "none",
                minWidth: 0,
                minHeight: 0,
                transition: "none",
                marginTop: 0,
                marginRight: 0,
                marginBottom: 0,
                marginLeft: 0,
                boxSizing: "border-box",
                zIndex: 9990,
                pointerEvents: "auto",
                overflow: composerOverflow,
                cursor: "pointer",
                background: "transparent",
                border: "none",
                boxShadow: "none",
              }
            : undefined
        }
        transition={{
          duration: prefersReducedMotion ? 0.1 : 0.35,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {/* Layer 1: Dark glass background layer for composer & docked spotlight pill */}
        {hasScroll && searchState === "landing" && (
          <motion.div
            aria-hidden="true"
            className={`${styles.dockedGlassLayer} ${isDocked ? (isDockOverDark ? styles.dockGlassDark : styles.dockGlassLight) : ""}`}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "inherit",
              background: !isDocked ? composerBg : undefined,
              backdropFilter: !isDocked ? "blur(24px) saturate(140%)" : undefined,
              WebkitBackdropFilter: !isDocked ? "blur(24px) saturate(140%)" : undefined,
              border: !isDocked ? "1px solid rgba(255, 255, 255, 0.14)" : undefined,
              boxShadow: !isDocked ? "0 12px 32px -8px rgba(0, 0, 0, 0.24), inset 0 1px 1.5px rgba(255, 255, 255, 0.14)" : undefined,
              pointerEvents: "none",
              zIndex: 1,
            }}
          />
        )}

        {/* Animated Motion Gradient Border Outline */}
        {hasScroll && searchState === "landing" && (
          <motion.div
            className={styles.animatedBorderOutline}
            style={{
              opacity: gradientBorderOpacity,
            }}
            aria-hidden="true"
          />
        )}

        {/* Apple Spotlight Content (fades in as search morphs into bottom pill) */}
        {hasScroll && searchState === "landing" && (
          <motion.div
            className={styles.spotlightContent}
            style={{
              position: "absolute",
              inset: 0,
              opacity: spotlightOpacity,
              pointerEvents: isDocked ? "auto" : "none",
              zIndex: 10,
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleActivate();
            }}
          >
            <div className={styles.spotlightLeft}>
              <div className={styles.spotlightIconWrapper}>
                <Search size={17} className={styles.spotlightSearchIcon} strokeWidth={2.0} />
              </div>
              <AnimatePresence mode="wait">
                <motion.span
                  key={dockedPlaceholder}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className={styles.spotlightPlaceholder}
                >
                  {dockedPlaceholder}
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        <DefaultSearchPrompt
          onActivate={handleActivate}
          onVoiceSubmit={handleVoiceSubmit}
          onDocumentSubmit={handleDocumentSubmit}
          selectedLocation={selectedLocation}
          onSelectLocation={handleSelectLocation}
          onSelectActionPill={handleSelectActionPill}
          onOpenPulse={() => handleOpenPulse()}
          searchTheme="dark"
          isMobile={isMobile}
          promptOpacity={hasScroll ? promptOpacity : undefined}
          promptBlur={hasScroll ? promptBlur : undefined}
          controlsOpacity={hasScroll ? controlsOpacity : undefined}
          controlsHeight={hasScroll ? controlsHeight : undefined}
          controlsMarginBottom={hasScroll ? controlsMarginBottom : undefined}
          controlsOverflow={hasScroll ? controlsOverflow : undefined}
        />
      </motion.div>

      {/* ── Unified Morphing Action Buttons (Hero Pill Buttons -> Docked Circular Bubbles) ── */}
      {hasScroll && searchState === "landing" && (
        <>
          {/* Water-Bubble 1: Book Appointment -> Ejects out into Docked Bubble 1 */}
          <motion.button
            type="button"
            className={`${styles.morphingActionBtn} ${styles.labeledDockAction} ${styles.waterBubblePill} ${isDocked ? styles.morphingActionBtnDocked : ""} ${isDocked ? (isDockOverDark ? styles.dockBtnDark : styles.dockBtnLight) : ""}`}
            style={{
              position: "fixed",
              top: btn1Top,
              left: btn1Left,
              width: bubbleWidth1,
              height: spotlightHeight,
              borderRadius: 14,
              opacity: btn1Opacity,
              scale: btn1Scale,
              background: !isDocked ? composerBg : undefined,
              backdropFilter: !isDocked ? "blur(24px) saturate(140%)" : undefined,
              WebkitBackdropFilter: !isDocked ? "blur(24px) saturate(140%)" : undefined,
              border: !isDocked ? "1px solid rgba(255, 255, 255, 0.14)" : undefined,
              boxShadow: !isDocked ? "0 12px 32px -8px rgba(0, 0, 0, 0.24), inset 0 1px 1.5px rgba(255, 255, 255, 0.14)" : undefined,
              pointerEvents: isDocked ? "auto" : "none",
              zIndex: 9990,
            }}
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/search/doctors?design=d21&location=${encodeURIComponent(selectedLocation)}`);
            }}
            aria-label={islandActionsPreview ? appointmentLabel : "Book Appointment"}
          >
            <div className={styles.morphingActionIcon}>
              <Image src="/navigation/island/book-appointment.svg" alt="" aria-hidden="true" width={18} height={18} sizes="18px" className={styles.dockActionIcon} />
            </div>
            <span className={styles.dockedBtnText}>{appointmentLabel}</span>
          </motion.button>

          {/* Water-Bubble 2: Book Tests & Checkups -> Ejects out into Docked Bubble 2 */}
          <motion.button
            type="button"
            className={`${styles.morphingActionBtn} ${styles.labeledDockAction} ${styles.waterBubblePill} ${isDocked ? styles.morphingActionBtnDocked : ""} ${isDocked ? (isDockOverDark ? styles.dockBtnDark : styles.dockBtnLight) : ""}`}
            style={{
              position: "fixed",
              top: btn2Top,
              left: btn2Left,
              width: bubbleWidth2,
              height: spotlightHeight,
              borderRadius: 14,
              opacity: btn2Opacity,
              scale: btn2Scale,
              background: !isDocked ? composerBg : undefined,
              backdropFilter: !isDocked ? "blur(24px) saturate(140%)" : undefined,
              WebkitBackdropFilter: !isDocked ? "blur(24px) saturate(140%)" : undefined,
              border: !isDocked ? "1px solid rgba(255, 255, 255, 0.14)" : undefined,
              boxShadow: !isDocked ? "0 12px 32px -8px rgba(0, 0, 0, 0.24), inset 0 1px 1.5px rgba(255, 255, 255, 0.14)" : undefined,
              pointerEvents: isDocked ? "auto" : "none",
              zIndex: 9990,
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleSelectActionPill("checkups");
            }}
            aria-label="Book Health Checkups"
          >
            <div className={styles.morphingActionIcon}>
              <Image src="/navigation/island/checkups.svg" alt="" aria-hidden="true" width={18} height={18} sizes="18px" className={styles.dockActionIcon} />
            </div>
            <span className={styles.dockedBtnText}>{checkupsLabel}</span>
          </motion.button>

          {bannerBubble && isIslandReady && !hideDockForFooter && <AnnouncementCenter entries={announcements} top={targetTop} left={dockBtn3Left} size={bubbleWidth3} mobile={isMobile} docked={isDocked} emphasized={collapseMode === "island"}
            className={`${styles.morphingActionBtn} ${styles.waterBubblePill} ${isDocked ? styles.morphingActionBtnDocked : ""} ${isDocked ? (isDockOverDark ? styles.dockBtnDark : styles.dockBtnLight) : ""}`} />}

        </>
      )}

      {/* Mobile-Only Balanced Quick Actions (Directly beneath search box on landing) */}
      {isMobile && searchState === "landing" && (
        <motion.div
          className={styles.mwebHeroActionsRow}
          style={{
            position: "fixed",
            top: Math.min(startTop + startHeight + (isLandscapePhone ? 8 : 12), Math.max(8, winSize.h - 50)),
            left: startLeft,
            width: startWidth,
            opacity: controlsOpacity,
            pointerEvents: isDocked || isMorphing ? "none" : "auto",
            zIndex: 9980,
          }}
        >
          <button
            type="button"
            className={styles.mwebHeroActionBtn}
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/search/doctors?design=d21&location=${encodeURIComponent(selectedLocation)}`);
            }}
          >
            <Image src="/navigation/island/book-appointment.svg" alt="" aria-hidden="true" width={18} height={18} sizes="18px" className={styles.heroActionIcon} />
            <span>Book Appointment</span>
          </button>
          <button
            type="button"
            className={styles.mwebHeroActionBtn}
            onClick={(e) => {
              e.stopPropagation();
              handleSelectActionPill("checkups");
            }}
          >
            <Image src="/navigation/island/checkups.svg" alt="" aria-hidden="true" width={18} height={18} sizes="18px" className={styles.heroActionIcon} />
            <span>Health Checkups</span>
          </button>
        </motion.div>
      )}

      {/* Viewport-level Active Search Modal Overlay (Portaled directly to document.body) */}
      {/* Operates at the true viewport level anywhere on the page without hero-anchored transforms */}
      {mounted && createPortal(
        <AnimatePresence>
          {searchState !== "landing" && (() => {
            const isCompactViewport = isPhone || isLandscapePhone;
            const isShortViewport = !isCompactViewport && winSize.h <= 820;
            const isCompactModal = searchState === "results" || searchState === "skeleton" || searchState === "pulse";
            const modalTargetTop = typeof window !== "undefined"
              ? (isCompactViewport
                  ? (isCompactModal || isLandscapePhone ? 8 : 12)
                  : isShortViewport
                  ? (isCompactModal ? 8 : Math.max(16, Math.round(winSize.h * 0.04)))
                  : (isCompactModal ? Math.max(16, Math.round(winSize.h * 0.02)) : Math.max(52, Math.round(winSize.h * 0.1))))
              : 100;
            const modalTargetWidth = typeof window !== "undefined"
              ? (isPhone
                  ? Math.min(600, winSize.w - 16)
                  : isLandscapePhone
                  ? Math.min(760, winSize.w - 24)
                  : Math.min(
                      searchState === "pulse" ? 1040 : (searchState === "results" || searchState === "skeleton") ? (isShortViewport ? 1140 : 1120) : 880,
                      winSize.w - 32
                    ))
              : 880;
            const safeMaxPx = winSize.h > 0 ? Math.max(260, winSize.h - modalTargetTop - 12) : undefined;
            const expandedModalHeight = isCompactViewport
              ? (safeMaxPx ? `${safeMaxPx}px` : "calc(100dvh - 16px)")
              : isShortViewport
              ? (safeMaxPx ? `${safeMaxPx}px` : "calc(100dvh - 16px)")
              : "min(920px, 94dvh)";
            const expandedModalMaxHeight = safeMaxPx
              ? `${safeMaxPx}px`
              : isCompactModal
              ? (isCompactViewport || isShortViewport ? "calc(100dvh - 16px)" : "95dvh")
              : (isCompactViewport ? "calc(100dvh - 20px)" : "90dvh");

            const originDeltaY = originRect ? Math.round(originRect.top - modalTargetTop) : 0;
            const originScale = originRect && modalTargetWidth > 0
              ? Math.min(1, Math.max(0.86, originRect.width / modalTargetWidth))
              : 0.96;

            return (
              <SearchBookingVariantProvider>
              <div
                id="nh-search-overlay-root"
                key="nh-search-overlay-root"
                data-lenis-prevent="true"
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 1000,
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "center",
                  paddingTop: `${modalTargetTop}px`,
                  paddingBottom: isCompactViewport || isShortViewport ? "8px" : "18px",
                  paddingLeft: isPhone ? "8px" : "16px",
                  paddingRight: isPhone ? "8px" : "16px",
                  boxSizing: "border-box",
                  pointerEvents: "auto",
                }}
              >
                {/* Backdrop with translucent blur and stationary background freeze (40% white overlay with blur on freeze screen) */}
                <motion.div
                  key="search-backdrop"
                  data-backdrop="true"
                  data-lenis-prevent="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0.1 : (exitMode === "expand" ? 0.25 : 0.32), ease: "easeOut" }}
                  onClick={() => {
                    if (!hasActiveExternalModal()) handleClose();
                  }}
                  style={{
                    position: "fixed",
                    inset: 0,
                    background: searchTheme === "white"
                      ? "rgba(255, 255, 255, 0.40)"
                      : "rgba(5, 10, 18, 0.55)",
                    backdropFilter: searchTheme === "white"
                      ? "blur(12px)"
                      : "blur(14px)",
                    WebkitBackdropFilter: searchTheme === "white"
                      ? "blur(12px)"
                      : "blur(14px)",
                    zIndex: 1,
                    touchAction: "none",
                  }}
                />

                {/* ── Layer 2: Animated Gradient Waves Background (Hidden on white theme to keep 40% translucent frosted freeze screen) ── */}
                {searchTheme !== "white" && (
                  <motion.div
                    key="animated-gradient-waves-bg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    style={{
                      position: "fixed",
                      inset: 0,
                      zIndex: 2,
                      pointerEvents: "none",
                      overflow: "hidden",
                    }}
                    aria-hidden="true"
                  >
                    <AnimatedGradientWaves
                      colorStops={["#0A25C9", "#7C3AED", "#EC4899"]}
                      amplitude={1.35}
                      blend={0.5}
                      speed={0.85}
                      opacity={0.92}
                    />
                  </motion.div>
                )}

                {/* ── Layer 3: Modal Wrapper holding the Search Viewport (On top of translucent backdrop) ── */}
                <div
                  className={styles.modalWithAmbientWrap}
                  style={{
                    position: "relative",
                    display: "flex",
                    justifyContent: "center",
                    width: modalTargetWidth,
                    height: isCompactModal ? expandedModalHeight : undefined,
                    maxHeight: expandedModalMaxHeight,
                    zIndex: 3,
                  }}
                >
                  <motion.div
                    id="nh-active-search-modal"
                    className={`${styles.searchShell} ${stateClass} ${searchTheme === "white" ? styles.themeWhite : styles.themeDark}`}
                    data-search-theme={searchTheme}
                    data-lenis-prevent="true"
                    initial={{
                      opacity: 0.85,
                      y: originDeltaY,
                      scale: originScale,
                      borderRadius: 20,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      borderRadius: isPhone ? 18 : 24,
                    }}
                    exit={
                      exitMode === "expand"
                        ? {
                            opacity: 0,
                            scale: 1.05,
                            y: -14,
                            filter: "blur(6px)",
                          }
                        : {
                            opacity: 0,
                            y: originDeltaY,
                            scale: originScale,
                            borderRadius: 20,
                          }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.1 : (exitMode === "expand" ? 0.28 : 0.42),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      position: "relative",
                      zIndex: 2,
                      width: "100%",
                      height: isCompactModal ? expandedModalHeight : undefined,
                      maxHeight: expandedModalMaxHeight,
                      display: "flex",
                      flexDirection: "column",
                      overflow: "hidden",
                      overscrollBehavior: "contain",
                      margin: 0,
                      boxSizing: "border-box",
                      transformOrigin: "center top",
                    }}
                  >
                    <AnimatePresence mode="wait">
                      {searchState === "active" && (
                        <motion.div
                          key="active"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeOut" }}
                          style={{
                            width: "100%",
                            flex: "1 1 auto",
                            minHeight: 0,
                            maxHeight: "100%",
                            overflowY: "auto",
                            overflowX: "hidden",
                            WebkitOverflowScrolling: "touch",
                            overscrollBehavior: "contain",
                          }}
                        >
                          <ActiveSearchCanvas
                            query={query}
                            onQueryChange={handleQueryChange}
                            onSubmit={handleSubmit}
                            onClose={handleClose}
                            selectedLocation={selectedLocation}
                            onSelectLocation={handleSelectLocation}
                            activePill={activePill}
                            onSelectActionPill={handleSelectActionPill}
                          />
                        </motion.div>
                      )}

                      {searchState === "skeleton" && (
                        <motion.div
                          key="skeleton"
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.22, ease: "easeOut" }}
                          style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            minHeight: 0,
                            flex: 1,
                          }}
                        >
                          <SkeletonResultsCanvas
                            query={query}
                            selectedLocation={selectedLocation}
                            onClose={handleClose}
                            onSelectLocation={handleSelectLocation}
                          />
                        </motion.div>
                      )}

                      {searchState === "results" && (
                        <motion.div
                          key="results"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            minHeight: 0,
                            flex: 1,
                          }}
                        >
                          <SearchResultsCanvas
                            query={query || "I have chest pain and need a doctor"}
                            results={resultsData}
                            onEditSearch={handleEditSearch}
                            onSubmit={handleSubmit}
                            onClose={handleClose}
                            onNavigateOut={handleNavigateOut}
                            selectedLocation={selectedLocation}
                            onSelectLocation={handleSelectLocation}
                            onSelectSpecialtyTag={handleSelectSpecialtyTag}
                            onAskPulse={handleAskPulse}
                          />
                        </motion.div>
                      )}

                      {searchState === "pulse" && (
                        <motion.div
                          key="pulse"
                          initial={{ opacity: 0, scale: 0.98, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.98, y: 10 }}
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", minHeight: 0, flex: 1, overflow: "hidden" }}
                        >
                          <PulseAIView
                            query={pulseInitialQuery || query}
                            selectedLocation={selectedLocation}
                            doctors={resultsData.doctors}
                            onBack={handleBackToResults}
                            onClose={handleClose}
                            onNavigateOut={handleNavigateOut}
                            attachedFile={attachedReportFile}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </div>
                {searchState === "results" && <SearchBookingVariantSwitcher />}
              </div>
              </SearchBookingVariantProvider>
            );
          })()}
        </AnimatePresence>,
        document.body
      )}

      {/* Existing Pulse AI Workspace (When opened while docked in compact size or via Pulse trigger) */}
      {mounted && isPulseWorkspaceOpen && createPortal(
        <PulseAIWorkspace
          onClose={handleClosePulse}
          initialQuery={pulseInitialQuery}
        />,
        document.body
      )}
    </div>
  );
}
