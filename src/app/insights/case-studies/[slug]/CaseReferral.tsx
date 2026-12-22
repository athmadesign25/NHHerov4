"use client";

import { useRef } from "react";
import { X } from "lucide-react";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import styles from "./CaseReferral.module.css";

interface CaseReferralProps {
  team: string;
  speciality?: string;
  bookingHref: string;
}

export default function CaseReferral({ team, speciality, bookingHref }: CaseReferralProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = speciality
    ? `Refer a patient or consult our ${speciality.toLowerCase()} team`
    : "Refer a patient or book a consultation";

  return (
    <>
      <BlogCtaBanner
        id="consultation"
        noPaddingTop
        title={title}
        subtitle={`Arrange a clinical referral with our ${team.toLowerCase()} or schedule a specialist consultation at Narayana Health.`}
        primaryBtn={{
          text: "Refer a Patient",
          onClick: () => dialog.current?.showModal(),
        }}
        secondaryBtn={{
          href: bookingHref,
          text: "Book an Appointment",
        }}
      />
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="referral-title"
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className={styles.header}>
          <h2 id="referral-title">Refer a patient</h2>
          <button type="button" aria-label="Close referral information" onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" />
          </button>
        </div>
        <p>
          Call the care helpline and ask to speak with the {team.toLowerCase()} about a referral. The team can explain how to share reports securely with the patient’s permission.
        </p>
        <ContactCareSidebarCard subtitle="Call for help arranging a referral" />
      </dialog>
    </>
  );
}
