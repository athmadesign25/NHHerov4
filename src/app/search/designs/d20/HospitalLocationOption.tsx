"use client";

import { useId, type ReactNode } from "react";
import { Check, MapPin } from "lucide-react";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import card from "./DefaultDoctorCard.module.css";
import styles from "./HospitalLocationOption.module.css";

export default function HospitalLocationOption({ name, selected, nearest, distanceKm, onSelect, children }: {
  name: string;
  selected: boolean;
  nearest: boolean;
  distanceKm?: number;
  onSelect: () => void;
  children: ReactNode;
}) {
  const id = useId();
  return <li><div className={`${card.locationOption} ${styles.option}`} data-selected={selected}>
    <button className={styles.select} type="button" aria-pressed={selected} aria-labelledby={`${id}-name`}
      aria-describedby={`${id}-meta ${id}-slots`} onClick={onSelect} />
    <span className={card.locationMarker} aria-hidden><MapPin size={20} /></span>
    <span className={card.locationCopy}>
      <span id={`${id}-name`}><ClinicLocationName location={name} /></span>
      <span className={styles.meta} id={`${id}-meta`}>
        <HospitalDirections className={styles.directions} location={name} distanceKm={distanceKm} />
        {nearest && <span className={styles.nearest} data-nearest-hospital>Nearest</span>}
      </span>
    </span>
    <span className={`${card.locationCheck} ${styles.check}`} aria-hidden>{selected && <Check size={12} strokeWidth={3} />}</span>
    <span className={card.locationAvailability} id={`${id}-slots`}><span className={card.srOnly}>Next available at </span>{children}</span>
  </div></li>;
}
