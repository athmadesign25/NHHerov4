"use client";

import Link from "next/link";
import { useRef } from "react";
import { X } from "lucide-react";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import banner from "@/components/ui/ClinicalAtAGlanceCard.module.css";
import styles from "./CaseReferral.module.css";

export default function CaseReferral({ team, bookingHref }: { team: string; bookingHref: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <aside className={`${banner.actionStripContainer} ${styles.banner}`} aria-label="Referrals and appointments">
        <div className={banner.labelGroup}>
          <strong className={banner.bannerTitle}>Clinical Care</strong>
          <span className={banner.stripDivider} aria-hidden="true">•</span>
          <p className={banner.stripText}>Discuss a referral or book a consultation with our {team.toLowerCase()}.</p>
        </div>
        <div className={`${banner.buttonGroup} ${styles.actions}`}>
          <button type="button" className={styles.refer} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>Refer a Patient</button>
          <Link className={styles.book} href={bookingHref}>Book Appointment</Link>
        </div>
      </aside>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="referral-title" data-lenis-prevent>
        <div className={styles.header}>
          <h2 id="referral-title">Refer a patient</h2>
          <button type="button" aria-label="Close referral information" onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button>
        </div>
        <p>Call the care helpline and ask to speak with the {team.toLowerCase()} about a referral. The team can explain how to share reports securely with the patient’s permission.</p>
        <ContactCareSidebarCard subtitle="Call for help arranging a referral" />
      </dialog>
    </>
  );
}
