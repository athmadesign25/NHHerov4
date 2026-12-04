"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import styles from "./ClinicianContributorCard.module.css";

interface Props {
  name: string;
  speciality: string;
  experience: string;
  hospital: string;
  image: string;
  index: number;
}

export default function ClinicianContributorCard({ name, speciality, experience, hospital, image, index }: Props) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.article
      className={styles.card}
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: duration.slow, delay: reduceMotion ? 0 : index * duration.instant, ease: ease.spring }}
    >
      <Image src={image} alt="" fill sizes="(max-width: 768px) 76vw, (max-width: 1100px) 50vw, 25vw" className={styles.photo} />
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.content}>
        <div className={styles.details}>
          <h3 className={styles.name} title={name}>{name}</h3>
          <div className={styles.speciality}>{speciality}</div>
          <div className={styles.experience}>{experience}</div>
          <div className={styles.hospital} title={hospital}>{hospital}</div>
        </div>
        <Link href="/doctors" className={styles.consult} aria-label={`Consult — ${name}`}>Consult</Link>
      </div>
    </motion.article>
  );
}
