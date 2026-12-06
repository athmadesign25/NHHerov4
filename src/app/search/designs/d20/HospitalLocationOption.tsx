"use client";

import SelectionTick from "@/components/ui/SelectionTick";
import { Children, useId, type ReactNode } from "react";
import { MapPin } from "lucide-react";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import { useDoctorDetailsSheet } from "./DoctorDetailsSheet";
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
  const mobile = useDoctorDetailsSheet();
  const travel = <span className={styles.travel} id={`${id}-meta`}><HospitalDirections className={styles.directions} location={name} distanceKm={distanceKm} /></span>;
  const hasSlots = Children.toArray(children).length > 0;
  return <li><div className={`${card.locationOption} ${styles.option}`} data-selected={selected} data-has-slots={hasSlots || undefined}>
    <button className={styles.select} type="button" aria-pressed={selected} aria-label={name}
      aria-describedby={hasSlots ? `${id}-meta ${id}-slots` : `${id}-meta`} onClick={onSelect} />
    <span className={`${card.locationMarker} ${styles.marker}`} aria-hidden><MapPin size={20} /></span>
    <span className={`${card.locationCopy} ${styles.copy}`}>
      <span className={styles.name}>{mobile ? <ClinicLocationName location={name} directions={travel} /> : name}</span>
      {nearest && <span className={styles.nearest} data-nearest-hospital>Nearest</span>}
    </span>
    {!mobile && travel}
    <span className={`${card.locationCheck} ${styles.check}`} aria-hidden><SelectionTick selected={selected} /></span>
    {hasSlots && <span className={`${card.locationAvailability} ${styles.slots}`} id={`${id}-slots`}><span className={card.srOnly}>Next available at </span>{children}</span>}
  </div></li>;
}
