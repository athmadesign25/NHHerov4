"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { ArrowLeft, ChevronDown, ChevronRight, MapPin, Search, X } from "lucide-react";
import type Lenis from "lenis";
import UseMyLocationRow, { useCityLookup } from "@/components/ui/search-location/UseMyLocationRow";
import { getDesign16HospitalPreview } from "@/features/search/design16HospitalPreview";
import type { FacilityId, HealthFacility } from "../catalog";
import { healthCityKey, healthFacilityServesCity } from "../healthFacilitySelection";
import styles from "./HealthLocationPicker.module.css";
import pickerStyles from "@/components/ui/search-location/SearchCityPicker.module.css";
import sheetClose from "@/components/ui/SheetCloseButton.module.css";
import SelectionMark from "@/components/ui/SelectionMark";
import DirectionsPill from "@/components/ui/DirectionsPill";
import FilledLocationPin from "@/components/ui/search-location/FilledLocationPin";
import CityPickerScrollbar from "@/components/ui/search-location/CityPickerScrollbar";

interface Props {
  morphSteps?: boolean;
  cityOnly?: boolean;
  compact?: boolean;
  appearance?: "hero" | "search";
  showDistance?: boolean;
  cities: readonly { value: string; label: string }[];
  facilities: readonly HealthFacility[];
  selectedFacility?: HealthFacility;
  initialCity?: string;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onSelect: (id: FacilityId) => void;
}

const mobileQuery = "(max-width: 767px)";
function subscribeViewport(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function mobileSnapshot() { return window.matchMedia(mobileQuery).matches; }
function serverSnapshot() { return false; }

// Keep the published branch qualifier together. A city alone does not distinguish
// hospitals within the catalogue, and an internal hyphen can be part of the name.
function scopedFacilityName(facility: HealthFacility) {
  const { name, city } = facility;
  const separator = /,|\s+-|-\s+/.exec(name);
  if (!separator) return name;
  const start = separator.index + separator[0].trimEnd().length;
  const locality = name.slice(start).trimStart();
  if (!locality || locality.toLowerCase() === city.trim().toLowerCase()) return name;
  return <><span className={styles.namePrefix}>{name.slice(0, start)}</span>{" "}<span className={styles.nameLocality}>{locality}</span></>;
}

/** City and centre are one committed location; changing the city alone never clears a selection. */
export default function HealthLocationPicker(props: Props) {
  const { selectedFacility, open, onOpen, onClose, compact = false } = props;
  const mobile = useSyncExternalStore(subscribeViewport, mobileSnapshot, serverSnapshot);
  const trigger = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const panel = open ? <LocationPanel {...props} key={mobile ? "sheet" : "popover"} mobile={mobile} id={id} trigger={trigger} root={root} /> : null;

  const km = props.showDistance ? selectedFacility?.distanceKm : undefined;
  const distance = typeof km === "number" && Number.isFinite(km) && km >= 0
    ? `${km.toLocaleString("en-IN", { maximumFractionDigits: 1 })} km` : undefined;
  const scopeCity = props.cities.find(entry => entry.value === props.initialCity)?.label;
  const scoped = props.appearance === "search";
  const onHero = props.appearance === "hero" || scoped;
  return <div className={`${styles.location} ${compact || onHero ? styles.compact : ""} ${onHero ? styles.onHero : ""}`} ref={root} data-health-location>
    <button ref={trigger} type="button" className={styles.trigger} data-city-only={props.cityOnly || undefined} aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined}
      aria-label={props.cityOnly ? `Change city: ${scopeCity ?? "Choose a city"}` : selectedFacility ? `Change location: ${selectedFacility.city}, ${selectedFacility.name}${distance ? `, ${distance}` : ""}` : "Choose city and centre"}
      title={selectedFacility ? `${selectedFacility.city} · ${selectedFacility.name}` : undefined}
      onClick={open ? onClose : onOpen}>
      {scoped ? <FilledLocationPin className={`${styles.pin} ${styles.filledPin}`} /> : <MapPin className={styles.pin} aria-hidden />}
      <span className={styles.triggerText}>{!onHero && <strong>{selectedFacility?.city ?? "Choose city"}</strong>}{compact && <span className={styles.contextDot} aria-hidden>·</span>}<span className={scoped ? styles.scopedName : undefined}>{props.cityOnly ? scopeCity ?? "Choose a city" : scoped && selectedFacility ? scopedFacilityName(selectedFacility) : selectedFacility?.name ?? "Hospital or clinic"}</span></span>
      {distance && <span className={styles.heroDistance}>{distance}</span>}
      <ChevronDown className={styles.chevron} aria-hidden />
    </button>
    {mobile && panel ? createPortal(panel, document.body) : panel}
  </div>;
}

