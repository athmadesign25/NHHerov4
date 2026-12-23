"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ChevronRight, Stethoscope, X } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import useSelectionDismiss from "@/components/ui/useSelectionDismiss";
import SelectionTick from "@/components/ui/SelectionTick";
import type { ConsultationMode } from "@/features/search/doctorListing";
import { DoctorConsultationToggle } from "@/app/search/doctors/DoctorListingControls";
import type { SavedPatient } from "../design14/patients";
import { design17PatientAvatar } from "../design17/patients";
import BookingAvatar from "../shared/BookingAvatar";
import AppointmentPatientRow from "../components/AppointmentPatientRow";
import memberStyles from "../design20/summary5/MemberSelection.module.css";
import styles from "./SpecialtyStepCard.module.css";

interface SpecialtyOption {
  name: string;
  subtitle?: string;
}

interface Props {
  doctorName: string;
  options: readonly SpecialtyOption[];
  selected?: string;
  mode: ConsultationMode;
  availableModes?: readonly ConsultationMode[];
  onModeChange: (mode: ConsultationMode) => void;
  member?: SavedPatient;
  onMemberChange?: () => void;
  headingId: string;
  busy?: boolean;
  onSelect: (specialty: string) => void;
  onBack?: () => void;
  onClose: () => void;
}

export default function SpecialtyStepCard({
  doctorName,
  options,
  selected,
  mode,
  availableModes,
  onModeChange,
  member,
  onMemberChange,
  headingId,
  busy = false,
  onSelect,
  onBack,
  onClose,
}: Props) {
  const [chosen, setChosen] = useState<string | null>(null);
  const afterSelection = useSelectionDismiss(true);
  const reduced = useReducedMotion();

  const handleChoose = (name: string) => {
    if (busy || chosen) return;
    setChosen(name);
    afterSelection(name !== selected, () => {
      onSelect(name);
    });
  };

  const activeName = chosen ?? selected;

  return (
    <motion.section
      className={styles.root}
      aria-labelledby={headingId}
      data-appointment-specialty-step="v2"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? 0 : duration.base, ease: ease.out }}
    >
      {/* Top Bar: Member identity (if logged in) OR Step Back + Close */}
      <header className={styles.topHeader} data-booking-header="modal">
        {member ? (
          <div className={styles.memberBar} role="group" aria-label="Selected booking member">
            <BookingAvatar src={design17PatientAvatar(member)} name={member.patient.name} colorfulInitials />
            <AppointmentPatientRow
              changeLabel="Change member"
              inHeader
              patient={member.patient}
              busy={busy}
              onChange={onMemberChange}
            />
          </div>
        ) : (
          <div className={styles.guestTitleRow}>
            {onBack && (
              <button
                type="button"
                className={memberStyles.back}
                aria-label="Back to member selection"
                disabled={busy}
                onClick={onBack}
              >
                <ArrowLeft className={memberStyles.headerIcon} aria-hidden="true" />
              </button>
            )}
            <span className={styles.guestEyebrow}>Consultation setup</span>
          </div>
        )}
        <button
          type="button"
          className={memberStyles.close}
          aria-label="Close specialty selection"
          disabled={busy}
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </button>
      </header>

      <div className={styles.body}>
        {/* Consultation Mode Switcher: Hospital visit | Video consultation */}
        <div className={styles.modeWrap}>
          <DoctorConsultationToggle
            mode={mode}
            onModeChange={onModeChange}
            availableModes={availableModes}
            iconVariant="availability"
          />
        </div>

        {/* Clear, unblurred Specialty Prompt */}
        <div className={styles.prompt}>
          <h2 tabIndex={-1} id={headingId} className={styles.heading}>
            Which specialty are you looking for?
          </h2>
          <p className={styles.subtitle}>
            {doctorName} consults across multiple specialties. Select one to view{" "}
            {mode === "video" ? "video consultation" : "hospital visit"} slots.
          </p>
        </div>

        {/* Selectable Specialty Rows */}
        <div
          className={`${memberStyles.members} ${styles.list}`}
          role="group"
          aria-label="Choose a specialty"
        >
          {options.map((option) => {
            const isSelected = activeName === option.name;
            const rowSubtitle =
              mode === "video"
                ? "Video consultation available"
                : option.subtitle || "View available consultation slots";

            return (
              <button
                key={option.name}
                type="button"
                className={`${memberStyles.member} ${styles.row}`}
                data-selected={isSelected || undefined}
                aria-pressed={isSelected}
                disabled={busy}
                onClick={() => handleChoose(option.name)}
              >
                <span className={memberStyles.memberIdentity}>
                  <span className={memberStyles.addIcon} aria-hidden="true">
                    <Stethoscope size={18} />
                  </span>
                  <span className={memberStyles.memberCopy}>
                    <strong>{option.name}</strong>
                    <small>{rowSubtitle}</small>
                  </span>
                </span>
                <span className={memberStyles.check} aria-hidden="true">
                  <SelectionTick selected={isSelected} />
                </span>
                {!isSelected && (
                  <ChevronRight className={memberStyles.chevron} size={20} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
