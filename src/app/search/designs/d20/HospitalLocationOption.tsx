"use client";

import SelectionTick from "@/components/ui/SelectionTick";
import { Children, useId, type ReactNode } from "react";
import { MapPin, Stethoscope } from "lucide-react";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import card from "./DefaultDoctorCard.module.css";
import styles from "./HospitalLocationOption.module.css";

export function BookingPickerOption({ name, selected, nearest, distanceKm, onSelect, children, kind = "hospital" }: {
  kind?: "hospital" | "speciality";
  name: string;
  selected: boolean;
  nearest?: boolean;
  distanceKm?: number;
  onSelect: () => void;
  children?: ReactNode;
}) {
  const id = useId();
  const isHospital = kind === "hospital";
  const Icon = isHospital ? MapPin : Stethoscope;
  const travel = isHospital && <span className={styles.travel} id={`${id}-meta`}>
    <HospitalDirections className={styles.directions} location={name} distanceKm={distanceKm} />
    {nearest && <span className={styles.nearest} data-nearest-hospital>Nearest</span>}
  </span>;
  const hasSlots = Children.toArray(children).length > 0;
  return <li><div className={`${card.locationOption} ${styles.option}`} data-kind={kind} data-selected={selected} data-has-slots={hasSlots || undefined}>
    <button className={styles.select} type="button" aria-pressed={selected} aria-label={name}
      aria-describedby={!isHospital ? undefined : hasSlots ? `${id}-meta ${id}-slots` : `${id}-meta`} onClick={onSelect} />
    <span className={`${card.locationMarker} ${styles.marker}`} aria-hidden><Icon size={20} /></span>
    <span className={`${card.locationCopy} ${styles.copy}`}>
      <span className={styles.name}>{name}</span>{isHospital && <>{" "}{travel}</>}
    </span>
    <span className={`${card.locationCheck} ${styles.check}`} aria-hidden><SelectionTick selected={selected} /></span>
    {hasSlots && <span className={`${card.locationAvailability} ${styles.slots}`} id={`${id}-slots`}><span className={card.srOnly}>Next available at </span>{children}</span>}
  </div></li>;
}

export default BookingPickerOption;