/** The first visit uses the same picker inline, without a modal or an extra CTA. */
export function HealthCentreChooser(props: Pick<Props, "cityOnly" | "cities" | "facilities" | "onSelect" | "initialCity">) {
  const trigger = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  return <div ref={root} className={styles.inlineRoot}>
    <LocationPanel {...props} open onOpen={() => {}} onClose={() => {}} inline mobile={false} id={id} trigger={trigger} root={root} />
  </div>;
}

function LocationPanel({ morphSteps, cityOnly, cities, facilities, selectedFacility, initialCity, onClose, onSelect, mobile, inline = false, id, trigger, root }: Props & {
  inline?: boolean;
  mobile: boolean;
  id: string;
  trigger: RefObject<HTMLButtonElement | null>;
  root: RefObject<HTMLDivElement | null>;
}) {
  const [selectedCity, setSelectedCity] = useState<string | null>(() => selectedFacility ? healthCityKey(selectedFacility.city) : initialCity ?? null);
  const [choosingCity, setChoosingCity] = useState(cityOnly || !selectedCity);
  const city = choosingCity ? null : selectedCity;
  const reduced = useReducedMotion();
  const morph = Boolean(morphSteps && !reduced);
  const leaving = useRef<Animation[]>([]);
  const [query, setQuery] = useState("");
  const lookup = useCityLookup();
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const cityArrow = useRef<SVGSVGElement>(null);
  const options = useRef<HTMLDivElement>(null);
  const scrollViewport = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(true);
  const titleId = `${id}-title`;
  const searchId = `${id}-search`;
  const cityLabel = cities.find(entry => entry.value === city)?.label ?? selectedFacility?.city ?? "";
  const searchTerms = query.toLocaleLowerCase("en").trim().split(/\s+/).filter(Boolean);
  const matches = (value: string) => searchTerms.every(term => value.toLocaleLowerCase("en").includes(term));
  const visibleCities = cities.filter(entry => matches(entry.label));
  const visibleCentres = city ? facilities.filter(entry => healthFacilityServesCity(entry, city) && matches(`${entry.name} ${entry.address}`)) : [];

  // Keep the dialog mounted and reveal the new step as its surface settles,
  // just like the booking member picker. Filtering stays instant.
  useLayoutEffect(() => {
    if (!leaving.current.length) return;
    leaving.current.forEach(animation => animation.cancel());
    leaving.current = [];
    if (!morph || !dialog.current) return;
    const reveals = Array.from(dialog.current.children, child =>
      child.animate([{ opacity: 0 }, { opacity: 1 }], {
        delay: mobile ? 0 : duration.instant * 1000,
        duration: duration.base * 1000,
        easing: `cubic-bezier(${ease.out.join(",")})`,
        fill: "backwards",
      }),
    );
    return () => reveals.forEach(reveal => reveal.cancel());
  }, [choosingCity, mobile, morph]);

  useLayoutEffect(() => () => {
    leaving.current.forEach(animation => animation.cancel());
  }, []);

  useEffect(() => {
    if (inline) return;
    const panel = dialog.current;
    const returnTo = trigger.current;
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    const wasStopped = lenis?.isStopped;
    const previousOverflow = document.body.style.overflow;
    if (mobile) {
      panel?.showModal();
      document.body.style.overflow = "hidden";
      if (!wasStopped) lenis?.stop();
    }
    // Search is opt-in on desktop and mobile; opening never activates the field.
    panel?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    return () => {
      if (mobile) {
        panel?.close();
        document.body.style.overflow = previousOverflow;
        if (!wasStopped) lenis?.start();
      }
      if (restoreFocus.current && returnTo?.isConnected) returnTo.focus({ preventScroll: true });
    };
  }, [inline, mobile, trigger]);

  useEffect(() => {
    if (mobile || inline) return;
    const keepInViewport = () => {
      const panel = dialog.current;
      if (!panel) return;
      const gap = parseFloat(getComputedStyle(panel).getPropertyValue("--space-16"));
      panel.style.setProperty("--city-picker-max-height", `${Math.max(0, window.innerHeight - panel.getBoundingClientRect().top - gap)}px`);
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) { restoreFocus.current = false; onClose(); }
    };
    const focusOutside = (event: FocusEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) { restoreFocus.current = false; onClose(); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", focusOutside);
    window.addEventListener("resize", keepInViewport);
    window.addEventListener("scroll", keepInViewport, { passive: true });
    keepInViewport();
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", focusOutside);
      window.removeEventListener("resize", keepInViewport);
      window.removeEventListener("scroll", keepInViewport);
    };
  }, [inline, mobile, onClose, root]);

  function useDetectedCity(detected: string) {
    const match = cities.find(entry => entry.value === healthCityKey(detected));
    if (!match) return "No checkup centres near this location. Choose a city below.";
    changeCity(match.value);
  }

  function changeCity(value: string | null) {
    lookup.cancel();
    if (cityOnly && value) { onSelect(value); return; }
    const centres = value ? facilities.filter(entry => healthFacilityServesCity(entry, value)) : [];
    if (centres.length === 1) { onSelect(centres[0].id); return; }
    const panel = dialog.current;
    if (!morph || !panel) { showStep(value); return; }
    if (leaving.current.length) return;
    leaving.current = Array.from(panel.children, child =>
      child.animate([{ opacity: getComputedStyle(child).opacity }, { opacity: 0 }], {
        duration: duration.instant * 1000,
        easing: `cubic-bezier(${ease.standard.join(",")})`,
        fill: "forwards",
      }),
    );
    // The city control disappears with the centre step, so turn its arrow
    // as the outgoing content fades, before the button unmounts.
    if (!value && cityArrow.current) {
      leaving.current.push(cityArrow.current.animate(
        [{ transform: "rotate(0deg)" }, { transform: "rotate(180deg)" }],
        { duration: duration.instant * 1000, easing: `cubic-bezier(${ease.out.join(",")})`, fill: "forwards" },
      ));
    }
    leaving.current[0].onfinish = () => showStep(value);
  }

  function showStep(value: string | null) {
    if (value) setSelectedCity(value);
    setChoosingCity(value === null);
    setQuery("");
    requestAnimationFrame(() => {
      scrollViewport.current?.scrollTo({ top: 0, behavior: "instant" });
      (inline ? root.current : dialog.current)?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    });
  }

  function navigateOptions(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && !mobile && !inline) { event.preventDefault(); onClose(); return; }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const buttons = [...options.current?.querySelectorAll<HTMLButtonElement>("button:enabled") ?? []];
    if (!buttons.length) return;
    const active = buttons.indexOf(document.activeElement as HTMLButtonElement);
    // Home/End retain their usual text-editing behaviour in the search field.
    if (event.target === input.current && (event.key === "Home" || event.key === "End")) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : event.key === "ArrowDown" ? (active + 1) % buttons.length : active <= 0 ? buttons.length - 1 : active - 1;
    buttons[next]?.focus();
  }

  // Counter the dialog's scale so the labels stay at their natural size.
  const layerMotion = {
    layout: morph && "position" as const,
    layoutDependency: choosingCity,
    transition: { layout: { duration: duration.emphasis, ease: ease.out } },
  };
  const content = <>
      <motion.header {...layerMotion} className={pickerStyles.header} data-booking-header={inline ? undefined : mobile ? "sheet" : "popover"}>
        <div className={styles.titleGroup}>
          {city && <button type="button" className={pickerStyles.iconButton} aria-label="Choose another city" onClick={() => changeCity(null)}><ArrowLeft aria-hidden /></button>}
          <h2 id={titleId} tabIndex={-1}>{city ? "Choose a centre" : "Choose a city"}</h2>
        </div>
        {!inline && <button type="button" className={sheetClose.control} aria-label="Close location picker" onClick={onClose}><X aria-hidden /></button>}
      </motion.header>
    <motion.div {...layerMotion} ref={scrollViewport} className={pickerStyles.panelBody}>
      <div data-field-frame className={pickerStyles.search}>
        {city && <>
          <button type="button" className={styles.cityContext} onClick={() => changeCity(null)}
            aria-label={`Change city, currently ${cityLabel}`} title={cityLabel}>
            <span>{cityLabel}</span><ChevronDown ref={cityArrow} aria-hidden />
          </button>
          <span className={styles.searchDivider} aria-hidden />
        </>}
        <Search aria-hidden />
        <label className={pickerStyles.srOnly} htmlFor={searchId}>{city ? "Search hospitals and clinics" : "Search cities"}</label>
        <input ref={input} id={searchId} type="search" placeholder={city ? "Search centres" : "Search cities"} value={query} autoComplete="off" maxLength={120} onChange={event => { lookup.cancel(); setQuery(event.target.value); }} />
        {query && <button type="button" className={pickerStyles.iconButton} aria-label="Clear location search" onClick={() => { setQuery(""); input.current?.focus(); }}><X aria-hidden /></button>}
      </div>
      <div className={pickerStyles.results} ref={options}>
        {!city && !query.trim() && <ul className={pickerStyles.options}>
          <UseMyLocationRow lookup={lookup} onCity={useDetectedCity} />
        </ul>}
        <ul className={pickerStyles.options} role="radiogroup" aria-label={city ? `Hospitals and clinics in ${cityLabel}` : "Cities"}>
          {city ? visibleCentres.map(entry => {
            const travel = getDesign16HospitalPreview(entry.name);
            const distance = entry.distanceKm ?? travel?.distanceKm;
            const destination = travel?.directionsDestination ?? (entry.address || entry.name);
            const selected = selectedFacility?.id === entry.id;
            return <li key={entry.id} role="none" className={styles.centreRow}>
              <button type="button" className={pickerStyles.option} role="radio" aria-checked={selected} onClick={() => onSelect(entry.id)}>
                <SelectionMark selected={selected} round />
                <span className={styles.optionCopy}><strong>{entry.name}</strong></span>
              </button>
              <DirectionsPill location={entry.name} destination={destination} distanceKm={distance} className={styles.distancePill} />
            </li>;
          }) : visibleCities.map(entry => <li key={entry.value} role="none"><button type="button" role="radio" aria-checked={entry.value === selectedCity} className={`${pickerStyles.option} ${styles.cityOption}`} onClick={() => changeCity(entry.value)}>
            <SelectionMark selected={entry.value === selectedCity} /><span className={styles.optionCopy}><strong>{entry.label}</strong></span><ChevronRight className={styles.rowChevron} aria-hidden />
          </button></li>)}
        </ul>
        {(city ? !visibleCentres.length : !visibleCities.length) && <div className={pickerStyles.empty} role="status"><p>{query ? "No matching locations" : "No health checkup centres listed here"}</p><button type="button" onClick={() => query ? setQuery("") : changeCity(null)}>{query ? "Clear search" : "Choose another city"}</button></div>}
      </div>
    </motion.div>
    <CityPickerScrollbar viewport={scrollViewport} />
  </>;
  if (inline) return <section data-location-step={city ? "centre" : "city"} id={id} className={`${pickerStyles.panel} ${styles.inlinePanel}`} aria-labelledby={titleId} onKeyDown={navigateOptions} data-lenis-prevent>{content}</section>;
  return <motion.dialog {...layerMotion} layout={morph}
    data-location-step={city ? "centre" : "city"} ref={dialog} id={id} open={mobile ? undefined : true} className={`${pickerStyles.panel} ${mobile ? `${pickerStyles.sheet} ${styles.mobilePanel}` : `${pickerStyles.popover} ${styles.popover}`}`}
    aria-labelledby={titleId} aria-modal={mobile || undefined} data-lenis-prevent onKeyDown={navigateOptions}
    onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (mobile && event.target === event.currentTarget) onClose(); }}>
    {content}
  </motion.dialog>;
}
