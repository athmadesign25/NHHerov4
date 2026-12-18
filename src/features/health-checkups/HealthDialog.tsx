"use client";

import { useLayoutEffect, useId, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, X } from "lucide-react";
import type Lenis from "lenis";
import { dismissBookingSheet } from "@/features/booking/shared/dismissBookingSheet";
import { BookingFocusGlow } from "@/features/booking/shared/BookingFocusGlow";
import { duration, ease } from "@/lib/motion";
import { dismissCart, openCentredCart, revealCartRows } from "./cartModalMotion";
import styles from "./HealthDialog.module.css";
import centred from "./design8/CentredCart.module.css";

interface Props {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  wide?: boolean;
  slotPicker?: boolean;
  centredCart?: boolean;
  previewSwitch?: ReactNode;
  sidePanel?: boolean;
  titleDetail?: ReactNode;
  cartHeader?: { confirmation?: boolean; action?: ReactNode; backLabel?: string; cover?: ReactNode };
  memberPicker?: { headingId: string; content: ReactNode; close: () => void };
  layoutKey?: string;
}

export default function HealthDialog({ title, children, footer, onClose, wide, slotPicker, sidePanel, centredCart, previewSwitch, cartHeader, titleDetail, memberPicker, layoutKey = title }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const startedOnBackdrop = useRef(false);
  const previousTitle = useRef(title);
  const titleId = useId();
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const source = previous?.closest("button, a[href]")?.getBoundingClientRect();
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    const wasStopped = lenis?.isStopped;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    if (dialog.hasAttribute("data-cart-sheet")) heading.current?.focus({ preventScroll: true });
    const desktopCart = centredCart && matchMedia("(min-width: 768px)").matches;
    // html:has(dialog:modal) already locks the page. A second scroll container
    // on body would move the sticky cart trigger back to its unscrolled position.
    if (!desktopCart) document.body.style.overflow = "hidden";
    if (!wasStopped) lenis?.stop();

    const animate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rowEntrances = centredCart && animate ? revealCartRows(dialog) : [];
    let entrance: Animation | undefined;
    if (desktopCart && animate) {
      const trigger = previous?.closest<HTMLElement>("button, a[href]") ?? document.querySelector<HTMLElement>("[data-catalogue-cart] button");
      entrance = openCentredCart(dialog, trigger);
    } else if (animate) {
      const sheet = matchMedia("(max-width: 767px)").matches;
      const bounds = dialog.getBoundingClientRect();
      const fromTrigger = !sheet && source && source.bottom > 0 && source.top < innerHeight && source.width > 0;
      const x = fromTrigger ? source.left + source.width / 2 - bounds.left - bounds.width / 2 : 0;
      const y = fromTrigger ? source.top + source.height / 2 - bounds.top - bounds.height / 2 : 0;
      const frames = sidePanel && !sheet ? [
        { translate: "100% 0" }, { translate: "0 0" },
      ] : [
        { opacity: sheet ? 1 : 0, translate: sheet ? "0 100%" : `${x}px ${y}px`, scale: sheet ? "1" : fromTrigger ? ".32" : ".96" },
        { opacity: 1, translate: "0 0", scale: "1" },
      ];
      entrance = dialog.animate(frames, { duration: duration.slow * 1000, easing: `cubic-bezier(${ease.out.join(",")})` });
    }
    return () => {
      entrance?.cancel();
      rowEntrances.forEach(animation => animation.cancel());
      dialog.close();
      if (!desktopCart) document.body.style.overflow = overflow;
      if (!wasStopped) lenis?.start();
      if (previous?.isConnected && !previous.closest("[inert]")) previous.focus({ preventScroll: true });
    };
  }, [sidePanel, centredCart]);

  useLayoutEffect(() => {
    if (previousTitle.current !== title) {
      ref.current?.scrollTo({ top: 0, behavior: "instant" });
      heading.current?.focus({ preventScroll: true });
      previousTitle.current = title;
    }
  }, [title]);

  const showCartBack = cartHeader && !cartHeader.confirmation;
  const close = memberPicker?.close ?? (() => {
    // The confirmation shares the cart shell. Only dismiss the shell from the cart itself.
    if (cartHeader?.confirmation) onClose();
    else if (centredCart) dismissCart(ref.current, onClose);
    else dismissBookingSheet(ref.current, onClose);
  });

  const titleElement = <h2 id={titleId} ref={heading} tabIndex={-1}>{title}</h2>;

  return <motion.dialog ref={ref} layout={!reduced && (!centredCart || !!cartHeader)} layoutDependency={memberPicker ? "cart-member" : layoutKey}
    transition={{ layout: { duration: duration.emphasis, ease: ease.out } }}
    data-cart-member={memberPicker ? true : undefined} data-centred-cart={centredCart || undefined} data-slot-picker={slotPicker || undefined} data-side-panel={sidePanel || undefined} data-cart-sheet={cartHeader ? true : undefined} className={`${styles.dialog} ${wide ? styles.wide : ""}`}
    aria-labelledby={memberPicker?.headingId ?? titleId} data-lenis-prevent
    onCancel={event => {
      if (event.target !== event.currentTarget) return;
      event.preventDefault();
      close();
    }}
    onKeyDown={event => {
      if (event.key === "Escape" && !event.defaultPrevented && event.target instanceof Element && event.target.closest("dialog") === event.currentTarget) {
        event.preventDefault();
        close();
      }
    }}
    onPointerDown={event => { startedOnBackdrop.current = event.target === event.currentTarget; }}
    onClick={event => { if (startedOnBackdrop.current && event.target === event.currentTarget) close(); }}>
    <motion.div hidden={!!memberPicker} className={footer ? styles.withFooter : undefined} layout={reduced || centredCart ? false : "position"} layoutDependency={layoutKey}>
      <header className={styles.header} data-cart-cover={cartHeader?.cover ? true : undefined} data-booking-header={cartHeader ? undefined : "modal"}>
        {showCartBack && <button type="button" className={centredCart ? centred.control : styles.cartBack} data-booking-corner={centredCart || undefined} aria-label={cartHeader.backLabel ?? "Back to catalogue"} onClick={close}>
          <ChevronLeft aria-hidden />{centredCart && <X aria-hidden />}
        </button>}
        {titleDetail ? <div className={styles.titleRow}>{titleElement}{titleDetail}</div> : titleElement}
        {centredCart && cartHeader?.cover ? <div className={centred.portrait}>{cartHeader.cover}</div> : cartHeader?.cover}
        {showCartBack ? cartHeader.action : <button type="button" className={styles.close} data-booking-corner={centredCart || undefined} aria-label="Close dialog" onClick={close}>
          <X aria-hidden />
        </button>}
      </header>
      <div key={title} className={styles.content}>{children}</div>
      {footer && <motion.footer className={styles.footer} layout={centredCart && !reduced ? "position" : false}
        layoutDependency={layoutKey} transition={{ layout: { duration: duration.emphasis, ease: ease.out } }}>{footer}</motion.footer>}
    </motion.div>
    {memberPicker?.content}
    {centredCart && <div className={centred.perimeter} aria-hidden="true"><BookingFocusGlow /></div>}
    {!memberPicker && previewSwitch}
  </motion.dialog>;
}
