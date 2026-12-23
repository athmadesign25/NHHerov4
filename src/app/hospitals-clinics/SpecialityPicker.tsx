"use client";

import { useCallback, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";
import type Lenis from "lenis";
import PickerActions from "@/components/ui/search-location/PickerActions";
import dock from "@/components/ui/LibraryDiscoveryDock.module.css";
import field from "./Directory.module.css";
import styles from "./SpecialityPicker.module.css";

interface Props {
  options: string[];
  counts: ReadonlyMap<string, number>;
  selected: string[];
  organPatterns: Readonly<Record<string, RegExp>>;
  organs: { label: string; value: string }[];
  organ: string | null;
  onApply: (selected: string[], organ: string | null) => void;
  /** How many items the staged choice would show, for the "Show N results" button. */
  countResults: (selected: string[], organ: string | null) => number;
  /** Column header above the per-speciality count (defaults to "Facilities"). */
  countHeading?: string;
  /** Entity name used in labels (defaults to "Specialities"). */
  entityLabel?: string;
  /** Label shown when nothing is selected (defaults to "All specialities"). */
  allLabel?: string;
  /** Search input placeholder (defaults to "Search specialities"). */
  searchPlaceholder?: string;
}

function showResultsLabel(count: number) {
  return `Show ${count} ${count === 1 ? "result" : "results"}`;
}

function searchText(text: string) {
  return text.toLowerCase().replaceAll("ae", "e").replace(/[^a-z0-9]+/g, " ").trim();
}

export default function SpecialityPicker(props: Props) {
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const close = useCallback(() => setAnchor(null), []);

  const entityLabel = props.entityLabel ?? "Specialities";
  const allLabel = props.allLabel ?? "All specialities";
  const count = props.selected.length;
  const label = count > 1 ? `${count} ${entityLabel.toLowerCase()}` : props.selected[0] ?? allLabel;
  return <div className={field.specialityField} data-active={count > 0 || undefined}>
    <button type="button" className={`${dock.alphaTriggerBtn} ${field.specialityTrigger} ${count ? dock.alphaTriggerBtnActive : ""}`} aria-haspopup="dialog"
      aria-controls={anchor ? id : undefined} aria-expanded={!!anchor}
      aria-label={`Filter by ${entityLabel.toLowerCase()}: ${label}`}
      onClick={event => setAnchor(anchor ? null : event.currentTarget)}>
      <span>{label}</span><ChevronDown size={14} aria-hidden />
    </button>
    {anchor && createPortal(
      <PickerPanel {...props} id={id} anchor={anchor} close={close} />, document.body)}
  </div>;
}

function PickerPanel({ options, counts, selected, organs, organ, organPatterns, onApply, countResults, countHeading = "Facilities", entityLabel = "Specialities", searchPlaceholder = "Search specialities", id, anchor, close }:
  Props & { id: string; anchor: HTMLButtonElement; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState(selected);
  const [draftOrgan, setDraftOrgan] = useState(organ);
  const terms = searchText(query).split(" ");
  const visible = options.filter(name => (!organs.length || !draftOrgan || organPatterns[draftOrgan]?.test(name))
    && terms.every(term => searchText(name).includes(term)));

  useLayoutEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const mobile = window.matchMedia("(max-width: 640px)");
    mobile.addEventListener("change", close);
    if (mobile.matches) {
      const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
      const resume = lenis && !lenis.isStopped;
      const overflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      if (resume) lenis.stop();
      panel.showModal();
      return () => {
        panel.close();
        document.body.style.overflow = overflow;
        if (resume) lenis.start();
        mobile.removeEventListener("change", close);
      };
    }

    // Anchor to the actual toolbar button, including the pinned copy.
    const style = getComputedStyle(panel);
    const gap = parseFloat(style.getPropertyValue("--space-8"));
    const edge = parseFloat(style.getPropertyValue("--space-16"));
    const preferredHeight = parseFloat(style.maxHeight);
    const place = () => {
      const rect = (anchor.parentElement ?? anchor).getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight) { close(); return; }
      const below = innerHeight - rect.bottom - gap - edge;
      const above = rect.top - gap - edge;
      const up = below < preferredHeight && above > below;
      panel.style.setProperty("--panel-room", `${Math.max(0, up ? above : below)}px`);
      panel.style.left = `${Math.max(edge, Math.min(rect.right - panel.offsetWidth, innerWidth - panel.offsetWidth - edge))}px`;
      panel.style.top = up ? "auto" : `${rect.bottom + gap}px`;
      panel.style.bottom = up ? `${innerHeight - rect.top + gap}px` : "auto";
    };
    panel.show();
    place();
    input.current?.focus({ preventScroll: true });
    const outside = (event: Event) => {
      if (event.target instanceof Node && !panel.contains(event.target) && !anchor.contains(event.target)) close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      panel.close();
      mobile.removeEventListener("change", close);
    };
  }, [anchor, close]);

  function dismiss() {
    close();
    anchor.focus({ preventScroll: true });
  }

  return <dialog ref={ref} id={id} className={styles.panel} aria-labelledby={id + "-title"} data-lenis-prevent
    onCancel={event => { event.preventDefault(); dismiss(); }}
    onClick={event => { if (event.target === ref.current && ref.current?.matches(":modal")) {
      const bounds = ref.current.getBoundingClientRect();
      if (event.clientY < bounds.top || event.clientY > bounds.bottom) dismiss();
    } }}
    onKeyDown={event => {
      if (event.key === "Escape") { event.preventDefault(); dismiss(); return; }
      if (event.target instanceof HTMLSelectElement || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
      const rows = Array.from(list.current?.querySelectorAll("button") ?? []);
      if (!rows.length) return;
      event.preventDefault();
      const index = rows.indexOf(document.activeElement as HTMLButtonElement);
      rows[event.key === "ArrowDown" ? (index + 1) % rows.length : index <= 0 ? rows.length - 1 : index - 1].focus();
    }}>
    <header className={styles.header}>
      <h2 id={id + "-title"}>{entityLabel}</h2>
      <button className={styles.close} type="button" aria-label={`Close ${entityLabel.toLowerCase()}`} onClick={dismiss}><X size={16} /></button>
    </header>
    <label className={styles.search}>
      <Search size={16} aria-hidden />
      <input ref={input} type="search" aria-label={searchPlaceholder} placeholder={searchPlaceholder}
        value={query} onChange={e => { setQuery(e.target.value); list.current?.scrollTo(0, 0); }} />
    </label>
    <div className={styles.listHeader}>
      {organs.length > 0 && <label className={styles.organ}>
        <select aria-label="Organ system" value={draftOrgan ?? ""} onChange={e => {
          setQuery(""); setDraftOrgan(e.target.value || null); list.current?.scrollTo(0, 0);
        }}>
          <option value="">All organ systems</option>
          {organs.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown size={13} aria-hidden />
      </label>}
      <span>{countHeading}</span>
    </div>
    <div className={styles.list} ref={list}>
      {visible.map(value => (
        <button key={value} className={styles.row} type="button" role="checkbox" aria-checked={draft.includes(value)}
          onClick={() => setDraft(current => current.includes(value) ? current.filter(name => name !== value) : [...current, value])}>
          <span className={styles.check} aria-hidden>{draft.includes(value) && <Check size={14} />}</span>
          <span>{value}</span>
          <span className={styles.count}>{counts.get(value) ?? 0}</span>
        </button>
      ))}
      {!visible.length && <p role="status" className={styles.empty}>No matching {entityLabel.toLowerCase()}. {organs.length ? "Try another search or organ system." : "Try another search."}</p>}
    </div>
    <PickerActions label={showResultsLabel(countResults(draft, draftOrgan))}
      onClear={draft.length || draftOrgan ? () => { setDraft([]); setDraftOrgan(null); } : undefined}
      onApply={() => { onApply(draft, draftOrgan); dismiss(); }} />
  </dialog>;
}
