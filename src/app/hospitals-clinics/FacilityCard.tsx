"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Hospital, MapPin, Stethoscope } from "lucide-react";
import type { DirectoryFacility } from "./facilities";
import styles from "./Directory.module.css";

interface FacilityCardProps {
  facility: DirectoryFacility;
  nearby?: boolean;
  selectedSpecialities?: readonly string[];
  callNumber?: string;
  showSpecialities?: boolean;
  eager?: boolean;
}

export default function FacilityCard({ facility, nearby, selectedSpecialities = [], callNumber, showSpecialities = false, eager = false }: FacilityCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [useOriginalPhoto, setUseOriginalPhoto] = useState(false);
  const detailsId = useId();
  const params = new URLSearchParams({ hospitals: facility.name, location: facility.city });
  const services = [
    ...facility.specialities.filter(name => selectedSpecialities.includes(name)),
    ...facility.specialities.filter(name => !selectedSpecialities.includes(name)),
  ];
  return (
    <article className={styles.card} data-kind={facility.type} data-booking-card={callNumber ? true : undefined} data-expanded={showSpecialities || expanded || undefined}>
      <Image
        src={useOriginalPhoto ? facility.image : `/images/hospitals/directory-cards/${facility.id}.webp`}
        alt=""
        fill
        sizes="(max-width: 640px) 95vw, (max-width: 1024px) 48vw, 33vw"
        loading={eager ? "eager" : undefined}
        onError={useOriginalPhoto ? undefined : () => setUseOriginalPhoto(true)}
      />
      <div className={styles.scrim} aria-hidden="true" />
      <div className={styles.content}>
        <div className={styles.tags}>
          <span className={styles.kindTag}>
            {facility.type === "hospital" ? <Hospital size={14} aria-hidden /> : <Stethoscope size={14} aria-hidden />}
            {facility.type}
          </span>
          {nearby && <span className={styles.nearby}><MapPin size={14} /> Nearby</span>}
        </div>
        <h3><Link href={facility.profilePath} prefetch={false}>{facility.name}</Link></h3>
        <div className={styles.placeRow}>
          <p>{facility.place}</p>
          {!showSpecialities && services.length > 0 && <button type="button" className={styles.more} aria-controls={detailsId} aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}>{expanded ? "Hide details" : "Details"}</button>}
        </div>
        <div className={styles.reveal}><div>
          <div id={detailsId} className={styles.details}>
            {services.length > 0 && <ul>{services.slice(0, 3).map(s => <li key={s}>{s}</li>)}</ul>}
          </div>
          <div className={styles.cardFoot}>
            {callNumber ? (
              <a className={styles.doctorLink} href={`tel:${callNumber}`} aria-label={`Call ${facility.name}`}>Call</a>
            ) : (
              <Link className={styles.doctorLink} href={`/book-an-appointment?${params}`} prefetch={false}
                aria-label={`Find a doctor at ${facility.name}`}>Find a doctor</Link>
            )}
            {callNumber ? (
              <Link className={styles.profileLink} href={`/book-an-appointment?${params}`} prefetch={false}
                aria-label={`Book an appointment at ${facility.name}`}>Book Appointment</Link>
            ) : (
              <Link className={styles.profileLink} href={facility.profilePath} prefetch={false}
                aria-label={`View about ${facility.type}: ${facility.name}`}>View about {facility.type}</Link>
            )}
          </div>
        </div></div>
      </div>
    </article>
  );
}
