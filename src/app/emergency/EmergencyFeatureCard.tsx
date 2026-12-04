"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion, type MotionProps } from "framer-motion";
import styles from "./EmergencyPage.module.css";

interface Props {
  as?: "section" | "div";
  id?: string;
  titleId: string;
  title: ReactNode;
  image: string;
  imageAlt: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  copyClassName?: string;
  leadClassName?: string;
  copyMotion?: MotionProps;
  appearance?: "light" | "immersive";
}

/** Shared emergency intro, with a continuous photograph and glass for immersive cards. */
export default function EmergencyFeatureCard({ as: Element = "div", id, titleId, title, image, imageAlt,
  children, footer, className = "", copyClassName = "", leadClassName = "", copyMotion, appearance = "light" }: Props) {
  const immersive = appearance === "immersive";
  const photo = <Image src={image} alt={imageAlt} fill sizes={immersive ? "(max-width: 768px) 100vw, 60vw" : "(max-width: 768px) 100vw, 50vw"} className={styles.overviewPhoto} />;
  const media = <div className={styles.overviewMedia}>
    {immersive ? <>
      <Image src={image} alt="" fill sizes="100vw" className={styles.overviewAmbient} aria-hidden="true" />
      <div className={styles.overviewSubject}>{photo}</div>
    </> : photo}
    <div className={styles.overviewShade} aria-hidden="true" />
  </div>;
  return <Element id={id} aria-labelledby={titleId} data-emergency-feature data-nav-theme={immersive ? "dark" : undefined}
    className={`${styles.overviewHero} ${styles.overviewIntro} ${styles.overviewFeature} ${immersive ? styles.immersiveFeature : ""} ${className}`}>
    {immersive && media}
    <div className={`${styles.overviewLead} ${leadClassName}`}>
      {!immersive && media}
      <motion.div {...copyMotion} className={`${styles.overviewCopy} ${copyClassName}`}>
        <h2 id={titleId} className={styles.sectionTitle}>{title}</h2>
        {children}
      </motion.div>
    </div>
    {footer}
  </Element>;
}
