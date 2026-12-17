"use client";

import { useSearchParams } from "next/navigation";
import { Check, ChevronUp } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import preview from "@/features/design-preview/DesignPreview.module.css";
import styles from "./SlotPreviewSwitch.module.css";

export const slotLayouts = { "1": "Original", "2": "Side by side", "3": "Rounded trapezium", "3b": "Low arch", "3c": "Swept shoulder", "3r": "Raised badge", "4": "Portrait panel", "5": "Compact mobile", "6": "Appointment planner" } as const;
type SlotLayout = keyof typeof slotLayouts;

const desktopQuery = "(min-width: 1024px) and (min-height: 481px), (min-width: 1024px) and (pointer: fine)";
const isDesktop = () => window.matchMedia(desktopQuery).matches;
function subscribeDesktop(change: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

const desktopSlotDefault: SlotLayout = "4";

export function useSlotHeaderPreview(inlineDefault: SlotLayout = "2", mobileSheet = false) {
  const initial = useSearchParams().get("slotPreview");
  const desktop = useSyncExternalStore(subscribeDesktop, isDesktop, () => false);
  const [override, choose] = useState<SlotLayout>();
  const fallback = desktop ? desktopSlotDefault : mobileSheet ? "5" : inlineDefault;
  const requested = override ?? (initial && Object.hasOwn(slotLayouts, initial) ? initial as SlotLayout : fallback);
  const choice = (requested === "5" || requested === "6") && (!mobileSheet || desktop) ? fallback : requested;
  const shape = choice === "3" || choice === "3b" || choice === "3c" ? choice : undefined;
  const layout = choice === "1" || choice === "2" || choice === "5" || choice === "6" ? choice : "3";
  return { layout, choice: desktop ? choice : layout, choose, shape: desktop ? shape : undefined, desktop };
}

export default function SlotPreviewSwitch({ value, onChange, desktop, mobileSheet = false }: {
  value: SlotLayout;
  desktop: boolean;
  mobileSheet?: boolean;
  onChange: (value: SlotLayout) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const optionsId = useId();

  useLayoutEffect(() => {
    const fab = root.current;
    if (!fab) return;
    // The top layer escapes clipping and morph transforms while retaining the booking focus scope.
    fab.showPopover();
    const host = fab.closest("[data-appointment-booking-panel], [data-d20-booking-card]");
    const footer = host?.querySelector("[data-appointment-summary]");
    const position = () => {
      // The sheet translates during entry. Its pinned footer's layout height
      // is stable even while its viewport coordinates are still changing.
      if (mobileSheet && footer instanceof HTMLElement) {
        fab.style.setProperty("--preview-dock-offset", `${footer.offsetHeight}px`);
        return;
      }
      const area = footer?.getBoundingClientRect();
      const button = fab.getBoundingClientRect();
      const edge = parseFloat(getComputedStyle(fab).getPropertyValue("--preview-edge"));
      const overlaps = area && area.height > 0 && area.left < button.right && area.right > button.left
        && area.bottom > innerHeight - edge - button.height && area.top < innerHeight;
      fab.style.setProperty("--preview-dock-offset", `${overlaps ? innerHeight - area.top : 0}px`);
    };
    position();
    const resize = new ResizeObserver(position);
    if (host) resize.observe(host);
    if (footer) resize.observe(footer);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    host?.closest("[data-booking-focus]")?.addEventListener("transitionend", position);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      host?.closest("[data-booking-focus]")?.removeEventListener("transitionend", position);
      fab.hidePopover();
    };
  }, [mobileSheet]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return <div ref={root} popover="manual" data-slot-preview-switch className={styles.switcher}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
    onKeyDown={event => {
      if (!open || event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    }}>
    <button ref={trigger} type="button" className={preview.trigger} aria-expanded={open}
      aria-controls={open ? optionsId : undefined} onClick={() => setOpen(previous => !previous)}>
      Slot preview {desktop && value === "3" ? "3A" : value.toUpperCase()}<ChevronUp aria-hidden className={open ? preview.expanded : undefined} />
    </button>
    {open && <div id={optionsId} className={preview.options} role="group" aria-label="Compare slot selection previews">
      {(desktop ? ["1", "2", "3r", "3", "3b", "3c", "4"] as const : mobileSheet ? ["1", "2", "3", "5", "6"] as const : ["1", "2", "3"] as const).map(layout => <button key={layout} type="button"
        aria-pressed={value === layout} onClick={() => {
          onChange(layout);
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }}>{mobileSheet && layout === "2" ? "Classic mobile" : !desktop && layout === "3" ? "Centred doctor" : slotLayouts[layout]}{value === layout && <Check aria-hidden />}</button>)}
    </div>}
  </div>;
}
