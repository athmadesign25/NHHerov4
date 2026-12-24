"use client";

import { useId, useState } from "react";
import { ChevronDown, Minus, Search } from "lucide-react";
import SelectionTick from "@/components/ui/SelectionTick";
import type { ConsultationMode, DoctorFilters, DoctorListingItem } from "@/features/search/doctorListing";
import { specialtyNodes, specialtySearchMatches, specialtyState, toggleSpecialty } from "@/features/search/specialtyHierarchy";
import { specialtyOptions, type SpecialtyOption } from "@/features/search/specialtyOptions";
import filter from "../../doctors/DoctorFilters.module.css";
import styles from "./SpecialtyTree.module.css";

interface Props {
  doctors: readonly DoctorListingItem[];
  value: DoctorFilters;
  mode?: ConsultationMode | "all";
  onChange: (value: DoctorFilters) => void;
  query?: string;
  showCounts?: boolean;
}

export default function SpecialtyTree({ doctors, value, mode = "all", onChange, query, showCounts = false }: Props) {
  const id = useId();
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const text = query ?? search;
  const searching = Boolean(text.trim());
  const options = specialtyOptions(doctors, value, mode);
  const matches = (node: SpecialtyOption): boolean => specialtySearchMatches(node, text) || node.children.some(matches);
  const visible = options.filter(matches);
  const render = (nodes: SpecialtyOption[]) => <ul className={styles.list}>{nodes.filter(matches).map(option => {
    // Selection always uses the complete JSON branch, not the currently visible subset.
    const node = specialtyNodes.get(option.id)!;
    const state = specialtyState(node, value.specialties);
    const expansionKey = searching ? `search:${text}:${node.id}` : node.id;
    const open = expanded[expansionKey] ?? searching;
    const panelId = `${id}-${encodeURIComponent(node.id)}`;
    return <li key={node.id}>
      <div className={styles.row}>
        <label className={`${filter.option} ${styles.choice}`}>
          <span className={`${filter.checkControl} ${styles.check}`}>
            <input type="checkbox" checked={state === "checked"} aria-checked={state === "mixed" ? "mixed" : state === "checked"}
              ref={input => { if (input) input.indeterminate = state === "mixed"; }}
              disabled={!option.count && state === "empty"}
              onChange={event => {
                // A now-unavailable selected row may disappear; retain keyboard focus in the filter.
                if (!option.count) event.currentTarget.closest<HTMLElement>("[data-specialty-tree]")?.focus({ preventScroll: true });
                onChange({ ...value, expertise: [], specialties: toggleSpecialty(value.specialties, node) });
              }} />
            {state === "mixed" ? <Minus size={14} className={filter.checkIcon} aria-hidden /> : <SelectionTick selected={state === "checked"} className={filter.checkIcon} />}
          </span>
          <span className={filter.optionLabel}>{node.label}</span>
          {showCounts && <span className={filter.resultCount} aria-label={`${option.count} matching doctors`}>{option.count}</span>}
        </label>
        {option.children.length > 0 && <button type="button" className={styles.expand} aria-expanded={open} aria-controls={panelId}
          aria-label={`${open ? "Collapse" : "Expand"} ${node.label}`}
          onClick={() => setExpanded(previous => ({ ...previous, [expansionKey]: !open }))}><ChevronDown size={16} aria-hidden /></button>}
      </div>
      {option.children.length > 0 && <div id={panelId} hidden={!open} className={styles.children}>{render(option.children)}</div>}
    </li>;
  })}</ul>;
  return <div className={styles.tree} data-specialty-tree tabIndex={-1}>
    {query === undefined && <label data-field-frame className={filter.search}><Search size={16} aria-hidden />
      <input type="search" value={search} onChange={event => { setSearch(event.target.value); }} placeholder="Search specialities" aria-label="Search specialities" />
    </label>}
    {visible.length ? render(options) : <p className={filter.hint} role="status">{searching ? "No matching specialities." : "No specialities available with these filters."}</p>}
  </div>;
}
