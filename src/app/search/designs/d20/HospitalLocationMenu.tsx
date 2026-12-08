"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { X } from "lucide-react";
import closeStyles from "@/components/ui/SheetCloseButton.module.css";
import DoctorDetailsSheet, { useDoctorDetailsSheet } from "./DoctorDetailsSheet";
import cardStyles from "./DefaultDoctorCard.module.css";
import styles from "./HospitalLocationMenu.module.css";

interface Props {
  id: string;
  label: string;
  field?: "hospital" | "speciality";
  anchorRef: RefObject<HTMLDivElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  children: ReactNode;
}

/** A top-layer hospital menu: the title stays visible while long lists scroll. */
export default function HospitalLocationMenu({ id, label, field = "hospital", anchorRef, triggerRef, onClose, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLUListElement>(null);
  const mobile = useDoctorDetailsSheet();

  const revealOption = (option: HTMLElement) => {
    const list = mobile ? optionsRef.current?.parentElement : optionsRef.current;
    if (!list) return;
    const optionRect = option.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    if (optionRect.top < listRect.top) list.scrollTop += optionRect.top - listRect.top;
    else if (optionRect.bottom > listRect.bottom) list.scrollTop += optionRect.bottom - listRect.bottom;
  };

  useEffect(() => {
    if (mobile) return;
    const panel = panelRef.current;
    const list = optionsRef.current;
    const anchor = anchorRef.current;
    if (!panel || !list || !anchor) return;

    panel.showPopover();
    const computed = getComputedStyle(panel);
    const gap = parseFloat(computed.getPropertyValue("--space-8"));
    const maxHeight = parseFloat(computed.maxHeight);
    const preferredWidth = panel.getBoundingClientRect().width;
    const bookingFields = anchor.closest("[data-appointment-selector]");
    const viewport = window.visualViewport;
    const leftEdge = (viewport?.offsetLeft ?? 0) + gap;
    const rightEdge = leftEdge + (viewport?.width ?? window.innerWidth) - 2 * gap;
    const viewportTop = viewport?.offsetTop ?? 0;
    const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
    let lastRect: DOMRect | undefined;
    let frame = 0;

    const alignMenu = () => {
      const rect = (field === "speciality" ? triggerRef.current ?? anchor : anchor).getBoundingClientRect();
      if (!lastRect || rect.left !== lastRect.left || rect.top !== lastRect.top || rect.bottom !== lastRect.bottom || rect.width !== lastRect.width) {
        lastRect = rect;
        const bounds = bookingFields?.getBoundingClientRect();
        const left = Math.max(leftEdge, bounds?.left ?? leftEdge);
        const right = Math.min(rightEdge, bounds?.right ?? rightEdge);
        const width = Math.min(preferredWidth, Math.max(0, right - left));
        panel.style.width = `${width}px`;
        panel.style.left = `${Math.max(left, Math.min(rect.left, right - width))}px`;

        const toolbar = document.querySelector("[data-d3-search-bar]")?.getBoundingClientRect();
        const topEdge = Math.max(viewportTop + gap, toolbar && toolbar.bottom > viewportTop && toolbar.top < rect.top ? toolbar.bottom + gap : 0);
        const above = Math.max(0, rect.top - gap - topEdge);
        const below = Math.max(0, viewportBottom - rect.bottom - gap * 2);
        const titleHeight = panel.firstElementChild?.getBoundingClientRect().height ?? 0;
        const naturalHeight = titleHeight + list.scrollHeight + parseFloat(computed.borderTopWidth) + parseFloat(computed.borderBottomWidth);
        const desiredHeight = field === "hospital"
          ? naturalHeight
          : Math.min(Number.isFinite(maxHeight) ? maxHeight : naturalHeight, naturalHeight);
        const opensAbove = below < desiredHeight && above > below;
        panel.toggleAttribute("data-opens-above", opensAbove);
        const height = field === "hospital" ? desiredHeight : Math.min(desiredHeight, opensAbove ? above : below);
        panel.style.maxHeight = field === "hospital" ? "none" : `${height}px`;
        panel.style.top = `${opensAbove ? rect.top - gap - height : rect.bottom + gap}px`;
      }
      // A booking panel can translate or scale even when its layout size is stable.
      if (bookingFields) frame = requestAnimationFrame(alignMenu);
    };
    alignMenu();

    const selected = list.querySelector<HTMLButtonElement>('button[aria-pressed="true"]') ?? list.querySelector<HTMLButtonElement>("button");
    selected?.focus({ preventScroll: true });
    if (selected) revealOption(selected);

    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !anchor.contains(event.target) && !panel.contains(event.target)) onClose();
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
      triggerRef.current?.focus({ preventScroll: true });
    };
    const dismissOnScroll = (event: Event) => {
      if (event.target instanceof Node && event.target.contains(anchor)) onClose();
    };
    document.addEventListener("pointerdown", outside);
    panel.addEventListener("keydown", escape);
    window.addEventListener("scroll", dismissOnScroll, true);
    window.addEventListener("resize", onClose);
    return () => {
      cancelAnimationFrame(frame);
      panel.hidePopover();
      document.removeEventListener("pointerdown", outside);
      panel.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", dismissOnScroll, true);
      window.removeEventListener("resize", onClose);
    };
  }, [anchorRef, triggerRef, onClose, mobile, field]);

  const navigateOptions = (event: KeyboardEvent<HTMLUListElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    const current = options.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1
      : Math.max(0, Math.min(options.length - 1, current + (event.key === "ArrowDown" ? 1 : -1)));
    event.preventDefault();
    options[next]?.focus({ preventScroll: true });
  };

  if (mobile) return <DoctorDetailsSheet id={id} title={`Choose ${field}`} label={label} triggerRef={triggerRef} onClose={onClose}>
    <ul ref={optionsRef} className={styles.sheetOptions} onKeyDown={navigateOptions}
      onFocus={event => revealOption(event.target)}>{children}</ul>
  </DoctorDetailsSheet>;

  return <div ref={panelRef} popover="manual" id={id} role="region" aria-label={label}
    className={`${cardStyles.locationsPopover} ${styles.menu}`} data-picker-field={field} data-lenis-prevent>
    <header className={cardStyles.popoverHeader} data-booking-header="popover">
      <h3>Choose {field}</h3>
      <button type="button" className={closeStyles.control} aria-label={`Close ${field} picker`} onClick={() => {
        onClose();
        triggerRef.current?.focus({ preventScroll: true });
      }}><X aria-hidden /></button>
    </header>
    <ul ref={optionsRef} className={styles.options} onKeyDown={navigateOptions}
      onFocus={event => revealOption(event.target)}>{children}</ul>
  </div>;
}
