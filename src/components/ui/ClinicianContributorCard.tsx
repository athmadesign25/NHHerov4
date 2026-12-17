"use client";

import Image from "next/image";
import { doctorCardBookingHref } from "@/features/search/doctorCardProfile";
import Link from "next/link";
import styles from "./ClinicianContributorCard.module.css";

interface Props {
  name: string;
  speciality: string;
  experience: string;
  hospital: string;
  image: string;
  index: number;
}

export default function ClinicianContributorCard({ name, speciality, experience, hospital, image }: Props) {
  return (
    <article className={styles.card}>
      <Image src={image} alt="" fill sizes="(max-width: 768px) 76vw, (max-width: 1100px) 50vw, 25vw" className={styles.photo} loading="eager" />
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.content}>
        <div className={styles.details}>
          <h3 className={styles.name} title={name}>{name}</h3>
          <div className={styles.speciality}>{speciality}</div>
          <div className={styles.experience}>{experience}</div>
          <div className={styles.hospital} title={hospital}>{hospital}</div>
        </div>
        <Link href={doctorCardBookingHref({ name, speciality, hospital })} className={styles.consult} aria-label={`Book — ${name}`}>Book</Link>
      </div>
    </article>
  );
}
