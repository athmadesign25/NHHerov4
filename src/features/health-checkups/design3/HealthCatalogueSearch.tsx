"use client";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type KeyboardEvent } from "react";
import { Clock } from "lucide-react";
import { clearRecentSearches, getRecentSearches, getServerRecentSearches, rememberSearch, subscribeRecentSearches } from "./healthRecentSearches";
import SearchLocationUnit from "@/components/ui/search-location/SearchLocationUnit";
import RotatingSearchHint from "@/components/ui/search-location/RotatingSearchHint";
import { money, type HealthItem } from "../catalog";
import type { CatalogueGroup } from "../design12/citySearch";
import { matchesHealthQuery } from "../healthDiscovery";
import styles from "./HealthCatalogueSearch.module.css";

const terms = ["health packages", "lab tests"] as const;
interface Props {
  scopedLabel?: string;
  searchGroups?: CatalogueGroup[];
  priceFrom?: (item: HealthItem) => boolean;
  cityLabel?: string; showRecentSearches?: boolean; locationControl?: ReactNode; locationOpen?: boolean; catalog: HealthItem[]; query: string; onQuery: (value: string) => void; onDetails: (item: HealthItem) => void; onSubmit: () => void }

export default function HealthCatalogueSearch({ scopedLabel, searchGroups, cityLabel, priceFrom, showRecentSearches = false, catalog, query, onQuery, onDetails, onSubmit, locationControl, locationOpen }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const groups = useMemo(() => searchGroups ? searchGroups.map(group => ({ ...group, items: group.items.slice(0, 3) })) : (["package", "test"] as const).map(kind => ({ kind, id: kind, label: kind === "package" ? "Health packages" : "Lab tests",
    items: catalog.filter(item => item.kind === kind && matchesHealthQuery(item, query)).slice(0, 3),
  })), [catalog, query, searchGroups]);
  const options = groups.flatMap(group => group.items);
  const recent = useSyncExternalStore(subscribeRecentSearches, getRecentSearches, getServerRecentSearches);
  const hasQuery = Boolean(query.trim());
  const showHistory = showRecentSearches && !hasQuery && recent.length > 0;
  const optionCount = showHistory ? recent.length : hasQuery ? options.length : 0;
  const expanded = !locationOpen && open && optionCount > 0;

  function submit(term: string) {
    if (showRecentSearches) rememberSearch(term);
    setOpen(false);
    setActive(-1);
    onSubmit();
  }
  function repeatSearch(term: string) {
    onQuery(term);
    submit(term);
  }
  function openDetails(item: HealthItem) {
    if (showRecentSearches) rememberSearch(item.name);
    setOpen(false);
    setActive(-1);
    onDetails(item);
  }
  useEffect(() => {
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  useEffect(() => {
    if (expanded && active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [expanded, active, listId]);
  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") { event.preventDefault(); setOpen(false); setActive(-1); }
    const next = event.key === "ArrowDown" || (showHistory && event.key === "ArrowRight");
    const previous = event.key === "ArrowUp" || (showHistory && event.key === "ArrowLeft");
    if ((next || previous) && optionCount) {
      event.preventDefault(); setOpen(true);
      setActive(value => next ? (value + 1) % optionCount : (value <= 0 ? optionCount - 1 : value - 1));
    }
    if (event.key === "Enter" && expanded && active >= 0 && active < optionCount) {
      event.preventDefault();
      if (showHistory) repeatSearch(recent[active]);
      else openDetails(options[active]);
    }
  }
  return <div ref={root} className={styles.root} data-with-location={Boolean(locationControl) || undefined} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <SearchLocationUnit locationControl={locationControl} id="health-discovery-search" query={query} maxLength={120}
      onQuery={value => { onQuery(value); setOpen(true); setActive(-1); }}
      searchLabel={scopedLabel ? `Find ${scopedLabel}` : "Find health packages and lab tests"} inputLabel={cityLabel ? `Search ${scopedLabel ?? "packages and tests"} in ${cityLabel}` : "Search health packages and lab tests at this centre"}
      hint={paused => <RotatingSearchHint active={!query} paused={paused || Boolean(scopedLabel)} prefix={scopedLabel ? "Search" : "Search for"} terms={scopedLabel ? [scopedLabel] : terms} />}
      inputProps={{ role: "combobox", "aria-autocomplete": "list", "aria-expanded": expanded, "aria-controls": expanded ? listId : undefined,
        "aria-activedescendant": expanded && active >= 0 ? `${listId}-${active}` : undefined,
        onFocus: () => { setOpen(true); setActive(-1); }, onKeyDown: keyDown }}
      onSubmit={event => { event.preventDefault(); submit(query); }} />
    {expanded && <div className={styles.dropdown}>
      {showHistory ? <>
        <div className={styles.historyHeader}>
          <span id={`${listId}-heading`}>Recent searches</span>
          <button type="button" aria-label="Clear recent searches" onClick={() => {
            clearRecentSearches();
            setActive(-1);
            root.current?.querySelector("input")?.focus({ preventScroll: true });
          }}>Clear</button>
        </div>
        <div className={styles.historyRow} id={listId} role="listbox" aria-labelledby={`${listId}-heading`} aria-orientation="horizontal">
          {recent.map((term, index) => <button key={term} id={`${listId}-${index}`} type="button" role="option"
            aria-selected={active === index} tabIndex={-1} title={term} onPointerDown={event => event.preventDefault()}
            onClick={() => repeatSearch(term)}><Clock size={14} aria-hidden /><span>{term}</span></button>)}
        </div>
      </> : <>
      <div id={listId} role="listbox" aria-label={`Matching ${scopedLabel ?? "packages and tests"}`}>
        {groups.filter(group => group.items.length).map(group => <div key={group.id} role="group" aria-labelledby={`${listId}-${group.id}`}>
          <div id={`${listId}-${group.id}`} className={styles.heading}>{group.label}</div>
          {group.items.map(item => { const index = options.indexOf(item); return <div key={item.id} id={`${listId}-${index}`} role="option" aria-selected={active === index}
            className={styles.option} onPointerDown={event => event.preventDefault()} onClick={() => openDetails(item)}>
            <span>{item.name}</span>{Number.isFinite(item.price) && item.price >= 0 && <span className={styles.price}>{priceFrom?.(item) && "From "}{money(item.price)}</span>}
          </div>; })}
        </div>)}
      </div>
      <button type="button" className={styles.allResults} onClick={() => submit(query)}>{searchGroups ? "Show results" : "View all results"}</button>
      </>}
    </div>}
  </div>;
}
