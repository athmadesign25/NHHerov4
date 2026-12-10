"use client";

import useSelectionDismiss from "@/components/ui/useSelectionDismiss";
import BookingCoachmark from "@/components/layout/BookingCoachmark";
import { useCallback, useId, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { getDesign16HospitalPreview, closestPreviewHospital, nearestPreviewHospital } from "@/features/search/design16HospitalPreview";
import { getDesign20Availability } from "@/features/search/design20Availability";
import { withSelectedDoctorHospital, type DoctorListingItem } from "@/features/search/doctorListing";
import { useDoctorDetailsSheet } from "./DoctorDetailsSheet";
import useBookingPicker from "./useBookingPicker";
import HospitalLocationMenu from "./HospitalLocationMenu";
import HospitalLocationOption from "./HospitalLocationOption";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import NextAvailableSlot from "./NextAvailableSlot";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import styles from "./HospitalPicker.module.css";

interface Props {
  doctor: DoctorListingItem | null;
  doctorName: string;
  selectedDate: string;
  now: number;
  locations: { name: string }[];
  value: string;
  onChange: (value: string) => void;
  showDirections?: boolean;
  distanceKm?: number;
}

/** Keeps a single practice location quiet, with a glass picker when there are choices. */
export default function HospitalPicker({ doctor, doctorName, selectedDate, now, locations, value, onChange, showDirections = false, distanceKm }: Props) {
  const { trigger, open, close, toggle } = useBookingPicker(false);
  const chevron = useRef<SVGSVGElement>(null);
  const getChevron = useCallback(() => chevron.current, []);
  const [usedPicker, setUsedPicker] = useState(false);
  const sheet = useDoctorDetailsSheet();
  const afterSelection = useSelectionDismiss(open);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const names = [...new Set(locations.map(location => location.name).filter(Boolean))];
  const hospital = names.includes(value) ? value : closestPreviewHospital(names, doctor?.practiceLocations) ?? names[0] ?? value;
  const label = hospital || "Choose hospital";
  const lastSpace = label.lastIndexOf(" ");
  const nearestHospital = nearestPreviewHospital(names, doctor?.practiceLocations);
  const directions = hospital && showDirections && <HospitalDirections location={hospital}
    distanceKm={distanceKm ?? doctor?.practiceLocations?.find(location => location.hospital === hospital)?.distanceKm ?? getDesign16HospitalPreview(hospital)?.distanceKm} />;

  const namePrefix = label.slice(0, lastSpace + 1);
  const nameEnd = label.slice(lastSpace + 1);

  if (names.length <= 1) return (
    <div className={showDirections ? styles.hospitalRow : undefined}>
      <p className={styles.hospital} data-appointment-hospital-control><ClinicLocationName location={hospital || "Contact NH for hospital details"} directions={directions} /></p>
    </div>
  );

  return (
    <div className={styles.picker} ref={root} onBlur={event => {
      if (!sheet && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
    }}>
      <div className={showDirections ? styles.hospitalRow : undefined}>
        <label className={styles.mobilePrefix} htmlFor={`${panelId}-trigger`}>{namePrefix}</label>
        <span className={styles.nameAndDirections}>
          <button ref={trigger} type="button" id={`${panelId}-trigger`} data-appointment-hospital-control
            className={`${styles.hospital} ${styles.trigger}`} aria-expanded={open} aria-controls={panelId}
            aria-label={hospital ? `${hospital}. Change hospital or clinic for ${doctorName}` : "Choose hospital"}
            onClick={() => { setUsedPicker(true); toggle(); }}>
            <span><span className={styles.buttonPrefix}>{namePrefix}</span><span className={styles.nameEnd}>{nameEnd}<ChevronDown ref={chevron} className={styles.chevron} size={14} aria-hidden /></span></span>
          </button>
          {directions}
        </span>
      </div>
      {!open && <BookingCoachmark autoShow={!usedPicker} getAnchor={getChevron} inSlotPicker label="Hospital selection tip" title="Choose another hospital here." />}
      <AnimatePresence>{open && <HospitalLocationMenu id={panelId} label={`Hospitals and clinics for ${doctorName}`}
        anchorRef={root} triggerRef={trigger} onClose={close}>
        {names.map(name => {
          const practice = doctor?.practiceLocations?.find(location => location.hospital === name);
          const practiceDoctor = doctor ? { ...withSelectedDoctorHospital(doctor, [name]), ...practice } : null;
          const distance = practice?.distanceKm ?? getDesign16HospitalPreview(name)?.distanceKm;
          const modes = (["hospital", "video"] as const).filter(mode => practiceDoctor?.modes[mode] === true);
          return <HospitalLocationOption key={name} name={name} selected={name === hospital}
            nearest={name === nearestHospital} distanceKm={distance} onSelect={() => {
              onChange(name);
              afterSelection(name !== hospital, () => {
                close();
                trigger.current?.focus({ preventScroll: true });
              });
            }}>
            {practiceDoctor && modes.map(mode => <NextAvailableSlot key={mode} mode={mode}
              slot={getDesign20Availability(practiceDoctor, mode, selectedDate, "any", new Date(now))}
              emptyLabel={selectedDate ? "No slots on this date" : "No upcoming slots"} />)}
          </HospitalLocationOption>;
        })}
      </HospitalLocationMenu>}</AnimatePresence>
    </div>
  );
}
