"use client";

import { Children, useId, type ReactNode } from "react";
import { Check, MapPin } from "lucide-react";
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
  const hasSlots = Children.toArray(children).length > 0;
  return <li><div className={`${card.locationOption} ${styles.option}`} data-selected={selected} data-has-slots={hasSlots || undefined}>
    <button className={styles.select} type="button" aria-pressed={selected} aria-labelledby={`${id}-name`}
      aria-describedby={hasSlots ? `${id}-meta ${id}-slots` : `${id}-meta`} onClick={onSelect} />
    <span className={`${card.locationMarker} ${styles.marker}`} aria-hidden><MapPin size={20} /></span>
    <span className={`${card.locationCopy} ${styles.copy}`}>
      <span id={`${id}-name`} className={styles.name}>{name}</span>
      {nearest && <span className={styles.nearest} data-nearest-hospital>Nearest</span>}
    </span>
    <span className={styles.travel} id={`${id}-meta`}><HospitalDirections className={styles.directions} location={name} distanceKm={distanceKm} /></span>
    <span className={`${card.locationCheck} ${styles.check}`} aria-hidden>{selected && <Check size={12} strokeWidth={3} />}</span>
    {hasSlots && <span className={`${card.locationAvailability} ${styles.slots}`} id={`${id}-slots`}><span className={card.srOnly}>Next available at </span>{children}</span>}
  </div></li>;
}
