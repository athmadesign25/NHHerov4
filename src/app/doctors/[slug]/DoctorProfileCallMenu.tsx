"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Copy, Phone } from "lucide-react";
import DrawnCheck from "@/features/booking/shared/DrawnCheck";
import styles from "./DoctorProfileCallMenu.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";

const SUPPORT_NUMBER = "08067506836";
const SUPPORT_DISPLAY = "080 6750 6836";
const FEEDBACK_MS = 2000;
/** Desktop pointer only: touch and small screens keep a plain tap-to-dial. */
const DESKTOP = "(hover: hover) and (pointer: fine) and (min-width: 768px)";

/**
 * Profile call CTA. Mobile: a tap dials. Desktop: hover or click opens two
 * options — Call 080 6750 6836 (tel:) and Copy number.
 *
 * Built on the same UI as the profile's Share popover (ProfileShare): the same
 * glass popover surface and option rows, the same top-layer popover (so the
 * clipping booking dock cannot crop it), placement, hover bridge, and
 * keyboard, Escape, outside-press and scroll handling.
 */
export default function DoctorProfileCallMenu({ className }: { className: string }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const [position, setPosition] = useState<CSSProperties>({});
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const openOrigin = useRef<"hover" | "pointer" | "keyboard">("pointer");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelId = useId();
  /** Trigger centre and viewport inset, for re-centring once the panel's width is known. */
  const anchor = useRef({ centre: 0, inset: 0 });

  const desktop = () => window.matchMedia(DESKTOP).matches;

  const cancelClose = () => {
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  const close = (restoreFocus = false) => {
    cancelClose();
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  };

  const scheduleClose = () => {
    cancelClose();
    // Bridge the gap between the trigger and the floating glass. A
    // keyboard-opened menu stays while its controls have focus.
    if (openOrigin.current === "keyboard" && root.current?.contains(document.activeElement)) return;
    closeTimer.current = setTimeout(() => setOpen(false), 160);
  };

  useEffect(() => () => {
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    if (feedbackTimer.current !== null) clearTimeout(feedbackTimer.current);
  }, []);

  // Before paint: centre on the trigger using the panel's real width.
  useLayoutEffect(() => {
    const popover = panel.current;
    if (!open || !popover) return;
    // Into the top layer first: a closed popover has no width to measure.
    if (!popover.matches(":popover-open")) popover.showPopover();
    const width = popover.offsetWidth;
    const { centre, inset } = anchor.current;
    const left = Math.max(inset, Math.min(centre - width / 2, window.innerWidth - width - inset));
    setPosition(current => current.left === left ? current : { ...current, left });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const popover = panel.current;
    if (popover && !popover.matches(":popover-open")) popover.showPopover();
    if (openOrigin.current === "keyboard") popover?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    };
    const scroll = (event: Event) => {
      if (event.target instanceof Node && popover?.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", scroll);
    return () => {
      if (closeTimer.current !== null) clearTimeout(closeTimer.current);
      closeTimer.current = null;
      popover?.hidePopover();
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", scroll);
    };
  }, [open]);

  // Placement as in Share, but centred on the trigger: above it when there
  // is more room there (always, from the bottom booking dock).
  const openOptions = (origin: "hover" | "pointer" | "keyboard") => {
    if (!trigger.current) return;
    cancelClose();
    openOrigin.current = origin;
    setStatus("idle");
    const rect = trigger.current.getBoundingClientRect();
    const tokens = getComputedStyle(trigger.current);
    const gap = parseFloat(tokens.getPropertyValue("--sp-1"));
    const inset = gap * 2;
    const width = Math.min(parseFloat(tokens.getPropertyValue("--sp-16")) + parseFloat(tokens.getPropertyValue("--sp-8")), window.innerWidth - inset * 2);
    const below = Math.max(0, window.innerHeight - rect.bottom - inset);
    const above = Math.max(0, rect.top - inset);
    const opensAbove = below < width && above > below;
    anchor.current = { centre: rect.left + rect.width / 2, inset };
    setPosition({
      // Centred on the call CTA's vertical axis, kept inside the viewport
      // (re-centred below once the content width is measured).
      left: Math.max(inset, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - inset)),
      top: opensAbove ? "auto" : rect.bottom + gap,
      bottom: opensAbove ? window.innerHeight - rect.top + gap : "auto",
      // Share's width as the floor; grows so "Call 080 6750 6836" stays on one line.
      width: "max-content",
      minWidth: width,
      maxWidth: window.innerWidth - inset * 2,
      maxHeight: opensAbove ? above : below,
    });
    setOpen(true);
  };

  const openOnHover = (pointerType: string) => {
    cancelClose();
    if (open || pointerType !== "mouse" || !desktop()) return;
    openOptions("hover");
  };

  const handleTrigger = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!desktop()) return; // mobile: let tel: dial
    event.preventDefault();
    const keyboard = event.detail === 0;
    cancelClose();
    if (open) {
      if (openOrigin.current === "hover") {
        openOrigin.current = keyboard ? "keyboard" : "pointer";
        if (keyboard) panel.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
      } else close();
      return;
    }
    openOptions(keyboard ? "keyboard" : "pointer");
  };

  const copyNumber = async () => {
    if (feedbackTimer.current !== null) clearTimeout(feedbackTimer.current);
    try {
      await navigator.clipboard.writeText(SUPPORT_NUMBER);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    feedbackTimer.current = setTimeout(() => setStatus("idle"), FEEDBACK_MS);
  };

  return (
    <div ref={root} className={styles.root} onPointerEnter={cancelClose} onPointerLeave={scheduleClose}
      onBlur={event => { if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) close(); }}>
      <a ref={trigger} className={className} href={`tel:${SUPPORT_NUMBER}`} onClick={handleTrigger}
        onPointerEnter={event => openOnHover(event.pointerType)}
        aria-label={`Call hospital at ${SUPPORT_DISPLAY} to book an appointment`}
        aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? panelId : undefined}>
        <CallIcon aria-hidden />
      </a>
      {open && <div ref={panel} id={panelId} popover="manual" role="dialog" aria-label="Call options"
        className={styles.popover} style={position} data-opens-above={position.top === "auto" || undefined} data-lenis-prevent
        onPointerEnter={cancelClose} onPointerLeave={scheduleClose}>
        {/* Copy mirrors the Share popover: the number is spelled out where it is
            dialled; "Copy number" confirms with a green tick and "Copied".
            Solid phone; outline copy, as in Share. */}
        <a className={styles.option} href={`tel:${SUPPORT_NUMBER}`} onClick={() => close()}
          aria-label={`Call hospital support, ${SUPPORT_DISPLAY}`}>
          <CallIcon size={18} className={styles.solid} aria-hidden /><span>Call <span className={styles.number}>{SUPPORT_DISPLAY}</span></span>
        </a>
        <button type="button" className={styles.option} data-status={status} onClick={() => void copyNumber()}
          aria-label="Copy phone number">
          {/* Copy: the Share popover's outline icon. Copied: the booking flow's
              "Member added" tick, in its success green. */}
          {status === "copied"
            ? <DrawnCheck size={18} className={styles.done} />
            : <Copy size={18} aria-hidden />}
          <span className={status === "copied" ? styles.copied : undefined}>{status === "copied" ? "Copied" : status === "error" ? "Couldn’t copy" : "Copy number"}</span>
        </button>
      </div>}
      <span className={styles.srOnly} role="status">
        {status === "copied" ? "Phone number copied" : status === "error" ? `Couldn’t copy. Please dial ${SUPPORT_DISPLAY}.` : ""}
      </span>
    </div>
  );
}
