"use client";

import { searchCardDoctors } from "./searchCardDoctors";
import { doctorCardBookingHref, doctorCardProfileHref } from "@/features/search/doctorCardProfile";
import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, X, ArrowRight, Plus, Mic, Send, Briefcase, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./NHSearchExperience.module.css";
import {
  SearchResultsData,
  DoctorCardData,
  getSearchResults,
  countWords,
  enforceWordLimit,
  MAX_SEARCH_WORDS
} from "./searchData";
import LocationSelector from "./LocationSelector";
import PrimaryResults from "./PrimaryResults";
import ConsultationChoices from "./ConsultationChoices";
import TertiaryResults from "./TertiaryResults";
import SearchResultsSkeleton from "./SearchResultsSkeleton";
import PulseAIAvatar from "./PulseAIAvatar";
import { analyzePulseIntent } from "./pulseClinicalEngine";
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
}

interface CompletedTurn {
  id: string;
  userPrompt: string;
  introText: string;
  narrative: string;
  doctor?: DoctorCardData;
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
  doctor?: DoctorCardData;
  emergency?: boolean;
  followupChips: string[];
  phase: "settling" | "thinking" | "drafting" | "skeleton" | "complete";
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
  const lastReverseWheelTimeRef = useRef(0);

  // Follow-up dock visibility: hidden initially on landing, revealed only when scrolled to bottom of primary doctors (sticky once Pulse is active)
  const [hasReachedDoctorsBottom, setHasReachedDoctorsBottom] = useState(false);
  const [isPulseInputFocused, setIsPulseInputFocused] = useState(false);

  // Synchronize incoming props
  useEffect(() => {
    setCurrentResults(results);
    setHasReachedDoctorsBottom(false);
    reverseScrollStepsRef.current = 0;
    lastLeftScrollTopRef.current = 0;
  }, [results]);

  useEffect(() => {
    setActiveQuery(query || "c");
    setInputValue(query || "c");
  }, [query]);

  // Scroll position tracking: Re-appear top search bar ONLY when user scrolls all the way back up to semantic results
  const [isScrolledToTop, setIsScrolledToTop] = useState(true);

