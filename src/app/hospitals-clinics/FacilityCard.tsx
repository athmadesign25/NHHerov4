"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Hospital, MapPin, Stethoscope } from "lucide-react";
import type { DirectoryFacility } from "./facilities";
import styles from "./Directory.module.css";

export default function FacilityCard({ facility, nearby, selectedSpecialities }: { facility: DirectoryFacility; nearby: boolean; selectedSpecialities: readonly string[] }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const params = new URLSearchParams({ hospitals: facility.name, location: facility.city });
  const hasAddress = facility.address !== facility.place;
  const services = [
    ...facility.specialities.filter(name => selectedSpecialities.includes(name)),
    ...facility.specialities.filter(name => !selectedSpecialities.includes(name)),
  ];
  return (
    <article className={styles.card} data-kind={facility.type} data-expanded={expanded || undefined}>
      <Image src={facility.image} alt="" fill sizes="(max-width: 640px) 95vw, (max-width: 1024px) 48vw, 33vw" />
      <div className={styles.tags}>
        <span className={styles.kindTag}>
          {facility.type === "hospital" ? <Hospital size={14} aria-hidden /> : <Stethoscope size={14} aria-hidden />}
          {facility.type}
        </span>
        {nearby && <span className={styles.nearby}><MapPin size={14} /> Nearby</span>}
      </div>
      <div className={styles.content}>
        <h3>{facility.name}</h3>
        <p className={styles.place}>{facility.place}</p>
        <div id={detailsId} className={styles.details}><div>
          {hasAddress && <p>{facility.address}</p>}
          {facility.specialities.length > 0 && <ul>{services.slice(0, 3).map(s => <li key={s}>{s}</li>)}</ul>}
        </div></div>
        <div className={styles.cardFoot}>
          <Link className={styles.action} href={`/book-an-appointment?${params}`} prefetch={false}
            aria-label={`Find a doctor at ${facility.name}`}>
            <span className={styles.restingAction} aria-hidden>Find a doctor</span>
            <span className={styles.bookingAction}>Find a doctor</span>
          </Link>
          {(hasAddress || facility.specialities.length > 0) &&
            <button className={styles.more} aria-controls={detailsId} aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}>{expanded ? "Hide details" : "Details"}</button>}
        </div>
      </div>
    </article>
  );
}
