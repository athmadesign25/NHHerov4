"use client";

import React, { useState } from "react";
import PatientEnquiryModal from "@/components/ui/PatientEnquiryModal";
import CallIcon from "@/components/ui/icons/CallIcon";
import styles from "./ContactCareSidebarCard.module.css";

interface ContactCareSidebarCardProps {
  phone?: string;
  displayPhone?: string;
  title?: string;
  subtitle?: string;
  theme?: "white" | "dark" | "dynamic";
  /** Optional context passed to the enquiry form (e.g. procedure, disease, or hospital name). */
  enquiryContext?: string;
  /** Optional override for the sidebar enquiry micro-copy. */
  enquirySubtext?: string;
  /** Optional CTA label for the sidebar enquiry button. */
  enquiryLabel?: string;
  /** Pass true to hide the enquiry CTA if a page manages enquiries elsewhere. */
  hideEnquiry?: boolean;
  /** Optional external click handler if the parent page controls the modal. */
  onOpenEnquiry?: () => void;
}

export default function ContactCareSidebarCard({
  phone = "18003090309",
  displayPhone = "1800 309 0309",
  title = "24×7 Care Helpline",
  subtitle = "Toll-free doctor appointment & triage",
  theme = "white",
  enquiryContext,
  enquirySubtext = "Unsure where to start or an international patient?",
  enquiryLabel = "Request a Call Back",
  hideEnquiry = false,
  onOpenEnquiry,
}: ContactCareSidebarCardProps) {
  const [internalOpen, setInternalOpen] = useState(false);

  const themeClass =
    theme === "dynamic"
      ? styles.helplineDynamic
      : theme === "dark"
      ? styles.helplineDark
      : styles.helplineWhite;

  const handleEnquiryClick = () => {
    if (onOpenEnquiry) onOpenEnquiry();
    else setInternalOpen(true);
  };

  return (
    <>
      <div
        className={`${styles.helplineSection} ${themeClass}`}
        role="complementary"
        aria-label="Narayana Health Care Helpline"
      >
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

        {!hideEnquiry && (
          <div className={styles.enquiryBlock}>
            <p className={styles.enquirySubtext}>{enquirySubtext}</p>
            <button
              type="button"
              className={styles.enquiryBtn}
              onClick={handleEnquiryClick}
            >
              {enquiryLabel}
            </button>
          </div>
        )}
      </div>

      {!hideEnquiry && !onOpenEnquiry && (
        <PatientEnquiryModal
          isOpen={internalOpen}
          onClose={() => setInternalOpen(false)}
          contextTitle={enquiryContext}
        />
      )}
    </>
  );
}
