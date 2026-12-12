"use client";

import { Check, ChevronUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useAppointmentSheetViewport } from "@/features/booking/components/useMobileBookingSheet";
import { useSlotHeaderPreview } from "@/features/booking/components/SlotPreviewSwitch";
import styles from "./ListingBackdropPreview.module.css";
import { LISTING_PREVIEWS, LISTING_PAGE_PREVIEWS, type ListingPreview, type ListingPagePreview } from "./listingPreview";

type ListingBackdropPreviewProps = {
  active: ListingPreview;
  pagePreview: ListingPagePreview;
};

/** Independent page and slot comparisons keep the listing and booking mounted. */
export default function ListingBackdropPreview({ active, pagePreview }: ListingBackdropPreviewProps) {
  const router = useRouter();
  const mobileSheet = useAppointmentSheetViewport();
  const { choice: slotPreview, desktop } = useSlotHeaderPreview("2", mobileSheet);
  const slotVersions = desktop ? ["1", "2", "3", "4"] : mobileSheet ? ["1", "2", "3", "5", "6"] : ["1", "2", "3"];
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const label = LISTING_PREVIEWS.find(variant => variant.value === active)!.label;
  const pageLabel = LISTING_PAGE_PREVIEWS.find(variant => variant.value === pagePreview)!.label;

  const changePreview = (key: "discoveryPreview" | "listingPreview" | "slotPreview", value: string | null) => {
    const url = new URL(window.location.href);
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
    router.replace(`${url.pathname}${url.search}${url.hash}`, { scroll: false });
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return <nav ref={root} className={styles.preview} aria-label="Doctor listing preview" data-listing-preview
    onBlur={event => {
      if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}
    onKeyDown={event => {
      if (event.key !== "Escape" || !open) return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    }}>
    <button ref={trigger} type="button" className={styles.trigger} aria-label={`Listing preview: ${pageLabel}, ${label}`}
      aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(value => !value)}>
      Preview · {pageLabel}<ChevronUp aria-hidden className={open ? styles.open : undefined} />
    </button>
    {open && <div id={id} className={styles.options} role="group" aria-label="Compare listing previews">
      <div className={styles.group} role="group" aria-labelledby={`${id}-page`}>
        <p id={`${id}-page`} className={styles.groupLabel}>Page layout</p>
        {LISTING_PAGE_PREVIEWS.map(variant => <button key={variant.value} type="button" aria-pressed={pagePreview === variant.value}
          onClick={() => changePreview("discoveryPreview", variant.value)}>
          {variant.label}{pagePreview === variant.value && <Check aria-hidden />}
        </button>)}
      </div>
      <div className={styles.group} role="group" aria-labelledby={`${id}-slots`}>
        <p id={`${id}-slots`} className={styles.groupLabel}>Slot interaction</p>
        {LISTING_PREVIEWS.map(variant => <button key={variant.value} type="button" aria-pressed={active === variant.value}
          onClick={() => changePreview("listingPreview", variant.value)}>
          {variant.label}{active === variant.value && <Check aria-hidden />}
        </button>)}
      </div>
      {active === "a" && <div className={`${styles.group} ${styles.desktopGroup}`} role="group" aria-labelledby={`${id}-slot-header`}>
        <p id={`${id}-slot-header`} className={styles.groupLabel}>Slot header</p>
        {slotVersions.map(version => <button key={version} type="button" aria-pressed={slotPreview === version}
          onClick={() => changePreview("slotPreview", version)}>
          {version === "4" ? "Portrait panel" : version === "5" ? "Compact mobile" : version === "6" ? "Appointment planner" : `Preview ${version}`}{slotPreview === version && <Check aria-hidden />}
        </button>)}
      </div>}
    </div>}
  </nav>;
}
