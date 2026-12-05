"use client";
import Image from "next/image";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import DoctorShortcutButton, { DoctorShortcutClear } from "../../doctors/DoctorShortcutButton";
import { useId, useState, useSyncExternalStore, type ComponentProps } from "react";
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

export default function Design21Refinements(props: ComponentProps<typeof Design16Refinements> & { reviewDiscovery?: boolean; onOpenFilterCategory: (category: MobileFilterCategory) => void }) {
  const motionId = useId();
  const reduced = useReducedMotion();
  const layoutTransition = { duration: reduced ? 0 : duration.emphasis, ease: ease.standard };
  const mobile = useSyncExternalStore(subscribeViewport, mobileSnapshot, serverSnapshot);
  const params = useSearchParams();
  const nearbySelected = params.get("nearby") === props.location;
  const [feedback, setFeedback] = useState("");
  const unavailable = !props.hasDates || props.loading || props.error;
  const appliedCategories = appliedMobileFilterCategories({ filters: props.filters, date: props.date, video: props.mode === "video", sort: props.sort, history: props.historySelected });
  const appliedCount = appliedCategories.reduce((total, category) => total + category.count, 0) + Number(Boolean(props.filters.oneClinic));
  const represented = (category: MobileFilterCategory) => appliedCategories.some(item => item.key === category) || undefined;
  const careControls = [
    { key: "nearby", selected: nearbySelected, control: <NearMeLocation key="nearby" reserveSelectionClear cityOnly label="Near me" location={props.location} selected={nearbySelected} disabled={props.loading || props.error} onLocated={props.onNearMe} onClear={() => props.onNearMe("")} onFeedback={setFeedback} /> },
    { key: "clinic", selected: Boolean(props.filters.oneClinic), control: <DoctorShortcutButton key="clinic" type="button" className={chip.chip} aria-label="ONE Clinic" aria-pressed={Boolean(props.filters.oneClinic)}
      onClick={() => props.onFiltersChange({ ...props.filters, oneClinic: !props.filters.oneClinic })}>
      <Image className={styles.clinicLogo} src="/icons/doctor-card/one-logo.svg" alt="" width={37} height={13} sizes="29px" unoptimized /><span>Clinic</span>
      <DoctorShortcutClear selected={Boolean(props.filters.oneClinic)} />
    </DoctorShortcutButton> },
    { key: "video", selected: props.mode === "video", control: <DoctorShortcutButton key="video" type="button" className={chip.chip} aria-pressed={props.mode === "video"} onClick={() => props.onModeChange(props.mode === "video" ? "hospital" : "video")}>
      <Video size={16} aria-hidden />Video consultation
      <DoctorShortcutClear selected={props.mode === "video"} />
    </DoctorShortcutButton> },
  ];
  const activeCategories = appliedCategories.filter(category => category.key !== "consultation");
  const activeCareControls = careControls.filter(item => item.selected);
  const appliedScrollKey = mobile ? JSON.stringify([props.filters, props.date, props.mode, props.sort, props.historySelected, nearbySelected]) : undefined;
  const dateControls = (["today", "tomorrow"] as const).map(day => <DoctorShortcutButton key={day} type="button" className={chip.chip}
          aria-pressed={!props.date && props.filters.availability === day} disabled={unavailable && props.filters.availability !== day}
          onClick={() => props.onFiltersChange({ ...props.filters, availability: !props.date && props.filters.availability === day ? "any" : day })}>
          {day === "today" ? "Today" : "Tomorrow"}
          <DoctorShortcutClear selected={!props.date && props.filters.availability === day} />
        </DoctorShortcutButton>);
  const historyControl = <DoctorShortcutButton type="button" className={chip.chip} aria-pressed={props.historySelected} aria-haspopup={props.historyRequiresLogin ? "dialog" : undefined}
          title={props.historyRequiresLogin ? "Sign in to see doctors you’ve consulted before" : undefined} onClick={props.onHistoryChange}>
          <History size={16} aria-hidden />{props.historyLabel}
          <DoctorShortcutClear selected={props.historySelected} />
        </DoctorShortcutButton>;
  const earliestControl = <DoctorShortcutButton type="button" className={chip.chip} aria-label="Order by earliest appointment" aria-pressed={props.sort === "earliest"}
          disabled={unavailable && props.sort !== "earliest"} onClick={() => props.onSortChange(props.sort === "earliest" ? "relevance" : "earliest")}>
          <ArrowUpDown size={16} aria-hidden />Earliest slot
          <DoctorShortcutClear selected={props.sort === "earliest"} />
        </DoctorShortcutButton>;
  const mobileControls = [
    ...activeCategories.map(category => ({ key: `category-${category.key}`, control:
      <DoctorShortcutButton className={`${chip.chip} ${styles.appliedCategory}`} data-selected="true"
        aria-haspopup="dialog" aria-label={`${category.label}, ${category.count} applied. Edit filters`}
        onClick={() => props.onOpenFilterCategory(category.key)}>
        <span>{category.label}</span><span className={styles.appliedCount} aria-hidden>{category.count}</span><ChevronDown size={14} aria-hidden />
      </DoctorShortcutButton> })),
    ...activeCareControls,
    ...(!represented("availability") ? dateControls.map((control, index) => ({ key: index === 0 ? "today" : "tomorrow", control })) : []),
    ...careControls.filter(item => !item.selected),
    ...(!represented("preferences") ? [{ key: "history", control: historyControl }] : []),
    ...(!represented("languages") && props.children ? [{ key: "language", control: props.children }] : []),
    ...(!represented("preferences") ? [{ key: "earliest", control: earliestControl }] : []),
  ];
  return <div className={`${styles.refinements} ${props.reviewDiscovery ? styles.review : ""}`} data-d21-smart-filters>
    <LayoutGroup id={motionId}><div className={styles.quickRow}>
      <DoctorShortcutButton type="button" className={`${chip.chip} ${styles.mobileFilters}`} data-mobile-applied={appliedCount > 0 || undefined} onClick={props.onOpenFilters} aria-haspopup="dialog" aria-label={`Filters${appliedCount ? `, ${appliedCount} applied` : ""}`}>
        <SlidersHorizontal size={18} aria-hidden />{appliedCount > 0 && <span className={styles.appliedCount} aria-hidden>{appliedCount}</span>}
      </DoctorShortcutButton>
      <DoctorRefinementRow wrap={props.reviewDiscovery && !mobile} resetScrollKey={appliedScrollKey}>
        {mobile ? <AnimatePresence initial={false} mode="popLayout">{mobileControls.map(item =>
          <motion.div key={item.key} className={styles.motionItem} layout={reduced ? false : "position"}
            initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ layout: layoutTransition, opacity: { duration: reduced ? 0 : duration.fast } }}>
            {item.control}
          </motion.div>
        )}</AnimatePresence> : <>

        <motion.div layout={reduced ? false : "position"} transition={{ layout: layoutTransition }} className={styles.chipGroup} data-mobile-represented={represented("availability")} role="group" aria-label="Appointment date">
        {props.reviewDiscovery && <span className={styles.groupLabel}>Date</span>}
        {dateControls}
        </motion.div>
        <motion.div layout={reduced ? false : "position"} transition={{ layout: layoutTransition }} className={styles.chipGroup} data-mobile-represented={mobile && careControls.every(item => item.selected) || undefined} role="group" aria-label="Access to care">
        {props.reviewDiscovery && <span className={styles.groupLabel}>Care options</span>}
        {careControls.filter(item => !mobile || !item.selected).map(item => item.control)}
        </motion.div>
        <motion.div layout={reduced ? false : "position"} transition={{ layout: layoutTransition }} className={styles.chipGroup} data-mobile-preferences={represented("preferences")} data-mobile-language={represented("languages")} role="group" aria-label="Personal preferences">
        {props.reviewDiscovery && <span className={styles.groupLabel}>Preferences</span>}
        {historyControl}
        <div className={styles.languageShortcut} data-mobile-represented={represented("languages")}>{props.children}</div>
        </motion.div>
        {earliestControl}
        </>}
      </DoctorRefinementRow>
      <DoctorCallToBook placement="filters" />
    </div></LayoutGroup>
    <div className={feedback ? styles.locationNotice : styles.srOnly} role="status" aria-live="polite">
      {feedback && <><span>{feedback}</span><button type="button" aria-label="Dismiss location message" onClick={() => setFeedback("")}><X size={16} aria-hidden /></button></>}
    </div>
  </div>;
}