  useEffect(() => {
    const container = unifiedScrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      // Re-appear when user scrolls all the way up to semantic results (<= 35px from top)
      const atTop = container.scrollTop <= 35;
      setIsScrolledToTop(atTop);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  // Track scrolling inside the primary Doctor Cards column (leftColRef)
  useEffect(() => {
    const leftEl = leftColRef.current;
    if (!leftEl) return;

    const handleLeftScroll = () => {
      const currentTop = leftEl.scrollTop;
      const prevTop = lastLeftScrollTopRef.current;
      lastLeftScrollTopRef.current = currentTop;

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
  }, [currentResults, isRequerying, isPulseActive]);

  // Top search query bar remains cleanly anchored at the top without collapsing/jumping mid-scroll
  const showTopSearchBar = true;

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
  // 0. Settling phase (380ms): prompt smoothly glides up near the top before response unfolds
  useEffect(() => {
    if (!activeTurn || activeTurn.phase !== "settling") return;
    const timer = setTimeout(() => {
      setActiveTurn((prev) => (prev ? { ...prev, phase: "thinking" } : null));
    }, 380);
    return () => clearTimeout(timer);
  }, [activeTurn?.id, activeTurn?.phase]);

  // 1. Thinking phase (650ms) -> Drafting phase
  useEffect(() => {
    if (!activeTurn || activeTurn.phase !== "thinking") return;
    const timer = setTimeout(() => {
      setActiveTurn((prev) => (prev ? { ...prev, phase: "drafting" } : null));
    }, 650);
    return () => clearTimeout(timer);
  }, [activeTurn?.id, activeTurn?.phase]);

  // 2. Drafting typewriter character-by-character effect (14ms per char)
  useEffect(() => {
    if (!activeTurn || activeTurn.phase !== "drafting") return;

    if (activeTurn.typedIndex < activeTurn.fullNarrative.length) {
      const timer = setTimeout(() => {
        setActiveTurn((prev) => {
          if (!prev || prev.phase !== "drafting") return prev;
          const nextIndex = prev.typedIndex + 1;
          return {
            ...prev,
            typedIndex: nextIndex,
            displayedNarrative: prev.fullNarrative.slice(0, nextIndex),
          };
        });
      }, 14);
      return () => clearTimeout(timer);
    } else {
      // Typewriter finished -> transition to skeleton shimmer
      const timer = setTimeout(() => {
        setActiveTurn((prev) => (prev ? { ...prev, phase: "skeleton" } : null));
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [activeTurn?.phase, activeTurn?.typedIndex, activeTurn?.fullNarrative]);

  // 3. Skeleton Shimmer phase (650ms) -> Complete (Doctor Card & Chips revealed!)
  useEffect(() => {
    if (!activeTurn || activeTurn.phase !== "skeleton") return;
    const timer = setTimeout(() => {
      setActiveTurn((prev) => (prev ? { ...prev, phase: "complete" } : null));
      // Keep the user prompt comfortably near the top; only nudge if card bottom sits below dock
      setTimeout(() => {
        chatAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 90);
    }, 650);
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

  // Intelligent clinical responder that analyzes the user's inquiry and selects matching verified specialists
  const resolvePulseAIResponse = (
    queryText: string,
    location: string,
    availableDoctors: DoctorCardData[]
  ): {
    introText: string;
    narrative: string;
    doctor: DoctorCardData;
    followupChips: string[];
  } => {
    const lower = queryText.toLowerCase().trim();

    // 0. Specific Doctor Name Matching (Checks availableDoctors and prominent consultants)
    const matchedDoctor = availableDoctors.find((d) => {
      const cleanDocName = d.name.toLowerCase().replace(/^dr\.\s*/i, "");
      const parts = cleanDocName.split(" ").filter((p) => p.length >= 4);
      return parts.some((p) => lower.includes(p));
    });

    if (matchedDoctor) {
      return {
        introText: `Clinical Profile: ${matchedDoctor.name} (${matchedDoctor.speciality})`,
        narrative: `${matchedDoctor.name} is a senior consultant in ${matchedDoctor.speciality} at ${matchedDoctor.hospital}, bringing ${matchedDoctor.experience} of dedicated healthcare expertise. Known for clinical excellence and strong patient outcomes, consultations are available for in-person OPD clinics and telehealth video reviews.`,
        doctor: matchedDoctor,
        followupChips: [
          `Book OPD slot with ${matchedDoctor.name.split(" ")[1] || "Doctor"}`,
          "Check consultation fees & timings",
          "Doctor's clinical credentials",
        ],
      };
    }

    // 1. Greetings & Introduction ("hi", "hello", "hey", "help", "who are you")
    if (
      lower === "hi" ||
      lower === "hello" ||
      lower === "hey" ||
      lower.startsWith("hi ") ||
      lower.startsWith("hello ") ||
      lower.startsWith("hey ") ||
      lower.includes("who are you") ||
      lower.includes("what can you do") ||
      lower === "help"
    ) {
      const doc = availableDoctors[0] || {
        id: "doc-devi-shetty",
        name: "Dr. Devi Prasad Shetty",
        speciality: "Cardiac Sciences & Chairman",
        hospital: "Narayana Institute of Cardiac Sciences, Bangalore",
        experience: "35+ yrs of experience",
        image: "/doctors/doc_devi_shetty.jpg",
        city: location,
        availableToday: true,
        consultationType: "both",
      };
      return {
        introText: "Pulse AI Clinical Assistant · Narayana Health",
        narrative: "Hello! I am Pulse AI, Narayana Health's clinical intelligence assistant. How can I help you today? You can describe any symptoms you are experiencing, ask about treatment procedures or package costs, or request an appointment with our specialists.",
        doctor: doc,
        followupChips: [
          "Check symptoms with Pulse",
          "Find nearest hospital branch",
          "Book online video consult",
          "24/7 Emergency Helpline",
        ],
      };
    }

    // 2. Inquiries asking for explanation or more details
    if (
      lower.includes("explain") ||
      lower.includes("more detail") ||
      lower.includes("tell me more") ||
      lower.includes("elaborate") ||
      lower.includes("why")
    ) {
      return {
        introText: `Clinical assessment for "${queryText}"`,
        narrative: `Narayana Health's comprehensive clinical protocol starts with advanced diagnostic evaluation (12-lead ECG, 3T MRI, or specialized metabolic panels) to identify root causes. Following initial diagnosis, our multi-disciplinary medical board customizes an evidence-based medical or minimally invasive surgical treatment plan designed for rapid recovery.`,
        doctor: {
          id: "doc-devi-shetty",
          name: "Dr. Devi Prasad Shetty",
          speciality: "Senior Consultant Cardiac Surgeon & Chairman",
          hospital: "Narayana Institute of Cardiac Sciences, Bangalore",
          experience: "35+ yrs of experience",
          image: "/doctors/doc_devi_shetty.jpg",
          city: location,
          availableToday: true,
          consultationType: "both",
        },
        followupChips: [
          "What diagnostic tests are needed?",
          "Book consultation slot",
          "Explore treatment options",
        ],
      };
    }

    // 3. Cardiac inquiries (chest pain, heart, palpitation, bp, bypass, ecg)
    if (
      lower.includes("chest") ||
      lower.includes("heart") ||
      lower.includes("cardio") ||
      lower.includes("bp") ||
      lower.includes("palpitation") ||
      lower.includes("breath") ||
      lower.includes("valve")
    ) {
      return {
        introText: `Cardiac clinical triage for "${queryText}"`,
        narrative: `Exertional chest discomfort, palpitations, or sudden breathing changes require prompt cardiac screening to rule out myocardial ischemia or arrhythmias. At Narayana Health, we provide immediate ECG, 2D-Echocardiogram, and 24/7 cardiac emergency care led by world-renowned specialists.`,
        doctor: {
          id: "doc-devi-shetty",
          name: "Dr. Devi Prasad Shetty",
          speciality: "Cardiac Sciences & Cardiothoracic Surgery",
          hospital: "Narayana Institute of Cardiac Sciences, Bangalore",
          experience: "35+ yrs of experience",
          image: "/doctors/doc_devi_shetty.jpg",
          city: location,
          availableToday: true,
          consultationType: "both",
        },
        followupChips: [
          "Book ECG & 2D Echo",
          "Emergency Cardiac Helpline",
          "Video consult cardiologist",
        ],
      };
    }

    // 4. Orthopaedic & Joint inquiries (knee pain, joint, bone, back pain, spine, arthritis, umesha)
    if (
      lower.includes("knee") ||
      lower.includes("joint") ||
      lower.includes("bone") ||
      lower.includes("back") ||
      lower.includes("ortho") ||
      lower.includes("spine") ||
      lower.includes("fracture") ||
      lower.includes("arthritis") ||
      lower.includes("umesha")
    ) {
      return {
        introText: `Orthopaedic & musculoskeletal assessment for "${queryText}"`,
        narrative: `Persistent joint stiffness, cartilage wear, or radiating spinal discomfort should be evaluated with weight-bearing digital imaging or 3T MRI. Our orthopaedic team specializes in joint preservation, minimally invasive arthroscopy, and robotic-assisted replacements.`,
        doctor: {
          id: "doc-umesha",
          name: "Dr. Umesha C",
          speciality: "Orthopaedic & Joint Replacement Surgery",
          hospital: "Narayana Multispeciality Hospital, Mysore",
          experience: "16 yrs of experience",
          image: "/assets/doctor_3.png",
          city: location,
          availableToday: true,
          consultationType: "both",
        },
        followupChips: [
          "Book digital Joint X-Ray",
          "Robotic knee replacement info",
          "Physiotherapy rehabilitation",
        ],
      };
    }

    // 5. Oncology & Cancer inquiries (cancer, tumor, chemo, biopsy, radiation, oncology, deepak, kittur)
    if (
      lower.includes("cancer") ||
      lower.includes("tumor") ||
      lower.includes("chemo") ||
      lower.includes("biopsy") ||
      lower.includes("oncol") ||
      lower.includes("radiation") ||
      lower.includes("deepak") ||
      lower.includes("kittur")
    ) {
      return {
        introText: `Comprehensive oncology consultation guidance for "${queryText}"`,
        narrative: `At Mazumdar Shaw Cancer Centre, oncology cases are reviewed by our multi-disciplinary Tumour Board — bringing together surgical oncologists, medical oncologists, and radiation specialists to formulate a targeted, precision treatment regimen.`,
        doctor: {
          id: "doc-deepak-kittur",
          name: "Dr. Deepak Kittur C",
          speciality: "Surgical Oncology",
          hospital: "Sahyadri Narayana Multispeciality Hospital",
          experience: "23 yrs of experience",
          image: "/assets/hero_doctor.png",
          city: location,
          availableToday: true,
          consultationType: "both",
        },
        followupChips: [
          "Schedule Tumour Board Review",
          "Second opinion consultation",
          "PET-CT scan booking",
        ],
      };
    }

    // 6. Specific Doctor Inquiries: Dr. Pradeep Kumar
    if (lower.includes("pradeep")) {
      return {
        introText: `Senior Consultant profile for Dr. Pradeep Kumar`,
        narrative: `Dr. Pradeep Kumar is a senior interventional cardiologist at Narayana Health with extensive expertise in complex coronary interventions, radial angiography, and preventive cardiovascular care with an outstanding patient clinical track record.`,
        doctor: {
          id: "doc-pradeep",
          ...searchCardDoctors.cardiology,
          experience: "21 yrs of experience",
          image: "/doctors/doc_bagirath.jpg",
          city: location,
          availableToday: true,
          consultationType: "both",
        },
        followupChips: [
          "Book in-person slot today",
          "Schedule online video consult",
          "Doctor's clinical credentials",
        ],
      };
    }

    // 7. Women's Health & Gynaecology (pregnancy, period, gynae, rashmi, pcos, baby, deliver)
    if (
      lower.includes("pregnan") ||
      lower.includes("gyn") ||
      lower.includes("period") ||
      lower.includes("rashmi") ||
      lower.includes("pcos") ||
      lower.includes("deliver") ||
      lower.includes("maternity")
    ) {
      return {
        introText: `Women's health & obstetrics guidance for "${queryText}"`,
        narrative: `Narayana Health offers complete care for women across high-risk obstetrics, painless deliveries, laparoscopic gynaecological procedures, and fertility management backed by advanced neonatal intensive care (NICU).`,
        doctor: {
          id: "doc-rashmi-hanchinal",
          name: "Dr. Rashmi C Hanchinal",
          speciality: "Obstetrics & Gynaecology",
          hospital: "Sahyadri Narayana Multispeciality Hospital",
          experience: "12 yrs of experience",
          image: "/doctors/doc_ananya.jpg",
          city: location,
          availableToday: true,
          consultationType: "both",
        },
        followupChips: [
          "Book Pelvic Ultrasound",
          "High-risk pregnancy clinic",
          "Maternity package details",
        ],
      };
    }

    // 8. Diabetes & Endocrinology (sugar, diabetes, thyroid, endocrine, chythanya)
    if (
      lower.includes("diabet") ||
      lower.includes("sugar") ||
      lower.includes("thyroid") ||
      lower.includes("endo") ||
      lower.includes("metabol") ||
      lower.includes("chythanya")
    ) {
      return {
        introText: `Endocrinology & metabolic management for "${queryText}"`,
        narrative: `Effective management of diabetes and thyroid imbalances requires structured glycemic tracking, lipid risk screening, and customized endocrinology care to prevent vascular, renal, or ocular complications.`,
        doctor: {
          id: "doc-chythanya",
          name: "Dr. Chythanya D C",
          speciality: "Endocrinology, Diabetes & Metabolic Medicine",
          hospital: "Narayana Multispeciality Hospital, Mysore",
          experience: "20 yrs of experience",
          image: "/assets/doctor_3.png",
          city: location,
          availableToday: true,
          consultationType: "both",
        },
        followupChips: [
          "Book HbA1c & Lipid profile",
          "Personalized diet consultation",
          "Check available doctor slots",
        ],
      };
    }

    // 9. Neurology / Brain / Headache / Migraine / Stroke
    if (
      lower.includes("headache") ||
      lower.includes("migraine") ||
      lower.includes("brain") ||
      lower.includes("neuro") ||
      lower.includes("seizure") ||
      lower.includes("dizzy") ||
      lower.includes("stroke") ||
      lower.includes("numb")
    ) {
      const neuroDoc = availableDoctors.find((d) => d.speciality.toLowerCase().includes("neuro")) || {
        id: "doc-neuro",
        ...searchCardDoctors.neurology,
        experience: "19 yrs of experience",
        image: "/assets/hero_doctor.png",
        city: location,
        availableToday: true,
        consultationType: "both" as const,
      };
      return {
        introText: `Neurological assessment for "${queryText}"`,
        narrative: `Persistent or acute neurological symptoms such as intense headaches, localized numbness, or balance disturbances warrant comprehensive neurological screening, including high-resolution 3T MRI Brain scanning and specialist clinical evaluation.`,
        doctor: neuroDoc,
        followupChips: [
          "Book 3T Brain MRI scan",
          "Comprehensive headache clinic",
          "Stroke protocol helpline",
        ],
      };
    }

    // 10. Pediatrics & Child Health
    if (
      lower.includes("child") ||
      lower.includes("baby") ||
      lower.includes("pediatric") ||
      lower.includes("infant") ||
      lower.includes("kid")
    ) {
      const pediaDoc = availableDoctors.find((d) => d.speciality.toLowerCase().includes("paed") || d.speciality.toLowerCase().includes("ped")) || {
        id: "doc-pedia",
        ...searchCardDoctors.paediatrics,
        experience: "17 yrs of experience",
        image: "/assets/doctor_1.png",
        city: location,
        availableToday: true,
        consultationType: "both" as const,
      };
      return {
        introText: `Pediatric & child health guidance for "${queryText}"`,
        narrative: `Our Department of Pediatrics provides dedicated neonatal and child care, covering acute childhood infections, growth and development milestones, pediatric surgical interventions, and immunizations under specialized pediatric supervision.`,
        doctor: pediaDoc,
        followupChips: [
          "Child vaccination schedule",
          "Pediatric OPD consultation",
          "Neonatal & pediatric ICU care",
        ],
      };
    }

    // 11. Pulmonology / Respiratory / Lungs / Cough / Asthma
    if (
      lower.includes("cough") ||
      lower.includes("asthma") ||
      lower.includes("lung") ||
      lower.includes("pulmon") ||
      lower.includes("wheez") ||
      lower.includes("bronch")
    ) {
      const pulmDoc = availableDoctors.find((d) => d.speciality.toLowerCase().includes("pulmon")) || {
        id: "doc-pulm",
        name: "Dr. Vivek Menon",
        speciality: "Pulmonology & Respiratory Medicine",
        hospital: "Mazumdar Shaw Medical Centre, Bangalore",
        experience: "18 yrs of experience",
        image: "/doctors/doc_vivek.jpg",
        city: location,
        availableToday: true,
        consultationType: "both" as const,
      };
      return {
        introText: `Respiratory & pulmonary triage for "${queryText}"`,
        narrative: `Persistent coughing, wheezing, or shortness of breath indicates bronchial hyper-responsiveness or lower respiratory conditions. Narayana Health's pulmonary suite provides pulmonary function tests (PFT), chest HRCT, and expert broncho-alveolar care.`,
        doctor: pulmDoc,
        followupChips: [
          "Book Pulmonary Function Test (PFT)",
          "Chest HRCT scan booking",
          "Asthma & allergy review",
        ],
      };
    }

    // 12. Gastroenterology / Liver / Digestion / Acidity
    if (
      lower.includes("stomach") ||
      lower.includes("gastric") ||
      lower.includes("acid") ||
      lower.includes("liver") ||
      lower.includes("abdomen") ||
      lower.includes("digest") ||
      lower.includes("gastro")
    ) {
      const gastroDoc = availableDoctors.find((d) => d.speciality.toLowerCase().includes("gastro")) || {
        id: "doc-gastro",
        name: "Dr. Bagirath Raghuraman",
        speciality: "Medical Gastroenterology & Hepatology",
        hospital: "Narayana Multispeciality Hospital, Bangalore",
        experience: "22 yrs of experience",
        image: "/doctors/doc_bagirath.jpg",
        city: location,
        availableToday: true,
        consultationType: "both" as const,
      };
      return {
        introText: `Gastroenterology clinical assessment for "${queryText}"`,
        narrative: `Recurrent acid reflux, abdominal cramping, or digestive discomfort requires targeted gastrointestinal investigation. We offer high-definition endoscopy, abdominal ultrasound, and specialized liver function panels for precise clinical management.`,
        doctor: gastroDoc,
        followupChips: [
          "Book Upper GI Endoscopy",
          "Abdominal Ultrasound scan",
          "Liver health checkup",
        ],
      };
    }

    // 13. Cost / Insurance / Hospital inquiries
    if (
      lower.includes("cost") ||
      lower.includes("price") ||
      lower.includes("package") ||
      lower.includes("insurance") ||
      lower.includes("cashless")
    ) {
      return {
        introText: `Transparent pricing & insurance desk for "${queryText}"`,
        narrative: `Narayana Health supports cashless hospitalisation across 35+ national insurance providers and TPAs. Our on-site financial counselling desk assists with pre-authorization, package estimation, and government health schemes.`,
        doctor: {
          id: "doc-vivek",
          name: "Dr. Vivek Menon",
          speciality: "Interventional Cardiologist & Clinical Director",
          hospital: "Mazumdar Shaw Medical Center, Bangalore",
          experience: "18 yrs of experience",
          image: "/doctors/doc_vivek.jpg",
          city: location,
          availableToday: true,
          consultationType: "both",
        },
        followupChips: [
          "Cashless insurance TPA list",
          "Health checkup packages",
          "Speak with patient coordinator",
        ],
      };
    }

    // 14. Booking / Appointments / Video Consult
    if (
      lower.includes("book") ||
      lower.includes("appointment") ||
      lower.includes("video") ||
      lower.includes("tele") ||
      lower.includes("slot")
    ) {
      return {
        introText: `Appointment scheduling for "${queryText}"`,
        narrative: `You can instantly confirm an OPD appointment or secure video consultation with verified senior consultants at Narayana Health. Same-day emergency walk-ins are also accommodated across all hospital branches.`,
        doctor: availableDoctors[0] || {
          id: "doc-devi-shetty",
          name: "Dr. Devi Prasad Shetty",
          speciality: "Cardiac Sciences & Chairman",
          hospital: "Narayana Institute of Cardiac Sciences, Bangalore",
          experience: "35+ yrs of experience",
          image: "/doctors/doc_devi_shetty.jpg",
          city: location,
          availableToday: true,
          consultationType: "both",
        },
        followupChips: [
          "Today's available slots",
          "Book video consultation",
          "View hospital locations",
        ],
      };
    }

    // 15. General clinical intent triage fallback via pulseClinicalEngine
    const triage = analyzePulseIntent(queryText, [], location);
    const matchingDoc = availableDoctors.find((d) =>
      triage.specialty && d.speciality.toLowerCase().includes(triage.specialty.toLowerCase())
    ) || availableDoctors[0] || {
      id: "doc-devi-shetty",
      name: "Dr. Devi Prasad Shetty",
      speciality: "Cardiac Sciences & Chairman",
      hospital: "Narayana Health City, Bangalore",
      experience: "35+ yrs of experience",
      image: "/doctors/doc_devi_shetty.jpg",
      city: location,
      availableToday: true,
      consultationType: "both",
    };

    return {
      introText: `Clinical assessment for "${queryText}"`,
      narrative: triage.clinicalMessage || `Based on your inquiry regarding "${queryText}", our medical team recommends an evaluation with a senior specialist in ${triage.specialty || matchingDoc.speciality || "Internal Medicine"}. We provide same-day diagnostic workups, in-person OPD clinics, and telehealth video reviews.`,
      doctor: matchingDoc,
      followupChips: [
        `Book OPD consultation with ${matchingDoc.name.split(" ")[1] || "Specialist"}`,
        "Check available appointment slots",
        "Explore specialized health packages",
      ],
    };
  };

  // Handle sending a prompt in Pulse
  const handleSendPulsePrompt = (customPrompt?: string) => {
    const raw = (customPrompt ?? pulseInput).trim();
    if (!raw) return;

    // Emergency updates take priority, even while a routine answer is animating.
    const emergencyReply = getPulseEmergencyResponse(raw, [
      activeQuery,
      ...completedTurns.map((turn) => turn.userPrompt),
      ...(activeTurn ? [activeTurn.userPrompt] : []),
    ]);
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
          doctor: activeTurn.doctor,
          emergency: activeTurn.emergency,
          followupChips: activeTurn.followupChips,
          timestamp: "Just now",
        },
      ]);
    }

    setPulseInput("");
    setIsListening(false);

    const turnId = `turn-${Date.now()}`;
    const userPrompt = raw;

    // Intelligent clinical conversation resolution based on user inquiry
    const pulseReply = emergencyReply
      ? { ...emergencyReply, doctor: undefined, followupChips: [] }
      : resolvePulseAIResponse(raw, selectedLocation, currentResults.doctors);

    // Step 1: Transition into unified AI mode
    setIsPulseActive(true);
    setIsScrolledToTop(false);

    // Emergency guidance and its call action appear immediately.
    setActiveTurn({
      id: turnId,
      userPrompt,
      introText: pulseReply.introText,
      fullNarrative: pulseReply.narrative,
      displayedNarrative: emergencyReply ? pulseReply.narrative : "",
      typedIndex: 0,
      doctor: pulseReply.doctor,
      emergency: Boolean(emergencyReply),
      followupChips: pulseReply.followupChips,
      phase: emergencyReply ? "complete" : "settling",
    });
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
    (isPulseActive || hasReachedDoctorsBottom || isPulseInputFocused || pulseInput.trim().length > 0);

  const semanticQuickChips = [
    "Who's available tomorrow?",
    "Compare the first two",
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
      <div className={styles.topHeaderRow} style={{ position: "relative", zIndex: 60 }}>
        <div className={styles.headerLeftGroup}>
          <LocationSelector
            selectedLocation={selectedLocation}
            onSelectLocation={(loc) => {
              onSelectLocation(loc);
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

      {/* ── 2. Top Search Query Bar (With Search icon & crisp blue underline) ── */}
      {/* Reappears ONLY when scrolled all the way to the top of semantic results, hides on scroll down */}
      <AnimatePresence>
        {showTopSearchBar && (
          <motion.div
            key="topQueryBarGroup"
            style={{ position: "relative", zIndex: 1, width: "100%" }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0, overflow: "hidden" }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <form
              className={styles.resultsQueryBar}
              onSubmit={handleTopSearchSubmit}
            >
              <div
                className={styles.resultsQueryLeft}
                onClick={() => topInputRef.current?.focus()}
              >
                <Search size={22} className={styles.resultsQuerySearchIcon} />
                <input
                  ref={topInputRef}
                  type="text"
                  className={styles.resultsQueryInput}
                  value={inputValue}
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
            <div className={styles.redDivider} style={{ margin: "8px 0 12px" }} />
          </motion.div>
        )}
      </AnimatePresence>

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
                        paddingBottom: options ? 0 : currentResults.doctors.length > 4 ? 132 : 24,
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

                  {turn.doctor && (
                    <div className={styles.aiBotDoctorCardWrap}>
                      <div className={styles.refDoctorCard} style={{ minHeight: 230, height: 230 }}>
                        <Link
                          href={doctorCardProfileHref(turn.doctor, selectedLocation)}
                          className={styles.refDocCardProfileLink}
                          aria-label={`View profile of ${turn.doctor.name}`}
                        />
                        <img
                          src={turn.doctor.image}
                          alt={turn.doctor.name}
                          className={styles.refDocFullImage}
                          draggable={false}
                        />
                        <div className={styles.refDocOverlayContent}>
                          <div className={styles.refDocBottomFlex}>
                            <div className={styles.refDocTextCol}>
                              <h3 className={styles.refDocName} title={turn.doctor.name}>
                                {turn.doctor.name}
                              </h3>
                              <div className={styles.refDocSpecialty} title={turn.doctor.speciality}>
                                {turn.doctor.speciality}
                              </div>
                              <div className={styles.refDocExpRow}>
                                <Briefcase size={12} className={styles.refDocExpIcon} />
                                <span>{turn.doctor.experience}</span>
                              </div>
                              <div className={styles.refDocHospital} title={turn.doctor.hospital}>
                                {turn.doctor.hospital}
                              </div>
                            </div>

                            <Link
                              href={doctorCardBookingHref(turn.doctor, selectedLocation)}
                              className={styles.refBookBtnWhite}
                            >
                              Book
                            </Link>
                          </div>
                        </div>
                      </div>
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
                          onClick={() => handleSendPulsePrompt(chipText)}
                        >
                          {chipText}
                        </button>
                      ))}
                    </div>
                  </div>}
                </div>
              </div>
            ))}

            {/* Active Animated Turn (Prompt glides up -> Thinking -> Drafting -> Skeleton -> Solution) */}
            {activeTurn && (
              <div key={activeTurn.id} ref={activeTurnRef} className={styles.aiTurnBlock}>
                {/* Step 1: User Prompt Message Bubble glides smoothly upward from input */}
                <div className={styles.aiUserBubbleRow}>
                  <motion.div
                    className={styles.aiUserBubble}
                    initial={{ opacity: 0, y: 36, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {activeTurn.userPrompt}
                  </motion.div>
                </div>

                {/* Step 2: Pulse is Thinking (Pulsing Avatar + Animated Dots) */}
                {activeTurn.phase === "thinking" && (
                  <motion.div
                    className={styles.pulseThinkingPill}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <PulseAIAvatar size={22} isPulsing />
                    <span>Pulse AI is analyzing symptoms &amp; matching specialists in {selectedLocation}</span>
                    <span className={styles.pulseThinkingDots}>
                      <span />
                      <span />
                      <span />
                    </span>
                  </motion.div>
                )}

                {/* Step 3: Pulse is Drafting Text (Typewriter effect) */}
                {(activeTurn.phase === "drafting" || activeTurn.phase === "skeleton" || activeTurn.phase === "complete") && (
                  <motion.div
                    className={styles.aiBotResponseRow}
                    role={activeTurn.emergency ? "alert" : undefined}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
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

                    {/* Step 4: Doctor Skeleton Card with Shimmer appears while thinking/loading */}
                    {activeTurn.phase === "skeleton" && (
                      <motion.div
                        className={styles.aiBotDoctorCardWrap}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.25 }}
                      >
                        <div className={styles.pulseDoctorSkeletonCard} style={{ height: 230, minHeight: 230 }}>
                          <div className={styles.pulseSkeletonShimmer} />
                          <div className={`${styles.pulseSkeletonBar} ${styles.pulseSkeletonBarTitle}`} />
                          <div className={`${styles.pulseSkeletonBar} ${styles.pulseSkeletonBarSub}`} />
                          <div className={`${styles.pulseSkeletonBar} ${styles.pulseSkeletonBarLocation}`} />
                          <div className={`${styles.pulseSkeletonBar} ${styles.pulseSkeletonBarBtn}`} />
                        </div>
                      </motion.div>
                    )}

                    {/* Step 5: Final Solution Revealed (Doctor Card + Follow-up Recommendation Chips) */}
                    {activeTurn.phase === "complete" && (
                      <>
                        {activeTurn.doctor && (
                          <motion.div
                            className={styles.aiBotDoctorCardWrap}
                            initial={{ opacity: 0, scale: 0.96, y: 8 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <div className={styles.refDoctorCard} style={{ minHeight: 230, height: 230 }}>
                              <Link
                                href={doctorCardProfileHref(activeTurn.doctor, selectedLocation)}
                                className={styles.refDocCardProfileLink}
                                aria-label={`View profile of ${activeTurn.doctor.name}`}
                              />
                              <img
                                src={activeTurn.doctor.image}
                                alt={activeTurn.doctor.name}
                                className={styles.refDocFullImage}
                                draggable={false}
                              />
                              <div className={styles.refDocOverlayContent}>
                                <div className={styles.refDocBottomFlex}>
                                  <div className={styles.refDocTextCol}>
                                    <h3 className={styles.refDocName} title={activeTurn.doctor.name}>
                                      {activeTurn.doctor.name}
                                    </h3>
                                    <div className={styles.refDocSpecialty} title={activeTurn.doctor.speciality}>
                                      {activeTurn.doctor.speciality}
                                    </div>
                                    <div className={styles.refDocExpRow}>
                                      <Briefcase size={12} className={styles.refDocExpIcon} />
                                      <span>{activeTurn.doctor.experience}</span>
                                    </div>
                                    <div className={styles.refDocHospital} title={activeTurn.doctor.hospital}>
                                      {activeTurn.doctor.hospital}
                                    </div>
                                  </div>

                                  <Link
                                    href={doctorCardBookingHref(activeTurn.doctor, selectedLocation)}
                                    className={styles.refBookBtnWhite}
                                  >
                                    Book
                                  </Link>
                                </div>
                              </div>
                            </div>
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
                                onClick={() => handleSendPulsePrompt(chipText)}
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
                    placeholder="Ask Pulse"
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
                            setPulseInput("Tell me more about Dr Pradeep kumar");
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
