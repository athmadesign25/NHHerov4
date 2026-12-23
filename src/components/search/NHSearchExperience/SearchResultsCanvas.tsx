"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, X, ArrowRight, Plus, Mic, Send, Sparkles, Stethoscope, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TREATMENTS_PROCEDURES_DATA } from "@/features/clinical-library/data/treatmentsProceduresData";
import styles from "./NHSearchExperience.module.css";
import {
  SearchResultsData,
  DoctorCardData,
  TreatmentItemData,
  getSearchResults,
  countWords,
  enforceWordLimit,
  MAX_SEARCH_WORDS,
} from "./searchData";
import LocationSelector from "./LocationSelector";
import PrimaryResults from "./PrimaryResults";
import ConsultationChoices from "./ConsultationChoices";
import TertiaryResults from "./TertiaryResults";
import SearchResultsSkeleton from "./SearchResultsSkeleton";
import SearchDoctorCard from "./SearchDoctorCard";
import PulseAIAvatar from "./PulseAIAvatar";
import { resolveLivePulseFollowup } from "./pulseFollowupEngine";
import type { PagePulseContext } from "./pageContext";
import { getPulseEmergencyResponse } from "./pulseEmergency";
import PulseEmergencyCard from "./PulseEmergencyCard";

interface SearchResultsCanvasProps {
  query: string;
  results: SearchResultsData;
  onEditSearch: () => void;
  onSubmit?: (newQuery: string) => void;
  onClose: () => void;
  selectedLocation: string;
  onSelectLocation: (loc: string) => void;
  onSelectSpecialtyTag?: (tag: string) => void;
  onAskPulse?: () => void;
  onNavigateOut?: (targetHref: string) => void;
  /** When opened from a detail page FAB, enables page summarization & doctor-finding chips. */
  pageContext?: PagePulseContext;
  /** Keep the floating Ask Pulse composer + chips immediately visible on open. */
  alwaysShowPulseBar?: boolean;
}

interface CompletedTurn {
  id: string;
  userPrompt: string;
  introText: string;
  narrative: string;
  doctors: DoctorCardData[];
  treatments: TreatmentItemData[];
  relatedSpecialties: string[];
  preferredVisitMode?: "video" | "hospital";
  resolvedLocation: string;
  emergency?: boolean;
  followupChips: string[];
  timestamp: string;
}

interface ActiveTurnState {
  id: string;
  userPrompt: string;
  introText: string;
  fullNarrative: string;
  displayedNarrative: string;
  typedIndex: number;
  doctors: DoctorCardData[];
  treatments: TreatmentItemData[];
  relatedSpecialties: string[];
  preferredVisitMode?: "video" | "hospital";
  resolvedLocation: string;
  emergency?: boolean;
  followupChips: string[];
  apiReady: boolean;
  phase: "settling" | "thinking" | "drafting" | "skeleton" | "complete";
}

