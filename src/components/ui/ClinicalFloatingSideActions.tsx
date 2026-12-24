"use client";

import { createPortal } from "react-dom";
import { healthCatalogueEntry } from "@/lib/healthCatalogueEntry";
import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Calendar, FlaskConical } from "lucide-react";
import Lottie from "lottie-react";
import pulseAnimation from "../../../public/assets/pulse animation.json";
import PulseAIWorkspace from "@/features/pulse-ai/PulseAIWorkspace";
import { duration, ease } from "@/lib/motion";
import { NH_HELPLINE } from "@/lib/contact";
import styles from "./ClinicalFloatingSideActions.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";
import SecondOpinionIcon from "@/components/ui/icons/SecondOpinionIcon";
import StethoscopeIcon from "@/components/ui/icons/StethoscopeIcon";

interface ClinicalFloatingSideActionsProps {
  emergency?: boolean;
  consultHref?: string;
  consultLabel?: string;
  conditionTitle?: string;
  mobileConsultHref?: string;
  mobileVisible?: boolean;
  mobileOnly?: boolean;
  hideDesktopWhileVisibleId?: string;
  pulseQuery?: string;
  supportPhone?: string;
  secondOpinionHref?: string;
  isScrolled?: boolean;
}

export default function ClinicalFloatingSideActions({
  emergency = false,
  consultHref,
  consultLabel,
  conditionTitle,
  mobileConsultHref,
  mobileVisible,
  mobileOnly = false,
  hideDesktopWhileVisibleId,
  pulseQuery,
  supportPhone = NH_HELPLINE.raw,
  secondOpinionHref = "/book-an-appointment?flow=second-opinion",
  isScrolled: propIsScrolled,
}: ClinicalFloatingSideActionsProps) {
  const pathname = usePathname() || "/";
  const reduced = useReducedMotion();
  const [internalScrolled, setInternalScrolled] = useState(false);
  const [isNearFooter, setIsNearFooter] = useState(false);
  const [isPulseOpen, setIsPulseOpen] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);
  const [overlappingSection, setOverlappingSection] = useState<string>();

  useEffect(() => {
    if (!hideDesktopWhileVisibleId) return;
    const section = document.getElementById(hideDesktopWhileVisibleId);
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      setOverlappingSection(entry.isIntersecting ? hideDesktopWhileVisibleId : undefined);
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, [hideDesktopWhileVisibleId, pathname]);
  const [isScrollingDown, setIsScrollingDown] = useState(false);
  const isReadingPage = pathname.split("/").filter(Boolean).length > 1
    && !pathname.startsWith("/search/")
    && !pathname.startsWith("/book-an-appointment/");

  // Page-aware defaults based on current route
  const pageContext = useMemo(() => {
    if (pathname.startsWith("/diagnostics") || pathname.startsWith("/lab-tests")) {
      return {
        href: healthCatalogueEntry("test"),
        desktopLabel: "Book\nLab Test",
        icon: "lab" as const,
        title: "Diagnostic Tests",
        query: "Help me understand diagnostic lab tests, preparation requirements, and report timelines at Narayana Health.",
      };
    }
    if (pathname.startsWith("/book-an-appointment") || pathname.startsWith("/doctors")) {
      return {
        href: pathname.startsWith("/doctors/") ? "#book-appointment-btn" : "/book-an-appointment",
        desktopLabel: "Book\nAppointment",
        icon: "calendar" as const,
        title: "Doctor Consultation",
        query: "Help me find the right specialist doctor and book an appointment at Narayana Health.",
      };
    }
    if (pathname.startsWith("/symptoms")) {
      return {
        href: "/book-an-appointment",
        desktopLabel: "Find a\nSpecialist",
        icon: "specialist" as const,
        title: "Symptom Evaluation",
        query: "I am experiencing symptoms and want clinical guidance on warning signs and which specialist to consult.",
      };
    }
    if (pathname.startsWith("/diseases") || pathname.startsWith("/disease")) {
      return {
        href: "/book-an-appointment",
        desktopLabel: "Find a\nSpecialist",
        icon: "specialist" as const,
        title: "Condition Care",
        query: "I want to learn about condition management, treatment options, and specialists at Narayana Health.",
      };
    }
    if (pathname.startsWith("/treatments") || pathname.startsWith("/procedures")) {
      return {
        href: "/book-an-appointment",
        desktopLabel: "Find a\nSpecialist",
        icon: "specialist" as const,
        title: "Procedures & Care",
        query: "I want to know about surgical procedures, recovery timelines, and specialist consultations at Narayana Health.",
      };
    }
    if (pathname.startsWith("/specialities")) {
      return {
        href: "/book-an-appointment",
        desktopLabel: "Find a\nSpecialist",
        icon: "specialist" as const,
        title: "Clinical Specialities",
        query: "Help me explore clinical specialities, treatments, and leading specialists at Narayana Health.",
      };
    }
    if (pathname.startsWith("/hospitals")) {
      return {
        href: "/book-an-appointment",
        desktopLabel: "Find a\nSpecialist",
        icon: "specialist" as const,
        title: "Narayana Health Hospitals",
        query: "Help me find the nearest Narayana Health hospital, emergency care, and available specialists.",
      };
    }
    if (pathname.startsWith("/blog") || pathname.startsWith("/articles")) {
      return {
        href: "/book-an-appointment",
        desktopLabel: "Find a\nSpecialist",
        icon: "specialist" as const,
        title: "Health Guides",
        query: "I have questions about a health topic or want to consult a Narayana Health specialist.",
      };
    }
    return {
      href: "/book-an-appointment",
      desktopLabel: "Find a\nSpecialist",
      icon: "specialist" as const,
      title: "Narayana Health Care",
      query: "I want clinical guidance on symptoms, diagnosis, and finding a specialist at Narayana Health.",
    };
  }, [pathname]);

  useEffect(() => {
    const checkViewport = () => {
      setIsMobileOrTablet(typeof window !== "undefined" && window.innerWidth <= 1100);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport, { passive: true });
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (propIsScrolled === undefined) {
        const scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
        setInternalScrolled(scrollPos > 280);
      }

      const footerEl = document.querySelector("[data-site-footer], footer");
      if (footerEl) {
        const rect = footerEl.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        setIsNearFooter(rect.top < vh - 40);
      } else {
        setIsNearFooter(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [propIsScrolled]);

  useEffect(() => {
    if (!isReadingPage) return;
    const scrollPosition = () => Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
    let introduction: HTMLElement | null = null;
    const introductionEnd = () => {
      const hero = document.querySelector<HTMLElement>("[data-detail-hero], [data-listing-hero], [data-profile-hero], header");
      if (!introduction?.isConnected) {
        introduction = Array.from(document.querySelectorAll<HTMLElement>("article > section, section[id], section[aria-labelledby]"))
          .find(section => !section.closest("nav, aside, footer, dialog")
            && section.getBoundingClientRect().height > 0
            && (!hero || (section !== hero && !section.contains(hero) && !hero.contains(section)
              && Boolean(hero.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING)))) ?? null;
      }
      const nav = document.querySelector<HTMLElement>("[data-site-nav]");
      const readingTop = (nav?.offsetHeight ?? 0) + 24;
      if (introduction) return introduction.getBoundingClientRect().bottom + window.scrollY - readingTop;
      // A detail template without semantic sections still gets an introductory fold.
      return (hero ? hero.getBoundingClientRect().bottom + window.scrollY : 280) + window.innerHeight / 2;
    };
    let previous = scrollPosition();
    let direction = 0;
    let distance = 0;
    let initialized = false;
    const reset = () => {
      previous = scrollPosition();
      direction = 0;
      distance = 0;
      const pastIntroduction = previous > introductionEnd();
      // Browser chrome resizing must not cancel a reveal during upward scrolling.
      if (!initialized || !pastIntroduction) setIsScrollingDown(pastIntroduction);
      initialized = true;
    };
    const update = () => {
      const position = scrollPosition();
      const delta = position - previous;
      previous = position;
      if (window.innerWidth > 1100) return;
      // Preserve a keyboard user's focused action while they scroll.
      if (document.activeElement?.matches(":focus-visible") && document.activeElement.closest("[data-reading-mobile-dock]")) return;
      // Keep the original entrance visible through the first reading section.
      // Direction-based dismissal starts only once that section passes the navbar.
      if (position <= introductionEnd()) { setIsScrollingDown(false); distance = 0; direction = 0; return; }
      if (!delta) return;
      const nextDirection = Math.sign(delta);
      if (nextDirection !== direction) { direction = nextDirection; distance = 0; }
      distance += Math.abs(delta);
      // Accumulate a small deliberate movement to avoid jitter from tiny deltas.
      if (distance >= 12) setIsScrollingDown(direction > 0);
    };
    reset();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", reset, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", reset);
    };
  }, [pathname, isReadingPage]);

  const showActions = propIsScrolled !== undefined ? propIsScrolled : internalScrolled;
  const hideDesktop = hideDesktopWhileVisibleId && overlappingSection === hideDesktopWhileVisibleId;
  const showMobileDock = (mobileVisible ?? (showActions && !isNearFooter))
    && (!isReadingPage || !isScrollingDown);

  // Normalize generic "Book\nConsultation" to page-aware label so all pages share consistent context-aware phrasing
  const isGenericConsultLabel =
    !consultLabel ||
    consultLabel === "Book\nConsultation" ||
    consultLabel === "Book Consultation";

  const resolvedDesktopLabel = isGenericConsultLabel ? pageContext.desktopLabel : consultLabel;
  const resolvedHref = consultHref && consultHref !== "/doctors" ? consultHref : pageContext.href;
  const resolvedConditionTitle = conditionTitle || pageContext.title;
  const findDoctorHref = mobileConsultHref ?? (pageContext.icon === "lab" ? "/book-an-appointment" : resolvedHref);
  const callHref = `tel:${supportPhone.replace(/\s+/g, "")}`;
  const defaultQuery =
    pulseQuery ||
    (conditionTitle
      ? `I want to know about ${conditionTitle}: clinical guidance, diagnosis, and treatment options.`
      : pageContext.query);

  // Render label with <br /> if newline is present on desktop
  const renderLabel = (text: string) => {
    const parts = text.split("\n");
    return (
      <>
        {parts.map((p, idx) => (
          <React.Fragment key={idx}>
            {p}
            {idx < parts.length - 1 && <br />}
          </React.Fragment>
        ))}
      </>
    );
  };

  const renderPrimaryIcon = () => {
    if (pageContext.icon === "lab") return <FlaskConical size={22} />;
    if (pageContext.icon === "calendar") return <Calendar size={22} />;
    return <StethoscopeIcon size={24} />;
  };

  return (
    <>
      <AnimatePresence>
        {showActions && !isMobileOrTablet && !mobileOnly && !hideDesktop && (
          <motion.div
            key="desktop-clinical-rail"
            className={styles.floatingSideBoxes}
            initial={{ opacity: 0, x: 45, y: "-50%", scale: 0.94 }}
            animate={{ opacity: 1, x: 0, y: "-50%", scale: 1 }}
            exit={{ opacity: 0, x: 45, y: "-50%", scale: 0.94 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            role="region"
            aria-label="Quick clinical actions"
          >
            {emergency && <>
              <a href={callHref} className={styles.floatingBoxItem} aria-label="Call emergency care">
                <div className={`${styles.boxIconWrap} ${styles.emergencyIcon}`}><CallIcon /></div>
                <span className={styles.boxLabel}>Call</span>
              </a>
              <div className={styles.boxDivider} aria-hidden="true" />
            </>}
            {/* Box 1: Page-Aware Primary Action (e.g. Find a Specialist / Book Lab Test / Book Appointment) */}
            <Link
              href={resolvedHref}
              className={styles.floatingBoxItem}
              title={`${resolvedDesktopLabel.replace("\n", " ")} — ${resolvedConditionTitle}`}
              aria-label={resolvedDesktopLabel.replace("\n", " ")}
            >
              <div className={emergency ? styles.boxIconWrap : `${styles.boxIconWrap} ${styles.primaryIcon}`}>
                {renderPrimaryIcon()}
              </div>
              <span className={styles.boxLabel}>
                {renderLabel(resolvedDesktopLabel)}
              </span>
            </Link>

            {!emergency && <>
            <div className={styles.boxDivider} aria-hidden="true" />

            {/* Box 2: Second Opinion CTA Floater */}
            <Link
              href={secondOpinionHref}
              className={styles.floatingBoxItem}
              title={`Request a Second Opinion — ${resolvedConditionTitle}`}
              aria-label="Request a Second Opinion"
            >
              <div className={styles.boxIconWrap}>
                <SecondOpinionIcon size={24} />
              </div>
              <span className={styles.boxLabel}>
                <>Second<br />Opinion</>
              </span>
            </Link>

            <div className={styles.boxDivider} aria-hidden="true" />

            {/* Box 3: Ask Pulse AI */}
            <button
              type="button"
              className={styles.floatingBoxItem}
              onClick={() => setIsPulseOpen(true)}
              title={`Ask Pulse AI about ${resolvedConditionTitle}`}
              aria-label="Ask Pulse AI"
            >
              <div className={styles.boxIconWrap}>
                <div className={styles.pulseLottieBox}>
                  <Lottie animationData={pulseAnimation} loop={!reduced} autoplay={!reduced} />
                </div>
              </div>
              <span className={styles.boxLabel}>
                <>Ask<br />Pulse</>
              </span>
            </button>
            </>}
          </motion.div>
        )}

      </AnimatePresence>

      {isMobileOrTablet && createPortal(
        <AnimatePresence>
          {showMobileDock && (
            <motion.div
              className={styles.dock}
              data-reading-mobile-dock={isReadingPage || undefined}
              initial={reduced ? false : { y: 48, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { y: 40, opacity: 0 }}
              transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out }}
              role="region"
              aria-label={emergency ? "Emergency actions" : "Quick clinical actions"}
            >
              <div className={styles.animatedSurface}>
                {!emergency && <span className={styles.bookingAccent} aria-hidden="true">
                  <span className={styles.accentGlow}><span className={styles.accentTrack} /></span>
                  <span className={styles.accentStroke}><span className={styles.accentTrack} /></span>
                </span>}
                <div className={`${styles.surface} ${styles.summary}`} data-appointment-summary="true">
                  {emergency ? (
                    <strong className={styles.emergencyTitle}>Emergency 24x7</strong>
                  ) : (
                    <Link href={findDoctorHref} className={styles.primary}>
                      <StethoscopeIcon size={18} />
                      Find a doctor
                    </Link>
                  )}
                  <button
                    type="button"
                    className={styles.pulseAction}
                    onClick={() => setIsPulseOpen(true)}
                    aria-label={`Ask Pulse AI about ${resolvedConditionTitle}`}
                  >
                    <span className={styles.mobilePulseLottieBox} aria-hidden="true">
                      <Lottie animationData={pulseAnimation} loop={!reduced} autoplay={!reduced} />
                    </span>
                    <span>Ask Pulse</span>
                  </button>
                  {!emergency && (
                    <a
                      className={styles.callAction}
                      href={callHref}
                      aria-label={`Call ${supportPhone} to book an appointment`}
                    >
                      <CallIcon size={18} aria-hidden="true" />
                    </a>
                  )}
                  {emergency && (
                    <a href={callHref} className={styles.emergencyCall}>
                      <CallIcon size={18} aria-hidden="true" />
                      Call us
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}

      {/* ─── PULSE AI OVERLAY ────────────────────────────────────────────── */}
      {isPulseOpen && createPortal(
        <PulseAIWorkspace
          onClose={() => setIsPulseOpen(false)}
          initialQuery={defaultQuery}
          backLabel={`Back to ${resolvedConditionTitle}`}
        />,
        document.body,
      )}
    </>
  );
}
