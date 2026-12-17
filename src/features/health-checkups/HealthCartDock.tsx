"use client";

import HealthCartGlow from "./HealthCartGlow";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";

import { useEffect, useId, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronUp, ShoppingCart } from "lucide-react";
import { BookingBackdrop, useBookingFocus } from "@/features/booking/shared/BookingFocus";
import { duration, ease } from "@/lib/motion";
import { cartTotal, money, type HealthItem } from "./catalog";
import HealthCartItems from "./HealthCartItems";
import styles from "./HealthCartDock.module.css";

interface HealthCartDockProps {
  items: HealthItem[];
  centre: string;
  expanded: boolean;
  legacy?: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onRemove: (id: string) => void;
  onContinue: () => void;
  onBrowse: () => void;
  onEmptyClose: () => void;
}

/** The cart grows from the same bottom anchor as the doctor-profile booking bar. */
export default function HealthCartDock({ items, centre, expanded, legacy, onExpandedChange, onRemove, onContinue, onBrowse, onEmptyClose }: HealthCartDockProps) {
  const reduced = useReducedMotion();
  const dock = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const panelId = useId();
  const headingId = useId();
  const centreId = useId();
  const layout = { duration: reduced ? 0 : duration.emphasis, ease: ease.out };
  useBookingFocus(expanded, dock);

  useEffect(() => {
    if (!expanded) return;
    const frame = requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [expanded]);

  function collapse() {
    onExpandedChange(false);
    requestAnimationFrame(() => {
      if (trigger.current) trigger.current.focus({ preventScroll: true });
      else onEmptyClose();
    });
  }

  return <>
    <BookingBackdrop open={expanded} onDismiss={collapse} />
    <AnimatePresence>
    {(items.length > 0 || expanded) && <motion.aside key="cart-dock" ref={dock} layoutRoot className={styles.dock}
      initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : duration.base, ease: ease.out }}
      data-health-selection-dock data-booking-focus data-expanded={expanded}
      role={expanded ? "dialog" : undefined} aria-modal={expanded || undefined}
      aria-labelledby={expanded ? headingId : undefined} aria-label={expanded ? undefined : "Your cart"}
      aria-describedby={expanded ? centreId : undefined} tabIndex={-1}
      onKeyDown={event => { if (expanded && event.key === "Escape") { event.preventDefault(); event.stopPropagation(); collapse(); } }}>
      <motion.div className={styles.animatedSurface} layout={!reduced} layoutAnchor={{ x: 0, y: 1 }}
        style={{ originY: 1 }} transition={{ layout }}>
        <div className={styles.surface}>
          <AnimatePresence initial={false} mode="popLayout">
            {expanded && <motion.div key="cart" id={panelId} className={styles.panel} layout={reduced ? false : "position"}
              initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : duration.base, ease: ease.out, layout }}>
              <header className={styles.header}>
                <div><h2 id={headingId} ref={heading} tabIndex={-1}>Your cart</h2><p id={centreId}>{centre}</p></div>
                <button type="button" className={styles.collapse} onClick={collapse} aria-label="Collapse cart"><ChevronDown size={20} aria-hidden /></button>
              </header>
              <div className={styles.items} data-lenis-prevent>
                <HealthCartItems items={items} onRemove={onRemove} />
                <button type="button" className={styles.browse} onClick={onBrowse}><BookingActionLabel>{items.length ? "Add more packages & tests" : "Explore packages & tests"}</BookingActionLabel></button>
              </div>
            </motion.div>}
          </AnimatePresence>
          <motion.div className={styles.summary} layout={reduced ? false : "position"} transition={{ layout }}>
            <button ref={trigger} type="button" className={styles.selection} aria-expanded={expanded}
              aria-controls={expanded ? panelId : undefined} aria-haspopup="dialog"
              onClick={() => expanded ? collapse() : onExpandedChange(true)}>
              <HealthCartGlow />
              <span className={styles.bag} data-health-cart-target>
                <span className={styles.cartGlyph}>
                  <ShoppingCart size={24} aria-hidden />
                </span>
              </span>
              <span className={styles.selectionText}>
                <strong>{items.length} {items.length === 1 ? "item" : "items"}</strong>
                <span className={styles.cartAction}>{expanded ? "Hide cart" : "View cart"}<span className={styles.chevron}>{expanded ? <ChevronDown size={16} aria-hidden /> : <ChevronUp size={16} aria-hidden />}</span></span>
              </span>
            </button>
            <div className={styles.total} aria-live="polite" aria-atomic="true"><span>Total payable</span><strong>{money(cartTotal(items))}</strong></div>
            <button type="button" className={styles.primary} disabled={!items.length}
              onClick={legacy && !expanded ? () => onExpandedChange(true) : onContinue}>
              {legacy && !expanded ? "Review selection" : "Continue"}
            </button>
          </motion.div>
        </div>
      </motion.div>
    </motion.aside>}
    </AnimatePresence>
  </>;
}