function resolveTreatmentHref(item: TreatmentItemData): string {
  const slug =
    item.slug ||
    item.title
      .toLowerCase()
      .replace(/[·()]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  return TREATMENTS_PROCEDURES_DATA.some((p) => p.slug === slug)
    ? `/procedures/${slug}`
    : `/treatments?search=${encodeURIComponent(item.title)}`;
}

export default function SearchResultsCanvas({
  query,
  results,
  onEditSearch,
  onSubmit,
  onClose,
  onNavigateOut,
  selectedLocation,
  onSelectLocation,
  onSelectSpecialtyTag,
  onAskPulse,
  pageContext,
  alwaysShowPulseBar = false,
}: SearchResultsCanvasProps) {
  const [inputValue, setInputValue] = useState(query || "c");
  const [activeQuery, setActiveQuery] = useState(query || "c");
  const [currentResults, setCurrentResults] = useState<SearchResultsData>(results);
  const [isRequerying, setIsRequerying] = useState(false);
  const [mobileTab, setMobileTab] = useState<"doctors" | "care">("doctors");

  // Pulse AI mode state
  const [isPulseActive, setIsPulseActive] = useState(false);
  const [pulseInput, setPulseInput] = useState("");
  const [completedTurns, setCompletedTurns] = useState<CompletedTurn[]>([]);
  const [activeTurn, setActiveTurn] = useState<ActiveTurnState | null>(null);
  const [isListening, setIsListening] = useState(false);

  const topInputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);
  const pulseRequestId = useRef(0);
  const pulseInputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const leftColWrapRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const unifiedScrollRef = useRef<HTMLDivElement>(null);
  const chatStartRef = useRef<HTMLDivElement>(null);
  const activeTurnRef = useRef<HTMLDivElement>(null);
  const chatAnchorRef = useRef<HTMLDivElement>(null);
  const reverseScrollStepsRef = useRef(0);
  const lastLeftScrollTopRef = useRef(0);
  const lastUnifiedScrollTopRef = useRef(0);
  const lastReverseWheelTimeRef = useRef(0);
  const lastSearchBarToggleRef = useRef(0);
  const scrollDeltaAccRef = useRef(0);

  // Follow-up dock visibility: hidden initially on landing, revealed only when scrolled to bottom of primary doctors (sticky once Pulse is active)
  const [hasReachedDoctorsBottom, setHasReachedDoctorsBottom] = useState(false);
  const [isPulseInputFocused, setIsPulseInputFocused] = useState(false);
  const [isTopSearchVisible, setIsTopSearchVisible] = useState(true);
  const [isTopSearchFocused, setIsTopSearchFocused] = useState(false);

  // Synchronize incoming props
  useEffect(() => {
    setCurrentResults(results);
    setHasReachedDoctorsBottom(false);
    setIsTopSearchVisible(true);
    reverseScrollStepsRef.current = 0;
    lastLeftScrollTopRef.current = 0;
    lastUnifiedScrollTopRef.current = 0;
    scrollDeltaAccRef.current = 0;
  }, [results]);

  useEffect(() => {
    setActiveQuery(query || "c");
    setInputValue(query || "c");
  }, [query]);

  // Hide top search bar smoothly on deliberate scroll down, and reveal on deliberate scroll up or at top.
  // Because the search bar floats on the GPU compositor layer (zero layout reflow), scrolling never jerks.
  const updateSearchBarForScroll = useCallback((currentTop: number, prevTop: number) => {
    if (isTopSearchFocused) return;
    const now = Date.now();

    if (currentTop <= 16) {
      scrollDeltaAccRef.current = 0;
      setIsTopSearchVisible((visible) => {
        if (!visible) lastSearchBarToggleRef.current = now;
        return true;
      });
      return;
    }

    const delta = currentTop - prevTop;
    if (Math.abs(delta) < 1) return;

    // Reset accumulated distance whenever scroll direction reverses
    if ((delta > 0 && scrollDeltaAccRef.current < 0) || (delta < 0 && scrollDeltaAccRef.current > 0)) {
      scrollDeltaAccRef.current = 0;
    }
    scrollDeltaAccRef.current += delta;

    if (now - lastSearchBarToggleRef.current < 180) return;

    if (scrollDeltaAccRef.current >= 24 && currentTop > 32) {
      scrollDeltaAccRef.current = 0;
      setIsTopSearchVisible((visible) => {
        if (visible) lastSearchBarToggleRef.current = now;
        return false;
      });
    } else if (scrollDeltaAccRef.current <= -32) {
      scrollDeltaAccRef.current = 0;
      setIsTopSearchVisible((visible) => {
        if (!visible) lastSearchBarToggleRef.current = now;
        return true;
      });
    }
  }, [isTopSearchFocused]);

  useEffect(() => {
    const container = unifiedScrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      const currentTop = container.scrollTop;
      const prevTop = lastUnifiedScrollTopRef.current;
      lastUnifiedScrollTopRef.current = currentTop;
      updateSearchBarForScroll(currentTop, prevTop);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [updateSearchBarForScroll]);

  // Track scrolling inside the primary Doctor Cards column (leftColRef)
  useEffect(() => {
    const leftEl = leftColRef.current;
    if (!leftEl) return;

    const handleLeftScroll = () => {
      const currentTop = leftEl.scrollTop;
      const prevTop = lastLeftScrollTopRef.current;
      lastLeftScrollTopRef.current = currentTop;
      updateSearchBarForScroll(currentTop, prevTop);

      const maxScroll = Math.max(0, leftEl.scrollHeight - leftEl.clientHeight);
      if (maxScroll > 20) {
        const distFromBottom = maxScroll - currentTop;
        if (currentTop > 24 && distFromBottom <= 80) {
          reverseScrollStepsRef.current = 0;
          setHasReachedDoctorsBottom(true);
        } else if (currentTop < prevTop) {
          // Require 2 deliberate scroll-backs (or >= 260px reverse distance / top reach) to hide
          if (currentTop <= 20 || distFromBottom >= 260) {
            reverseScrollStepsRef.current = 0;
            setHasReachedDoctorsBottom(false);
          }
        } else if (currentTop > prevTop) {
          reverseScrollStepsRef.current = 0;
        }
      }
    };

    const handleLeftWheel = (e: WheelEvent) => {
      const maxScroll = Math.max(0, leftEl.scrollHeight - leftEl.clientHeight);
      const now = Date.now();
      if (e.deltaY < -12) {
        // Group trackpad inertia events within 220ms into one discrete scroll-back gesture
        if (now - lastReverseWheelTimeRef.current > 220) {
          reverseScrollStepsRef.current += 1;
          lastReverseWheelTimeRef.current = now;
        }
        if (reverseScrollStepsRef.current >= 2) {
          reverseScrollStepsRef.current = 0;
          setHasReachedDoctorsBottom(false);
        }
      } else if (e.deltaY > 15) {
        reverseScrollStepsRef.current = 0;
        if (maxScroll <= 20) {
          setHasReachedDoctorsBottom(true);
        }
      }
    };

    handleLeftScroll();
    leftEl.addEventListener("scroll", handleLeftScroll, { passive: true });
    leftEl.addEventListener("wheel", handleLeftWheel, { passive: true });
    return () => {
      leftEl.removeEventListener("scroll", handleLeftScroll);
      leftEl.removeEventListener("wheel", handleLeftWheel);
    };
  }, [currentResults, isRequerying, isPulseActive, updateSearchBarForScroll]);

  const showTopSearchBar = isTopSearchVisible || isTopSearchFocused || isRequerying;

  // Measure both primary column bounds and full container width so Ask Pulse dock expands via pixel interpolation
  const [dockMetrics, setDockMetrics] = useState<{
    left: number;
    leftWidth: number;
    containerWidth: number;
  } | null>(null);

  useEffect(() => {
    const containerEl = resultsContainerRef.current;
    const wrapEl = leftColWrapRef.current;
    if (!containerEl || !wrapEl) return;

    const measure = () => {
      if (window.innerWidth <= 900) {
        setDockMetrics(null);
        return;
      }
      const cRect = containerEl.getBoundingClientRect();
      const wRect = wrapEl.getBoundingClientRect();
      if (wRect.width > 0 && cRect.width > 0) {
        setDockMetrics({
          left: Math.round(wRect.left - cRect.left),
          leftWidth: Math.round(wRect.width),
          containerWidth: Math.round(cRect.width),
        });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(containerEl);
    ro.observe(wrapEl);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [currentResults, isPulseActive, isRequerying]);

  // Handle top search query bar submit (re-queries semantic search)
  const handleTopSearchSubmit = async (e?: React.FormEvent, customQuery?: string, location = selectedLocation) => {
    if (e) e.preventDefault();
    const clean = (typeof customQuery === "string" ? customQuery : inputValue).trim();
    if (!clean) return;

    const request = ++requestId.current;
    setIsRequerying(true);
    setIsPulseActive(false);
    if (unifiedScrollRef.current) unifiedScrollRef.current.scrollTop = 0;
    setMobileTab("doctors");
    setActiveQuery(clean);
    setInputValue(clean);

    try {
      const [newResults] = await Promise.all([
        getSearchResults(clean, location),
        new Promise((resolve) => setTimeout(resolve, 550)),
      ]);

      if (newResults && request === requestId.current) {
        setCurrentResults(newResults);
        // Reset to initial semantic mode where left column scrolls independently
        setHasReachedDoctorsBottom(false);
        setActiveTurn(null);
        setCompletedTurns([]);
        if (leftColRef.current) {
          leftColRef.current.scrollTop = 0;
        }
      }
    } catch (err) {
      console.warn("Live search query error:", err);
    } finally {
      if (request === requestId.current) setIsRequerying(false);
    }
  };

  // ── Stage Orchestrator for Active Turn ──
  // 0. Settling phase (260ms): prompt smoothly glides up near the top before thinking starts
  useEffect(() => {
    if (!activeTurn || activeTurn.phase !== "settling") return;
    const timer = setTimeout(() => {
      setActiveTurn((prev) =>
        prev
          ? { ...prev, phase: prev.apiReady ? "drafting" : "thinking" }
          : null
      );
    }, 260);
    return () => clearTimeout(timer);
  }, [activeTurn?.id, activeTurn?.phase]);

  // 1. Thinking phase: waits until the live API lookup resolves, then smoothly begins drafting
  useEffect(() => {
    if (!activeTurn || activeTurn.phase !== "thinking" || !activeTurn.apiReady) return;
    const timer = setTimeout(() => {
      setActiveTurn((prev) => (prev && prev.apiReady ? { ...prev, phase: "drafting" } : prev));
    }, 180);
    return () => clearTimeout(timer);
  }, [activeTurn?.id, activeTurn?.phase, activeTurn?.apiReady]);

  // 2. Drafting typewriter effect (2 chars per 12ms tick — crisp, responsive streaming feel)
  useEffect(() => {
    if (!activeTurn || activeTurn.phase !== "drafting") return;

    if (activeTurn.typedIndex < activeTurn.fullNarrative.length) {
      const timer = setTimeout(() => {
        setActiveTurn((prev) => {
          if (!prev || prev.phase !== "drafting") return prev;
          const nextIndex = Math.min(prev.fullNarrative.length, prev.typedIndex + 2);
          return {
            ...prev,
            typedIndex: nextIndex,
            displayedNarrative: prev.fullNarrative.slice(0, nextIndex),
          };
        });
      }, 12);
      return () => clearTimeout(timer);
    } else {
      // Typewriter finished -> brief skeleton shimmer before revealing personalized cards
      const timer = setTimeout(() => {
        setActiveTurn((prev) => (prev ? { ...prev, phase: "skeleton" } : null));
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [activeTurn?.phase, activeTurn?.typedIndex, activeTurn?.fullNarrative]);

  // 3. Skeleton Shimmer phase (320ms) -> Complete (Personalized Doctor Cards, Treatments & Chips revealed!)
  useEffect(() => {
    if (!activeTurn || activeTurn.phase !== "skeleton") return;
    const timer = setTimeout(() => {
      setActiveTurn((prev) => (prev ? { ...prev, phase: "complete" } : null));
      setTimeout(() => {
        chatAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 90);
    }, 320);
    return () => clearTimeout(timer);
  }, [activeTurn?.phase]);

  // Smooth scroll handler to glide newest prompt smoothly near the top of the Pulse viewport
  const performScrollToTurnTop = useCallback(() => {
    const container = unifiedScrollRef.current;
    if (!container) return;

    // Reset internal scroll of doctor cards column if it had been scrolled in non-active mode
    if (leftColRef.current) {
      leftColRef.current.scrollTop = 0;
    }

    const turnEl = activeTurnRef.current;
    let targetY = 0;
    if (turnEl) {
      const containerRect = container.getBoundingClientRect();
      const turnRect = turnEl.getBoundingClientRect();
      targetY = Math.max(0, Math.round(container.scrollTop + (turnRect.top - containerRect.top) - 18));
    } else if (chatStartRef.current) {
      const containerRect = container.getBoundingClientRect();
      const startRect = chatStartRef.current.getBoundingClientRect();
      targetY = Math.max(0, Math.round(container.scrollTop + (startRect.top - containerRect.top) - 24));
    }

    container.scrollTo({
      top: targetY,
      behavior: "smooth",
    });
  }, []);

  // Staged automatic scroll on transition into Pulse AI or new prompt
  useEffect(() => {
    if (!isPulseActive || !activeTurn) return;

    if (activeTurn.emergency) {
      // Reveal the call action above the composer, including on narrow phones.
      const frame = requestAnimationFrame(() => {
        const container = unifiedScrollRef.current;
        container?.scrollTo({ top: container.scrollHeight, behavior: "instant" });
      });
      return () => cancelAnimationFrame(frame);
    }

    // Wait for DOM layout commit with overflowY: auto & unclipped split layout, then glide smoothly
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        performScrollToTurnTop();
      });
    });
    const fallbackTimer = setTimeout(performScrollToTurnTop, 160);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(fallbackTimer);
    };
  }, [isPulseActive, activeTurn?.id, performScrollToTurnTop]);

  // Handle sending a follow-up prompt in Pulse (live-API backed, empathetic, hyper-personalized)
  const handleSendPulsePrompt = async (customPrompt?: string) => {
    const raw = (customPrompt ?? pulseInput).trim();
    if (!raw) return;

    const priorPrompts = [
      activeQuery,
      ...completedTurns.map((turn) => turn.userPrompt),
      ...(activeTurn ? [activeTurn.userPrompt] : []),
    ];

    // Emergency updates take priority immediately, even while a routine answer is animating.
    const emergencyReply = getPulseEmergencyResponse(raw, priorPrompts);
    if (activeTurn && activeTurn.phase !== "complete" && !emergencyReply) return;

    // Archive current completed turn if present
    if (activeTurn && activeTurn.phase === "complete") {
      setCompletedTurns((prev) => [
        ...prev,
        {
          id: activeTurn.id,
          userPrompt: activeTurn.userPrompt,
          introText: activeTurn.introText,
          narrative: activeTurn.fullNarrative,
          doctors: activeTurn.doctors,
          treatments: activeTurn.treatments,
          relatedSpecialties: activeTurn.relatedSpecialties,
          preferredVisitMode: activeTurn.preferredVisitMode,
          resolvedLocation: activeTurn.resolvedLocation,
          emergency: activeTurn.emergency,
          followupChips: activeTurn.followupChips,
          timestamp: "Just now",
        },
      ]);
    }

    setPulseInput("");
    setIsListening(false);

    const turnId = `turn-${Date.now()}`;
    const currentReq = ++pulseRequestId.current;

    // Transition smoothly into unified Pulse AI stream
    setIsPulseActive(true);
    setIsTopSearchVisible(false);

    if (emergencyReply) {
      setActiveTurn({
        id: turnId,
        userPrompt: raw,
        introText: emergencyReply.introText,
        fullNarrative: emergencyReply.narrative,
        displayedNarrative: emergencyReply.narrative,
        typedIndex: emergencyReply.narrative.length,
        doctors: [],
        treatments: [],
        relatedSpecialties: [],
        resolvedLocation: selectedLocation,
        emergency: true,
        followupChips: [],
        apiReady: true,
        phase: "complete",
      });
      return;
    }

    // Put turn in settling -> thinking while we fetch live personalized results from the API
    setActiveTurn({
      id: turnId,
      userPrompt: raw,
      introText: "",
      fullNarrative: "",
      displayedNarrative: "",
      typedIndex: 0,
      doctors: [],
      treatments: [],
      relatedSpecialties: [],
      resolvedLocation: selectedLocation,
      emergency: false,
      followupChips: [],
      apiReady: false,
      phase: "settling",
    });

    try {
      const [pulseReply] = await Promise.all([
        resolveLivePulseFollowup({
          prompt: raw,
          activeQuery,
          selectedLocation,
          currentResults,
          previousPrompts: priorPrompts,
          pageContext,
        }),
        new Promise((resolve) => setTimeout(resolve, 460)),
      ]);

      if (currentReq !== pulseRequestId.current) return;

      setActiveTurn((prev) => {
        if (!prev || prev.id !== turnId) return prev;
        return {
          ...prev,
          introText: pulseReply.introText,
          fullNarrative: pulseReply.narrative,
          displayedNarrative: "",
          typedIndex: 0,
          doctors: pulseReply.doctors,
          treatments: pulseReply.treatments,
          relatedSpecialties: pulseReply.relatedSpecialties,
          preferredVisitMode: pulseReply.preferredVisitMode,
          resolvedLocation: pulseReply.resolvedLocation,
          followupChips: pulseReply.followupChips,
          apiReady: true,
          phase: prev.phase === "settling" ? "settling" : "drafting",
        };
      });
    } catch {
      if (currentReq !== pulseRequestId.current) return;
      const fallbackDocs = currentResults.doctors.slice(0, 2);
      setActiveTurn((prev) => {
        if (!prev || prev.id !== turnId) return prev;
        return {
          ...prev,
          introText: `I’m here to help you find the right specialist near ${selectedLocation}.`,
          fullNarrative: fallbackDocs[0]
            ? `Based on your current search, we suggest starting with ${fallbackDocs[0].name} (${fallbackDocs[0].speciality}) at ${fallbackDocs[0].hospital}. You can book a slot directly below or ask me to narrow by area or video consultation.`
            : `Please try another symptom, specialty, or hospital area so I can match you with available specialists.`,
          doctors: fallbackDocs,
          treatments: currentResults.treatments.slice(0, 2),
          relatedSpecialties: currentResults.relatedSpecialties.slice(0, 3),
          followupChips: ["Who's available tomorrow?", "Show video consultation doctors", "Help me choose"],
          apiReady: true,
          phase: "drafting",
        };
      });
    }
  };

  const isZeroResults =
    !isPulseActive &&
    (currentResults.status === "empty" ||
      currentResults.doctors.length === 0 ||
      currentResults.status === "error");

  const options = currentResults.consultationOptions;
  const showPulseFollowupBar =
    !isZeroResults &&
    !isRequerying &&
    (!options || isPulseActive) &&
    (alwaysShowPulseBar || isPulseActive || hasReachedDoctorsBottom || isPulseInputFocused || pulseInput.trim().length > 0);

  const semanticQuickChips = pageContext?.quickChips?.length
    ? pageContext.quickChips
    : [
        "Who's available tomorrow?",
        currentResults.doctors.length >= 2 ? "Compare the first two" : "Video consult options",
        "Help me choose",
      ];

  return (
    <div ref={resultsContainerRef} className={styles.resultsContainer} style={{ position: "relative" }}>
      {/* ── Active Pulse Ambient Background Aura (Soft gradient aura in active chat mode) ── */}
      <div
        className={`${styles.pulseActiveAmbientBg} ${isPulseActive ? styles.pulseActiveAmbientBgVisible : ""}`}
        aria-hidden="true"
      />

      {/* ── 1. Top Header Row: Location Dropdown + Close Button ── */}
      <div
        className={`${styles.topHeaderRow} ${!showTopSearchBar ? styles.topHeaderRowCompact : ""}`}
        style={{ position: "relative", zIndex: 60 }}
      >
        <div className={styles.headerLeftGroup}>
          <LocationSelector
            selectedLocation={selectedLocation}
            onSelectLocation={(loc) => {
              onSelectLocation(loc);
              setIsTopSearchVisible(true);
              void handleTopSearchSubmit(undefined, activeQuery, loc);
            }}
          />
        </div>

        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close results"
        >
          <X size={18} />
        </button>
      </div>

      {/* ── 2 & 3. Results Stage: GPU-Floating Search Bar + Zero-Reflow Scroll Area ── */}
      <div
        className={styles.resultsStageWrap}
        data-search-hidden={!showTopSearchBar ? "true" : undefined}
      >
        <div
          className={styles.floatingSearchBar}
          aria-hidden={!showTopSearchBar}
          inert={!showTopSearchBar}
        >
          <form
            className={styles.resultsQueryBar}
            onSubmit={handleTopSearchSubmit}
          >
            <div
              className={styles.resultsQueryLeft}
              onClick={() => topInputRef.current?.focus()}
            >
              <Search size={20} className={styles.resultsQuerySearchIcon} />
              <input
                ref={topInputRef}
                type="text"
                className={styles.resultsQueryInput}
                value={inputValue}
                onFocus={() => setIsTopSearchFocused(true)}
                onBlur={() => setIsTopSearchFocused(false)}
                onChange={(e) => {
                  const val = e.target.value;
                  const words = countWords(val);
                  if (words <= MAX_SEARCH_WORDS) {
                    setInputValue(val);
                  } else {
                    setInputValue(enforceWordLimit(val, MAX_SEARCH_WORDS));
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleTopSearchSubmit();
                  }
                }}
                placeholder="Search doctors, specialities, symptoms..."
                aria-label="Search prompt"
              />
            </div>

            {inputValue.trim() !== activeQuery.trim() && inputValue.trim().length > 0 && !isRequerying && (
              <button
                type="submit"
                className={styles.querySendBtn}
                title="Search with updated prompt"
                aria-label="Submit search"
              >
                <span>Search</span>
                <ArrowRight size={14} />
              </button>
            )}
          </form>

          {/* Crisp Horizon Underline (NH Brand Blue) */}
          <div className={`${styles.redDivider} ${styles.resultsQueryDivider}`} />
        </div>

      {/* ── 3. Single Permanent Unified Canvas Container ── */}
      {/* ALWAYS mounted so layout, dimensions, and scroll transitions are 100% reliable */}
      <div
        ref={unifiedScrollRef}
        className={`${styles.unifiedResultsScrollArea} ${isPulseActive ? styles.unifiedResultsScrollAreaActive : ""}`}
        data-show-choices={options && !isPulseActive && !isRequerying ? "true" : undefined}
        data-lenis-prevent="true"
        style={{
          position: "relative",
          zIndex: 5,
          overflowY: isPulseActive ? "auto" : "hidden",
        }}
      >
        {/* Mobile Viewport Segmented Control (Hidden when zero results) */}
        {!isRequerying && !isZeroResults && (
          <div className={styles.mobileSegmentedControl} role="tablist" aria-label="Search results views">
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === "doctors"}
              className={`${styles.mobileSegmentBtn} ${mobileTab === "doctors" ? styles.mobileSegmentBtnActive : ""}`}
              onClick={() => setMobileTab("doctors")}
            >
              <span>{options ? "Visit options" : `Doctors (${currentResults.doctors.length})`}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === "care"}
              className={`${styles.mobileSegmentBtn} ${mobileTab === "care" ? styles.mobileSegmentBtnActive : ""}`}
              onClick={() => setMobileTab("care")}
            >
              <span>Care & Info ({currentResults.treatments.length + currentResults.articles.length})</span>
            </button>
          </div>
        )}

        {/* Semantic Results Section */}
        {isRequerying ? (
          <SearchResultsSkeleton />
        ) : isZeroResults ? (
          <div className={styles.resultsEmptyLayout}>
            <PrimaryResults
              doctors={currentResults.doctors}
              totalDoctors={currentResults.totalDoctors}
              selectedLocation={selectedLocation}
              proximityMessage={currentResults.proximityMessage}
              proximityTier={currentResults.proximityTier}
              query={activeQuery}
              status={currentResults.status}
              errorMessage={currentResults.errorMessage}
              onRetry={() => handleTopSearchSubmit()}
              onSelectSpecialty={(spec) => handleTopSearchSubmit(undefined, spec)}
              onAskPulse={(customPrompt?: string) => {
                handleSendPulsePrompt(customPrompt || `Help me understand care options for ${activeQuery}`);
              }}
            />
          </div>
        ) : (
          <div
            className={`${styles.resultsSplitLayout} ${isPulseActive ? styles.resultsSplitLayoutPulseActive : ""}`}
            data-mobile-tab={mobileTab}
          >
            {/* ── LEFT COLUMN: Recommended Doctors ── */}
            {/* Before Pulse is active: ONLY this left column scrolls vertically under the smooth frosted gradient blur */}
            {/* When Pulse is active: overflow becomes visible so content flows up into the unified feed */}
            <div
              ref={leftColWrapRef}
              className={`${styles.resultsLeftColWrap} ${isPulseActive ? styles.resultsLeftColWrapPulseActive : ""}`}
            >
              <div
                ref={leftColRef}
                className={styles.resultsLeftCol}
                data-lenis-prevent="true"
                tabIndex={0}
                role="region"
                aria-label="Doctors list"
                data-consultation-options={options ? "true" : undefined}
                style={
                  isPulseActive
                    ? { overflowY: "visible", height: "auto", maxHeight: "none", paddingBottom: 0 }
                    : {
                        overflowY: "auto",
                        height: "100%",
                        maxHeight: "100%",
                        paddingBottom: options ? 0 : (alwaysShowPulseBar || currentResults.doctors.length > 4) ? 136 : 24,
                      }
                }
              >
                {options ? (
                  <ConsultationChoices
                    key={JSON.stringify([activeQuery, selectedLocation])}
                    options={options}
                    query={activeQuery}
                    location={selectedLocation}
                  />
                ) : <PrimaryResults
                  doctors={currentResults.doctors}
                  totalDoctors={currentResults.totalDoctors}
                  selectedLocation={selectedLocation}
                  proximityMessage={currentResults.proximityMessage}
                  proximityTier={currentResults.proximityTier}
                  query={activeQuery}
                  relatedSpecialties={currentResults.relatedSpecialties}
                  pageContext={pageContext}
                  status={currentResults.status}
                  errorMessage={currentResults.errorMessage}
                  onRetry={() => handleTopSearchSubmit()}
                  onSelectSpecialty={(spec) => handleTopSearchSubmit(undefined, spec)}
                  onAskPulse={(customPrompt?: string) => {
                    handleSendPulsePrompt(customPrompt || `Help me understand care options for ${activeQuery}`);
                  }}
                />}
              </div>
            </div>

            {/* ── RIGHT COLUMN: Treatments, Articles & Specialties (Steady & Static) ── */}
            <TertiaryResults
              treatments={currentResults.treatments}
              articles={currentResults.articles}
              relatedSpecialties={currentResults.relatedSpecialties}
              onSelectSpecialtyTag={(tag) => {
                if (onSelectSpecialtyTag) {
                  onSelectSpecialtyTag(tag);
                } else {
                  handleTopSearchSubmit(undefined, tag);
                }
              }}
              query={activeQuery}
              onClose={onClose}
              onNavigateOut={onNavigateOut}
            />
          </div>
        )}

        {/* ── Marker where conversational feed begins ── */}
        <div ref={chatStartRef} style={{ height: 1 }} />

        {/* ── 4. Conversational AI Stream (When Pulse is active) ── */}
        {isPulseActive && (
          <div className={styles.aiChatStreamSection}>
            {/* Prior Completed Turns */}
            {completedTurns.map((turn) => (
              <div key={turn.id} className={styles.aiTurnBlock}>
                {/* User Prompt Message Bubble (Right Aligned) */}
                <div className={styles.aiUserBubbleRow}>
                  <div className={styles.aiUserBubble}>{turn.userPrompt}</div>
                </div>

                {/* Pulse AI Clinical Response */}
                <div className={styles.aiBotResponseRow}>
                  <p className={styles.aiBotIntroText}>{turn.introText}</p>
                  <p className={styles.aiBotNarrativeText}>{turn.narrative}</p>

                  {turn.emergency && <PulseEmergencyCard />}

                  {turn.doctors.length > 0 && (
                    <div
                      className={`${styles.aiBotDoctorsGrid} ${
                        turn.doctors.length === 1 ? styles.aiBotDoctorsGridSingle : ""
                      }`}
                    >
                      {turn.doctors.map((doc) => (
                        <SearchDoctorCard
                          key={`${turn.id}-${doc.id}`}
                          doctor={doc}
                          selectedLocation={turn.resolvedLocation || selectedLocation}
                          isVideoContext={turn.preferredVisitMode === "video"}
                          single={turn.doctors.length === 1}
                        />
                      ))}
                    </div>
                  )}

                  {(turn.treatments.length > 0 || turn.relatedSpecialties.length > 0) && (
                    <div className={styles.aiBotCareStrip}>
                      {turn.treatments.length > 0 && (
                        <div className={styles.aiBotTreatmentsList}>
                          {turn.treatments.map((t) => {
                            const href = resolveTreatmentHref(t);
                            return (
                              <Link
                                key={`${turn.id}-${t.id}`}
                                href={href}
                                className={styles.aiBotTreatmentPill}
                                onClick={(e) => {
                                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                                  if (onNavigateOut) {
                                    e.preventDefault();
                                    onNavigateOut(href);
                                  }
                                }}
                              >
                                <Stethoscope size={13} aria-hidden="true" />
                                <span>{t.title}</span>
                                <ChevronRight size={12} aria-hidden="true" />
                              </Link>
                            );
                          })}
                        </div>
                      )}
                      {turn.relatedSpecialties.length > 0 && (
                        <div className={styles.aiBotSpecialtyTags}>
                          {turn.relatedSpecialties.map((spec) => (
                            <button
                              key={`${turn.id}-spec-${spec}`}
                              type="button"
                              className={styles.editorialPill}
                              onClick={() => void handleSendPulsePrompt(`Show ${spec} specialists near ${turn.resolvedLocation || selectedLocation}`)}
                            >
                              {spec}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Follow-up suggestion chips */}
                  {turn.followupChips.length > 0 && <div className={styles.aiBotFollowupsWrap}>
                    <div className={styles.aiBotFollowupsHeader}>
                      <Sparkles size={16} className={styles.aiBotSparkleIcon} />
                      <span>If you are looking for something else</span>
                    </div>

                    <div className={styles.aiBotChipsRow}>
                      {turn.followupChips.map((chipText) => (
                        <button
                          key={chipText}
                          type="button"
                          className={styles.aiBotChipBtn}
                          onClick={() => void handleSendPulsePrompt(chipText)}
                        >
                          {chipText}
                        </button>
                      ))}
                    </div>
                  </div>}
                </div>
              </div>
            ))}

            {/* Active Animated Turn (Prompt glides up -> Thinking (live API) -> Drafting -> Skeleton -> Hyper-Personalized Result) */}
            {activeTurn && (
              <div key={activeTurn.id} ref={activeTurnRef} className={styles.aiTurnBlock}>
                {/* Step 1: User Prompt Message Bubble glides smoothly upward from input */}
                <div className={styles.aiUserBubbleRow}>
                  <motion.div
                    className={styles.aiUserBubble}
                    initial={{ opacity: 0, y: 36, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {activeTurn.userPrompt}
                  </motion.div>
                </div>

                {/* Step 2: Pulse is Thinking (Live API Lookup + Empathy Synthesis) */}
                {activeTurn.phase === "thinking" && (
                  <motion.div
                    className={styles.pulseThinkingPill}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <PulseAIAvatar size={22} isPulsing />
                    <span>Pulse AI is checking live specialists &amp; care options in {selectedLocation}</span>
                    <span className={styles.pulseThinkingDots}>
                      <span />
                      <span />
                      <span />
                    </span>
                  </motion.div>
                )}

                {/* Step 3: Empathy Lead + Streaming Personalized Narrative */}
                {(activeTurn.phase === "drafting" || activeTurn.phase === "skeleton" || activeTurn.phase === "complete") && (
                  <motion.div
                    className={styles.aiBotResponseRow}
                    role={activeTurn.emergency ? "alert" : undefined}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <p className={styles.aiBotIntroText}>{activeTurn.introText}</p>
                    <p className={styles.aiBotNarrativeText}>
                      {activeTurn.phase === "drafting"
                        ? activeTurn.displayedNarrative
                        : activeTurn.fullNarrative}
                      {activeTurn.phase === "drafting" && (
                        <span className={styles.typewriterCaret} />
                      )}
                    </p>

                    {activeTurn.emergency && <PulseEmergencyCard />}

                    {/* Step 4: Doctor Skeleton Card with Shimmer appears briefly before reveal */}
                    {activeTurn.phase === "skeleton" && activeTurn.doctors.length > 0 && (
                      <motion.div
                        className={`${styles.aiBotDoctorsGrid} ${
                          activeTurn.doctors.length === 1 ? styles.aiBotDoctorsGridSingle : ""
                        }`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.22 }}
                      >
                        {activeTurn.doctors.map((doc) => (
                          <div key={`skel-${doc.id}`} className={styles.pulseDoctorSkeletonCard} style={{ height: 224, minHeight: 224 }}>
                            <div className={styles.pulseSkeletonShimmer} />
                            <div className={`${styles.pulseSkeletonBar} ${styles.pulseSkeletonBarTitle}`} />
                            <div className={`${styles.pulseSkeletonBar} ${styles.pulseSkeletonBarSub}`} />
                            <div className={`${styles.pulseSkeletonBar} ${styles.pulseSkeletonBarLocation}`} />
                            <div className={`${styles.pulseSkeletonBar} ${styles.pulseSkeletonBarBtn}`} />
                          </div>
                        ))}
                      </motion.div>
                    )}

                    {/* Step 5: Final Hyper-Personalized Solution (Live Doctor Cards + Treatments + Follow-up Chips) */}
                    {activeTurn.phase === "complete" && (
                      <>
                        {activeTurn.doctors.length > 0 && (
                          <motion.div
                            className={`${styles.aiBotDoctorsGrid} ${
                              activeTurn.doctors.length === 1 ? styles.aiBotDoctorsGridSingle : ""
                            }`}
                            initial={{ opacity: 0, scale: 0.97, y: 8 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          >
                            {activeTurn.doctors.map((doc) => (
                              <SearchDoctorCard
                                key={`${activeTurn.id}-${doc.id}`}
                                doctor={doc}
                                selectedLocation={activeTurn.resolvedLocation || selectedLocation}
                                isVideoContext={activeTurn.preferredVisitMode === "video"}
                                single={activeTurn.doctors.length === 1}
                              />
                            ))}
                          </motion.div>
                        )}

                        {(activeTurn.treatments.length > 0 || activeTurn.relatedSpecialties.length > 0) && (
                          <motion.div
                            className={styles.aiBotCareStrip}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.08, duration: 0.25 }}
                          >
                            {activeTurn.treatments.length > 0 && (
                              <div className={styles.aiBotTreatmentsList}>
                                {activeTurn.treatments.map((t) => {
                                  const href = resolveTreatmentHref(t);
                                  return (
                                    <Link
                                      key={`${activeTurn.id}-${t.id}`}
                                      href={href}
                                      className={styles.aiBotTreatmentPill}
                                      onClick={(e) => {
                                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                                        if (onNavigateOut) {
                                          e.preventDefault();
                                          onNavigateOut(href);
                                        }
                                      }}
                                    >
                                      <Stethoscope size={13} aria-hidden="true" />
                                      <span>{t.title}</span>
                                      <ChevronRight size={12} aria-hidden="true" />
                                    </Link>
                                  );
                                })}
                              </div>
                            )}
                            {activeTurn.relatedSpecialties.length > 0 && (
                              <div className={styles.aiBotSpecialtyTags}>
                                {activeTurn.relatedSpecialties.map((spec) => (
                                  <button
                                    key={`${activeTurn.id}-spec-${spec}`}
                                    type="button"
                                    className={styles.editorialPill}
                                    onClick={() => void handleSendPulsePrompt(`Show ${spec} specialists near ${activeTurn.resolvedLocation || selectedLocation}`)}
                                  >
                                    {spec}
                                  </button>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}

                        {activeTurn.followupChips.length > 0 && <motion.div
                          className={styles.aiBotFollowupsWrap}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.12, duration: 0.3 }}
                        >
                          <div className={styles.aiBotFollowupsHeader}>
                            <Sparkles size={16} className={styles.aiBotSparkleIcon} />
                            <span>If you are looking for something else</span>
                          </div>

                          <div className={styles.aiBotChipsRow}>
                            {activeTurn.followupChips.map((chipText, chipIdx) => (
                              <motion.button
                                key={chipText}
                                type="button"
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.15 + chipIdx * 0.05, duration: 0.22 }}
                                className={styles.aiBotChipBtn}
                                onClick={() => void handleSendPulsePrompt(chipText)}
                              >
                                {chipText}
                              </motion.button>
                            ))}
                          </div>
                        </motion.div>}
                      </>
                    )}
                  </motion.div>
                )}
              </div>
            )}

            <div ref={chatAnchorRef} style={{ height: 1 }} />
          </div>
        )}
      </div>
      </div>

      {/* ── Smooth Frosted Gradient Blur & Follow-up "Ask Pulse" Bar (Figma 523:389) ── */}
      {!isZeroResults && (
        <>
          <div
            className={`${styles.pulseDockBackdrop} ${isPulseActive ? styles.pulseDockBackdropActive : styles.pulseDockBackdropCompact} ${showPulseFollowupBar ? styles.pulseDockVisible : styles.pulseDockHidden}`}
            style={
              dockMetrics
                ? isPulseActive
                  ? {
                      left: 0,
                      width: dockMetrics.containerWidth,
                      right: "auto",
                    }
                  : {
                      left: Math.max(0, dockMetrics.left - 10),
                      width: dockMetrics.leftWidth + 20,
                      right: "auto",
                    }
                : undefined
            }
            aria-hidden="true"
          />

          <div
            className={`${styles.floatingPulseDock} ${isPulseActive ? styles.floatingPulseDockExpanded : styles.floatingPulseDockCompact} ${showPulseFollowupBar ? styles.pulseDockVisible : styles.pulseDockHidden}`}
            style={
              dockMetrics
                ? isPulseActive
                  ? {
                      left: 18,
                      width: Math.max(280, dockMetrics.containerWidth - 36),
                      right: "auto",
                      zIndex: 25,
                    }
                  : {
                      left: dockMetrics.left,
                      width: dockMetrics.leftWidth,
                      right: "auto",
                      zIndex: 25,
                    }
                : { zIndex: 25 }
            }
          >
            <div
              className={styles.floatingPulseDockCol}
              style={{ width: "100%", maxWidth: "100%" }}
            >
              <AnimatePresence initial={false}>
                {!isPulseActive && (
                  <motion.div
                    key="semanticQuickChipsRow"
                    className={styles.pulseQuickChipsRow}
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: "auto", marginBottom: 9 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: "hidden" }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    style={{ pointerEvents: showPulseFollowupBar ? "auto" : "none" }}
                  >
                    {semanticQuickChips.map((chipText) => (
                      <button
                        key={chipText}
                        type="button"
                        className={styles.pulseQuickChip}
                        onClick={() => handleSendPulsePrompt(chipText)}
                      >
                        {chipText}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <div
                className={styles.floatingPulseComposerRow}
                style={{ pointerEvents: showPulseFollowupBar ? "auto" : "none" }}
              >
                {/* Round Gradient-Blue Plus Button Outside Pill (Figma 523:399) */}
                <button
                  type="button"
                  className={styles.floatingPulsePlusBtn}
                  onClick={() => pulseInputRef.current?.focus()}
                  aria-label="New Prompt"
                  title="Ask Pulse"
                >
                  <Plus size={18} strokeWidth={2.0} />
                </button>

                <form
                  className={`${styles.floatingPulsePill} ${isPulseActive ? styles.floatingPulsePillExpanded : styles.floatingPulsePillCompact}`}
                  style={{ flex: 1, minWidth: 0 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendPulsePrompt();
                  }}
                >
                  {/* Input Field */}
                  <input
                    ref={pulseInputRef}
                    type="text"
                    className={styles.floatingPulseInput}
                    placeholder={
                      pageContext
                        ? `Ask Pulse to summarize or find doctors for ${pageContext.title}...`
                        : "Ask Pulse"
                    }
                    value={pulseInput}
                    onChange={(e) => setPulseInput(e.target.value)}
                    onFocus={() => setIsPulseInputFocused(true)}
                    onBlur={() => setIsPulseInputFocused(false)}
                    aria-label="Ask Pulse"
                  />

                  <div className={styles.floatingPulseTrailingActions}>
                    <span className={styles.floatingPulseDivider} aria-hidden="true" />
                    {/* Right Action: Send Button (if text entered) or Mic Icon */}
                    {pulseInput.trim().length > 0 ? (
                      <button
                        type="submit"
                        className={styles.floatingPulseSendBtn}
                        aria-label="Send prompt"
                        title="Send to Pulse AI"
                      >
                        <Send size={15} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={`${styles.floatingPulseMicBtn} ${isListening ? styles.floatingPulseMicActive : ""}`}
                        onClick={() => {
                          setIsListening((prev) => !prev);
                          if (!isListening) {
                            setPulseInput(`Who's available tomorrow for ${activeQuery || "a consultation"}?`);
                            pulseInputRef.current?.focus();
                          }
                        }}
                        aria-label="Voice input"
                        title={isListening ? "Listening..." : "Speak to Pulse AI"}
                      >
                        <Mic size={19} />
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
);
}
