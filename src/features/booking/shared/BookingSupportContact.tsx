"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Phone } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { useEdgeSnapDrag } from "./useEdgeSnapDrag";
import styles from "./BookingSupportContact.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";

const SUPPORT_NUMBER = "08067506836";
const FEEDBACK_MS = 2000;
const INTRO_MS = 3200;
const LISTING_INTRO_MS = 3000;
/** Hover intent: a cursor slipping off for a moment does not fold the pill. */
const COLLAPSE_DELAY_MS = 160;
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Desktop support control shared by doctor discovery and profile pages. */
export default function BookingSupportContact({ combined = false, journey = false, hidden = false }: { combined?: boolean; journey?: boolean; hidden?: boolean }) {
  const reduceMotion = useReducedMotion();
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const root = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [introduced, setIntroduced] = useState(false);
  const [phoneHovered, setPhoneHovered] = useState(false);
  const [phoneFocused, setPhoneFocused] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showCopy = (hovered || focused) && status !== "copied";
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Fixed bottom-right on the listing (not draggable); keeps the scroll scale
  // and stays clear of sticky header content and docked CTAs.
  const fab = useEdgeSnapDrag(root, { storageKey: "nh-call-fab-desktop", defaultSide: "right", active: mounted && combined, movable: false });
  // Open on landing, while hovered or focused, and while copy feedback shows.
  const showHelp = !introduced || phoneHovered || phoneFocused || status !== "idle";

  useEffect(() => {
    if (!mounted) return;
    // Reading time; both contact actions remain available throughout.
    const timer = setTimeout(() => setIntroduced(true), combined ? LISTING_INTRO_MS : INTRO_MS);
    return () => clearTimeout(timer);
  }, [mounted, combined]);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
  }, []);

  const enterPill = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setPhoneHovered(true);
  };
  const leavePill = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => setPhoneHovered(false), COLLAPSE_DELAY_MS);
  };

  useEffect(() => {
    if (!mounted || !root.current) return;
    const contact = root.current;
    let docks: HTMLElement[] = [];
    const position = () => {
      const bounds = contact.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(contact).getPropertyValue("--space-16"));
      const clearance = docks.reduce((value, dock) => {
        const booking = dock.getBoundingClientRect();
        const visible = getComputedStyle(dock).visibility !== "hidden" && getComputedStyle(dock).position === "fixed";
        const overlap = bounds.left < booking.right && bounds.right > booking.left;
        return visible && overlap ? Math.max(value, window.innerHeight - booking.top + gap) : value;
      }, 0);
      contact.style.setProperty("--support-dock-clearance", `${clearance}px`);
    };
    const observer = new ResizeObserver(position);
    observer.observe(contact);
    const discoverDocks = () => {
      const next = Array.from(document.querySelectorAll<HTMLElement>(journey ? "[data-booking-actions][data-docked]:not([data-obscured])" : "[data-profile-booking]"));
      for (const dock of docks) if (!next.includes(dock)) observer.unobserve(dock);
      for (const dock of next) if (!docks.includes(dock)) observer.observe(dock);
      docks = next;
      position();
    };
    const mutations = new MutationObserver(discoverDocks);
    if (journey) mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-docked", "data-obscured"] });
    window.addEventListener("resize", discoverDocks);
    discoverDocks();
    return () => { observer.disconnect(); mutations.disconnect(); window.removeEventListener("resize", discoverDocks); };
  }, [mounted, journey]);

  async function copyNumber() {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(SUPPORT_NUMBER);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    // The listing pill always returns to the number; the profile control
    // keeps its error message until the next attempt, as before.
    if (combined) resetTimer.current = setTimeout(() => setStatus("idle"), FEEDBACK_MS);
    else resetTimer.current = setTimeout(() => setStatus(current => current === "copied" ? "idle" : current), FEEDBACK_MS);
  }

  if (!mounted) return null;

  if (combined) return createPortal(
    <div ref={root} className={styles.contact} data-booking-support data-journey={journey || undefined} hidden={hidden}
      {...fab.attributes}>
      {/* Attention ring around the collapsed call icon; sits outside the clipped pill. */}
      <span className={styles.combinedPulse} data-active={!showHelp} aria-hidden="true" />
      <div className={styles.combined} data-expanded={showHelp}
        onMouseEnter={enterPill} onMouseLeave={leavePill}
        // Keyboard focus holds it open; a mouse click's focus does not, so it
        // still folds when the cursor leaves.
        onFocus={(event) => setPhoneFocused(event.target.matches(":focus-visible"))}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPhoneFocused(false); }}>
        {/* The text copies the number; the blue chip dials it. */}
        <button type="button" className={styles.combinedText} onClick={copyNumber}
          aria-label="Copy hospital support number, 080 6750 6836" title="Copy number"
          tabIndex={showHelp ? 0 : -1} data-status={status}>
          <span className={styles.combinedHint} aria-hidden="true">Call us to book</span>
          <span className={styles.combinedSwap} aria-hidden="true">
            <span className={styles.combinedNumber}>
              080 6750 6836
            </span>
            <span className={styles.combinedFeedback} data-tone={status === "error" ? "error" : "success"}>
              {status === "error" ? "Couldn’t copy" : <><Check className={styles.combinedCheck} strokeWidth={2.25} />Copied</>}
            </span>
          </span>
        </button>
        <a className={styles.combinedCall} href={`tel:${SUPPORT_NUMBER}`}
          aria-label="Call hospital support to book an appointment, 080 6750 6836" title="Call hospital support to book">
          <CallIcon className={styles.combinedIcon} aria-hidden="true" />
        </a>
      </div>
      <span className={styles.status} role="status">
        {status === "copied" ? "Phone number copied" : status === "error" ? "Couldn’t copy. Please dial 080 6750 6836." : ""}
      </span>
    </div>, document.body
  );

  return createPortal(
    <div ref={root} className={styles.contact} data-booking-support>
      <motion.button layout={reduceMotion ? false : true}
        transition={{ layout: { duration: duration.moderate, ease: ease.out } }}
        type="button" className={styles.number} onClick={copyNumber}
        onHoverStart={() => setHovered(true)} onHoverEnd={() => setHovered(false)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        aria-label="Copy phone number 08067506836" title="Copy phone number"
        data-copied={status === "copied"}>
        <motion.span layout={reduceMotion ? false : "position"} className={styles.label} aria-hidden="true">
          {status === "copied" ? "Copied" : "080 6750 6836"}
        </motion.span>
        {showCopy && (
          <motion.span layout={reduceMotion ? false : "position"} className={styles.copyIcon}
            initial={{ opacity: reduceMotion ? 1 : 0 }} animate={{ opacity: 1 }}
            transition={{ duration: reduceMotion ? 0 : duration.fast }} aria-hidden="true">
            <Copy />
          </motion.span>
        )}
      </motion.button>
      <motion.a layout={reduceMotion ? false : true}
        transition={{ layout: { duration: reduceMotion ? 0 : duration.slow, ease: ease.standard } }}
        className={styles.phone} href={`tel:${SUPPORT_NUMBER}`}
        onHoverStart={() => setPhoneHovered(true)} onHoverEnd={() => setPhoneHovered(false)}
        onFocus={() => setPhoneFocused(true)} onBlur={() => setPhoneFocused(false)}
        aria-label="Call 08067506836 to book an appointment" title="Call to book">
        <AnimatePresence initial={false} mode="popLayout">
          {showHelp && <motion.span key="help" layout={reduceMotion ? false : "position"}
            className={styles.helpLabel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : duration.fast }} aria-hidden="true">
            Need help booking?
          </motion.span>}
        </AnimatePresence>
        <motion.span layout={reduceMotion ? false : "position"} className={styles.phoneIcon} aria-hidden="true">
          <CallIcon  />
        </motion.span>
      </motion.a>
      <span className={status === "error" ? styles.error : styles.status} role="status">
        {status === "copied" ? "Phone number copied" : status === "error" ? "Couldn’t copy. Please dial 08067506836." : ""}
      </span>
    </div>, document.body
  );
}
