"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import styles from "./DefaultDoctorCard.module.css";
import { cardLayoutTransition } from "./cardMotion";

export default function SpecialitySummary({ text, profileUrl, nameId, layoutId, animateLayout = true }: {
  text: string;
  profileUrl: string;
  nameId: string;
  layoutId?: string;
  animateLayout?: boolean;
}) {
  const reduced = useReducedMotion();
  return <Link href={profileUrl} className={styles.specialityGroup} aria-describedby={nameId} tabIndex={-1}>
    <motion.span className={styles.speciality} layout={reduced || !animateLayout ? false : "position"} layoutId={layoutId} transition={{ layout: cardLayoutTransition }}>
      {text}
    </motion.span>
  </Link>;
}
