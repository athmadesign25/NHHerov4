"use client";
import Image from "next/image";
import { useState, useSyncExternalStore, type ComponentProps } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpDown, ChevronDown, SlidersHorizontal, History, Video, X } from "lucide-react";
import { appliedMobileFilterCategories, type MobileFilterCategory } from "@/features/search/mobileDoctorFilters";
import type Design16Refinements from "../d16/Design16Refinements";
import DoctorRefinementRow from "../d3/DoctorRefinementRow";
import DoctorCallToBook from "../../doctors/DoctorCallToBook";
import NearMeLocation from "../d16/NearMeLocation";
import chip from "../../doctors/DoctorControlChip.module.css";
import styles from "./Design21Filters.module.css";

const mobileQuery = "(max-width: 768px)";
function subscribeViewport(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function mobileSnapshot() { return window.matchMedia(mobileQuery).matches; }
function serverSnapshot() { return false; }

export default function Design21Refinements(props: ComponentProps<typeof Design16Refinements> & { onOpenFilterCategory: (category: MobileFilterCategory) => void }) {
  const mobile = useSyncExternalStore(subscribeViewport, mobileSnapshot, serverSnapshot);
  const params = useSearchParams();
  const nearbySelected = params.get("nearby") === props.location;
  const [feedback, setFeedback] = useState("");
  const unavailable = !props.hasDates || props.loading || props.error;
  const appliedCategories = appliedMobileFilterCategories({ filters: props.filters, date: props.date, video: props.mode === "video", sort: props.sort, history: props.historySelected });
  const appliedCount = appliedCategories.reduce((total, category) => total + category.count, 0) + Number(Boolean(props.filters.oneClinic));
  const represented = (category: MobileFilterCategory) => appliedCategories.some(item => item.key === category) || undefined;
  const careControls = [
    { key: "clinic", selected: Boolean(props.filters.oneClinic), control: <button key="clinic" type="button" className={chip.chip} aria-label="ONE Clinic" aria-pressed={Boolean(props.filters.oneClinic)}
      onClick={() => props.onFiltersChange({ ...props.filters, oneClinic: !props.filters.oneClinic })}>
      <Image className={styles.clinicLogo} src="/icons/doctor-card/one-logo.svg" alt="" width={37} height={13} sizes="37px" unoptimized />Clinic
      <span className={chip.selectionClear} data-selected={Boolean(props.filters.oneClinic)} aria-hidden><X size={14} /></span>
    </button> },
    { key: "nearby", selected: nearbySelected, control: <NearMeLocation key="nearby" reserveSelectionClear cityOnly label="Near me" location={props.location} selected={nearbySelected} disabled={props.loading || props.error} onLocated={props.onNearMe} onClear={() => props.onNearMe("")} onFeedback={setFeedback} /> },
    { key: "video", selected: props.mode === "video", control: <button key="video" type="button" className={chip.chip} aria-pressed={props.mode === "video"} onClick={() => props.onModeChange(props.mode === "video" ? "hospital" : "video")}>
      <Video size={16} aria-hidden />Video consultation
      <span className={chip.selectionClear} data-selected={props.mode === "video"} aria-hidden><X size={14} /></span>
    </button> },
  ];
  const appliedScrollKey = mobile ? JSON.stringify([props.filters, props.date, props.mode, props.sort, props.historySelected, nearbySelected]) : undefined;
  const earliestControl = <button type="button" className={chip.chip} data-mobile-represented={represented("preferences")} aria-label="Order by earliest appointment" aria-pressed={props.sort === "earliest"}
          disabled={unavailable && props.sort !== "earliest"} onClick={() => props.onSortChange(props.sort === "earliest" ? "relevance" : "earliest")}>
          <ArrowUpDown size={16} aria-hidden />Earliest slot
          <span className={chip.selectionClear} data-selected={props.sort === "earliest"} aria-hidden><X size={14} /></span>
        </button>;
  return <div className={styles.refinements} data-d21-smart-filters>
    <div className={styles.quickRow}>
      <button type="button" className={`${chip.chip} ${styles.mobileFilters}`} data-mobile-applied={appliedCount > 0 || undefined} onClick={props.onOpenFilters} aria-haspopup="dialog" aria-label={`Filters${appliedCount ? `, ${appliedCount} applied` : ""}`}>
        <SlidersHorizontal size={18} aria-hidden />{appliedCount > 0 && <span className={styles.appliedCount} aria-hidden>{appliedCount}</span>}
      </button>
      <DoctorRefinementRow resetScrollKey={appliedScrollKey}>
        {/* Video keeps its explicit, directly toggleable shortcut below. */}
        {appliedCategories.filter(category => category.key !== "consultation").map(category => <button key={category.key} type="button" className={`${chip.chip} ${styles.appliedCategory}`} data-selected="true"
          aria-haspopup="dialog" aria-label={`${category.label}, ${category.count} applied. Edit filters`}
          onClick={() => props.onOpenFilterCategory(category.key)}>
          <span>{category.label}</span><span className={styles.appliedCount} aria-hidden>{category.count}</span><ChevronDown size={14} aria-hidden />
        </button>)}
        {mobile && careControls.filter(item => item.selected).map(item => item.control)}
        <div className={styles.chipGroup} data-mobile-represented={represented("availability")} role="group" aria-label="Appointment date">
        {(["today", "tomorrow"] as const).map(day => <button key={day} type="button" className={chip.chip}
          aria-pressed={!props.date && props.filters.availability === day} disabled={unavailable && props.filters.availability !== day}
          onClick={() => props.onFiltersChange({ ...props.filters, availability: !props.date && props.filters.availability === day ? "any" : day })}>
          {day === "today" ? "Today" : "Tomorrow"}
          <span className={chip.selectionClear} data-selected={!props.date && props.filters.availability === day} aria-hidden><X size={14} /></span>
        </button>)}
        </div>
        <div className={styles.chipGroup} data-mobile-represented={mobile && careControls.every(item => item.selected) || undefined} role="group" aria-label="Access to care">
        {careControls.filter(item => !mobile || !item.selected).map(item => item.control)}
        </div>
        <div className={styles.chipGroup} data-mobile-preferences={represented("preferences")} data-mobile-language={represented("languages")} role="group" aria-label="Personal preferences">
        <button type="button" className={chip.chip} data-mobile-represented={represented("preferences")} aria-pressed={props.historySelected} aria-haspopup={props.historyRequiresLogin ? "dialog" : undefined}
          title={props.historyRequiresLogin ? "Sign in to see your previous doctors" : undefined} onClick={props.onHistoryChange}>
          <History size={16} aria-hidden />{props.historyLabel}
          <span className={chip.selectionClear} data-selected={props.historySelected} aria-hidden><X size={14} /></span>
        </button>
        <div className={styles.languageShortcut} data-mobile-represented={represented("languages")}>{props.children}</div>
        </div>
        {earliestControl}
      </DoctorRefinementRow>
      <DoctorCallToBook placement="filters" />
    </div>
    <div className={feedback ? styles.locationNotice : styles.srOnly} role="status" aria-live="polite">
      {feedback && <><span>{feedback}</span><button type="button" aria-label="Dismiss location message" onClick={() => setFeedback("")}><X size={16} aria-hidden /></button></>}
    </div>
  </div>;
}
