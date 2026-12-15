"use client";

import React from "react";

import styles from "./ContactCareSidebarCard.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";

interface ContactCareSidebarCardProps {
  phone?: string;
  displayPhone?: string;
  title?: string;
  subtitle?: string;
  theme?: "white" | "dark" | "dynamic";
}

export default function ContactCareSidebarCard({
  phone = "18003090309",
  displayPhone = "1800 309 0309",
  title = "24×7 Care Helpline",
  subtitle = "Toll-free doctor appointment & triage",
  theme = "white",
}: ContactCareSidebarCardProps) {
  const themeClass =
    theme === "dynamic"
      ? styles.helplineDynamic
      : theme === "dark"
      ? styles.helplineDark
      : styles.helplineWhite;

  return (
    <div className={`${styles.helplineSection} ${themeClass}`} role="complementary" aria-label="Narayana Health Care Helpline">
      <span className={styles.helplineEyebrow}>{title}</span>
      <a
        href={`tel:${phone}`}
        className={styles.helplinePhoneLink}
        title={`Call ${displayPhone}`}
        aria-label={`Call ${title} at ${displayPhone}`}
      >
        <CallIcon size={13} className={styles.phoneIcon} />
        <span>{displayPhone}</span>
      </a>
      {subtitle && <span className={styles.helplineSubtext}>{subtitle}</span>}
    </div>
  );
}
