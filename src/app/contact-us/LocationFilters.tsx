"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Check, ChevronDown, Mail, MapPin, Siren } from "lucide-react";
import FilterScrollArea from "../specialities/filters/FilterScrollArea";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { HOSPITALS_DIRECTORY_DATA } from "@/data/hospitalsDirectoryData";
import styles from "../careers/Careers.module.css";
import contact from "./Contact.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";

// Tapping anywhere on a card selects it. On desktop the contact links stay inert
// (no mailto:/tel: launch); on touch devices they still dial/compose.
const followLink = (e: MouseEvent<HTMLAnchorElement>) => {
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) e.preventDefault();
};

// Native <select> popups are drawn by the OS at a tiny size, so on mobile/tablet the
// filters and the hospital picker are custom listboxes using the design-system type scale.
interface DropdownItem { value: string; label: string; group?: string }

function Dropdown({ items, value, onChange, label, className }: {
  items: DropdownItem[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const current = items.find((i) => i.value === value) ?? items[0];

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div ref={root} className={className}>
      <button
        type="button"
        className={contact.pickerButton}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={contact.pickerValue}>{current?.label}</span>
        <ChevronDown aria-hidden="true" className={open ? contact.pickerChevronOpen : undefined} />
      </button>
      {open && (
        <ul className={contact.pickerList} role="listbox" aria-label={label} data-lenis-prevent>
          {items.map((i, idx) => (
            <Fragment key={i.value}>
              {i.group && i.group !== items[idx - 1]?.group && (
                <li role="presentation" className={contact.pickerGroup}>{i.group}</li>
              )}
              <li
                role="option"
                aria-selected={i.value === value}
                className={`${contact.pickerOption} ${i.value === value ? contact.pickerOptionActive : ""}`}
                onClick={() => { onChange(i.value); setOpen(false); }}
              >
                <span>{i.label}</span>
                {i.value === value && <Check aria-hidden="true" />}
              </li>
            </Fragment>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function LocationFilters({ email }: { email: string }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [location, setLocation] = useState("all");
  const [facility, setFacility] = useState("all");

  const locations = useMemo(
    () => Array.from(new Set(HOSPITALS_DIRECTORY_DATA.map((h) => h.city))).sort(),
    [],
  );
  const hospitals = useMemo(
    () => HOSPITALS_DIRECTORY_DATA.filter((h) => location === "all" || h.city === location),
    [location],
  );
  const clinics = useMemo(
    () => Array.from(new Set(hospitals.flatMap((h) => h.keySpecialities))).sort(),
    [hospitals],
  );

  // Tap-only selection: no timer or hover changes the active hospital. If the
  // filters hide the tapped hospital, the first visible one is shown instead.
  const visible = useMemo(
    () =>
      hospitals.filter((h) => {
        if (facility.startsWith("hospital:")) return h.id === facility.slice(9);
        if (facility.startsWith("clinic:")) return h.keySpecialities.includes(facility.slice(7));
        return true;
      }),
    [hospitals, facility],
  );
  const active = visible.find((h) => h.id === activeId) ?? visible[0];

  const changeLocation = (next: string) => { setLocation(next); setFacility("all"); };
  const locationItems: DropdownItem[] = [
    { value: "all", label: "All Locations" },
    ...locations.map((c) => ({ value: c, label: c })),
  ];
  const facilityItems: DropdownItem[] = [
    { value: "all", label: "All Hospitals & Clinics" },
    ...hospitals.map((h) => ({ value: `hospital:${h.id}`, label: h.name, group: "Hospitals" })),
    ...clinics.map((c) => ({ value: `clinic:${c}`, label: c, group: "Clinics" })),
  ];

  return (
    <>
      <div className={styles.sectionHeader}>
        <h2 id="our-location-heading" className={styles.sectionTitle}>
          <TextSweepEffect words={["Our Location"]} sweepMs={1400} finalColor="var(--color-text)" />
        </h2>
        <p className={styles.sectionSubtitle}>
          Explore our centres across the city and find the one that fits your needs.
        </p>
      </div>

      <div className={styles.rolesControlBar}>
        <select
          value={location}
          onChange={(e) => changeLocation(e.target.value)}
          className={styles.filterSelect}
          aria-label="Filter by location"
        >
          <option value="all">All Locations</option>
          {locations.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <select value={facility} onChange={(e) => setFacility(e.target.value)} className={styles.filterSelect} aria-label="Filter by hospital or clinic">
          <option value="all">All Hospitals &amp; Clinics</option>
          <optgroup label="Hospitals">
            {hospitals.map((h) => <option key={h.id} value={`hospital:${h.id}`}>{h.name}</option>)}
          </optgroup>
          <optgroup label="Clinics">
            {clinics.map((c) => <option key={c} value={`clinic:${c}`}>{c}</option>)}
          </optgroup>
        </select>

        {/* Mobile/tablet: custom dropdowns replace the native selects above. */}
        <Dropdown className={contact.filterDropdown} label="Filter by location" items={locationItems} value={location} onChange={changeLocation} />
        <Dropdown className={contact.filterDropdown} label="Filter by hospital or clinic" items={facilityItems} value={facility} onChange={setFacility} />
      </div>

      {active ? (
        <div className={contact.locationShell}>
          {/* Mobile/tablet only: pick the hospital here; the list below shows just the active one. */}
          <Dropdown
            className={contact.locationPicker}
            label="Select hospital"
            items={visible.map((h) => ({ value: h.id, label: h.name }))}
            value={active.id}
            onChange={setActiveId}
          />
          <div className={contact.locationList}>
            <FilterScrollArea>
            <div className={contact.locationCards} role="tablist" aria-label="Hospitals">
            {visible.map((h) => {
              const isActive = h.id === active.id;
              return (
                <div
                  key={h.id}
                  role="tab"
                  tabIndex={0}
                  aria-selected={isActive}
                  className={`${contact.locationCard} ${isActive ? contact.locationCardActive : ""}`}
                  onClick={() => setActiveId(h.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActiveId(h.id); }
                  }}
                >
                  <img src={h.image} alt={h.name} className={contact.locationImg} loading="lazy" />
                  <div className={contact.locationBody}>
                    <h3 className={contact.locationName}>{h.name}</h3>
                    <p className={contact.locationLine}><MapPin aria-hidden="true" /><span className={contact.locationAddress} title={h.address}>{h.address}</span></p>
                    <a className={contact.locationLine} href={`tel:${h.phone.replace(/\s/g, "")}`} onClick={followLink}>
                      <CallIcon aria-hidden="true" />{h.phone}
                    </a>
                    <a className={contact.locationLine} href={`mailto:${email}`} onClick={followLink}>
                      <Mail aria-hidden="true" />{email}
                    </a>
                    <a className={`${contact.locationLine} ${contact.locationEmergency}`} href={`tel:${h.emergencyPhone.replace(/\s/g, "")}`} onClick={followLink}>
                      <Siren aria-hidden="true" />Emergency: {h.emergencyPhone}
                    </a>
                  </div>
                </div>
              );
            })}
            </div>
            </FilterScrollArea>
          </div>
          <div className={contact.locationMap}>
            <iframe
              key={active.id}
              title={`Map of ${active.name}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(`${active.name}, ${active.address}`)}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      ) : (
        <p className={styles.sectionSubtitle}>No locations match these filters.</p>
      )}
    </>
  );
}
