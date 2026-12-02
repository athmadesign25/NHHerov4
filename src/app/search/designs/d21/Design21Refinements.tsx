"use client";
import { useState, useSyncExternalStore, type ComponentProps } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpDown, ChevronDown, Filter, History, Video, X } from "lucide-react";
import { appliedMobileFilterCategories, type MobileFilterCategory } from "@/features/search/mobileDoctorFilters";
import type Design16Refinements from "../d16/Design16Refinements";
import DoctorRefinementRow from "../d3/DoctorRefinementRow";
import DoctorCallToBook from "../../doctors/DoctorCallToBook";
import ChooseDate from "../d16/ChooseDate";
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

export default function Design21Refinements(props: ComponentProps<typeof Design16Refinements> & { reviewDiscovery?: boolean; onOpenFilterCategory: (category: MobileFilterCategory) => void }) {
  const mobile = useSyncExternalStore(subscribeViewport, mobileSnapshot, serverSnapshot);
  const params = useSearchParams();
  const nearbySelected = params.get("nearby") === props.location;
  const [feedback, setFeedback] = useState("");
  const unavailable = !props.hasDates || props.loading || props.error;
  const appliedCategories = appliedMobileFilterCategories({ filters: props.filters, date: props.date, video: props.mode === "video", sort: props.sort, history: props.historySelected });
  const appliedCount = appliedCategories.reduce((total, category) => total + category.count, 0);
  const represented = (category: MobileFilterCategory) => appliedCategories.some(item => item.key === category) || undefined;
  const careControls = [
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
  return <div className={`${styles.refinements} ${props.reviewDiscovery ? styles.review : ""}`} data-d21-smart-filters>
    <div className={styles.quickRow}>
      <button type="button" className={`${chip.chip} ${styles.mobileFilters}`} data-mobile-applied={appliedCount > 0 || undefined} onClick={props.onOpenFilters} aria-haspopup="dialog" aria-label={`Filters${appliedCount ? `, ${appliedCount} applied` : ""}`}>
        <Filter size={16} aria-hidden /><span>Filters</span>{appliedCount > 0 && <span className={styles.appliedCount} aria-hidden>{appliedCount}</span>}
      </button>
      <DoctorRefinementRow wrap={props.reviewDiscovery} resetScrollKey={appliedScrollKey}>
        {/* Video keeps its explicit, directly toggleable shortcut below. */}
        {appliedCategories.filter(category => category.key !== "consultation").map(category => <button key={category.key} type="button" className={`${chip.chip} ${styles.appliedCategory}`} data-selected="true"
          aria-haspopup="dialog" aria-label={`${category.label}, ${category.count} applied. Edit filters`}
          onClick={() => props.onOpenFilterCategory(category.key)}>
          <span>{category.label}</span><span className={styles.appliedCount} aria-hidden>{category.count}</span><ChevronDown size={14} aria-hidden />
        </button>)}
        {mobile && careControls.filter(item => item.selected).map(item => item.control)}
        <div className={styles.chipGroup} data-mobile-represented={represented("availability")} role="group" aria-label="Appointment date">
        {props.reviewDiscovery && <span className={styles.groupLabel}>Date</span>}
        {(["today", "tomorrow"] as const).map(day => <button key={day} type="button" className={chip.chip}
          aria-pressed={!props.date && props.filters.availability === day} disabled={unavailable && props.filters.availability !== day}
          onClick={() => props.onFiltersChange({ ...props.filters, availability: !props.date && props.filters.availability === day ? "any" : day })}>
          {day === "today" ? "Today" : "Tomorrow"}
          <span className={chip.selectionClear} data-selected={!props.date && props.filters.availability === day} aria-hidden><X size={14} /></span>
        </button>)}
        <ChooseDate tone="red" showSelectionClear value={props.date} min={props.minDate} max={props.maxDate} disabled={unavailable && !props.date} onChange={props.onDateChange} />
        </div>
        <div className={styles.chipGroup} data-mobile-represented={mobile && careControls.every(item => item.selected) || undefined} role="group" aria-label="Access to care">
        {props.reviewDiscovery && <span className={styles.groupLabel}>Care options</span>}
        {careControls.filter(item => !mobile || !item.selected).map(item => item.control)}
        </div>
        <div className={styles.chipGroup} data-mobile-preferences={represented("preferences")} data-mobile-language={represented("languages")} role="group" aria-label="Personal preferences">
        {props.reviewDiscovery && <span className={styles.groupLabel}>Preferences</span>}
        <button type="button" className={chip.chip} data-mobile-represented={represented("preferences")} aria-pressed={props.historySelected} aria-haspopup={props.historyRequiresLogin ? "dialog" : undefined}
          title={props.historyRequiresLogin ? "Sign in to see your previous doctors" : undefined} onClick={props.onHistoryChange}>
          <History size={16} aria-hidden />{props.historyLabel}
          <span className={chip.selectionClear} data-selected={props.historySelected} aria-hidden><X size={14} /></span>
        </button>
        {props.reviewDiscovery && earliestControl}
        <div className={styles.languageShortcut} data-mobile-represented={represented("languages")}>{props.children}</div>
        </div>
        {!props.reviewDiscovery && earliestControl}
      </DoctorRefinementRow>
      <DoctorCallToBook placement="filters" />
    </div>
    <div className={feedback ? styles.locationNotice : styles.srOnly} role="status" aria-live="polite">
      {feedback && <><span>{feedback}</span><button type="button" aria-label="Dismiss location message" onClick={() => setFeedback("")}><X size={16} aria-hidden /></button></>}
    </div>
  </div>;
}
