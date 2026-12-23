"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Building2, ChevronRight, MapPin, X } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import useSelectionDismiss from "@/components/ui/useSelectionDismiss";
import SelectionTick from "@/components/ui/SelectionTick";
import type { ConsultationMode } from "@/features/search/doctorListing";
import { getDesign16HospitalPreview } from "@/features/search/design16HospitalPreview";
import { DoctorConsultationToggle } from "@/app/search/doctors/DoctorListingControls";
import type { SavedPatient } from "../design14/patients";
import { design17PatientAvatar } from "../design17/patients";
import BookingAvatar from "../shared/BookingAvatar";
import AppointmentPatientRow from "../components/AppointmentPatientRow";
import memberStyles from "../design20/summary5/MemberSelection.module.css";
import styles from "./SpecialtyStepCard.module.css";

interface LocationOption {
  name: string;
  city?: string;
}

interface Props {
  doctorName: string;
  specialty?: string;
  locations: readonly LocationOption[];
  selected?: string;
  mode: ConsultationMode;
  availableModes?: readonly ConsultationMode[];
  onModeChange: (mode: ConsultationMode) => void;
  member?: SavedPatient;
  onMemberChange?: () => void;
  onChangeSpecialty?: () => void;
  headingId: string;
  busy?: boolean;
  onSelect: (hospital: string) => void;
  onBack?: () => void;
  onClose: () => void;
}

export default function LocationStepCard({
  doctorName,
  specialty,
  locations,
  selected,
  mode,
  availableModes,
  onModeChange,
  member,
  onMemberChange,
  onChangeSpecialty,
  headingId,
  busy = false,
  onSelect,
  onBack,
  onClose,
}: Props) {
  const [chosen, setChosen] = useState<string | null>(null);
  const afterSelection = useSelectionDismiss(true);
  const reduced = useReducedMotion();

  const handleChoose = (hospital: string) => {
    if (busy || chosen) return;
    setChosen(hospital);
    afterSelection(hospital !== selected, () => {
      onSelect(hospital);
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
                aria-label="Back"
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
          aria-label="Close hospital and clinic selection"
          disabled={busy}
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </button>
      </header>

      <div className={styles.body}>
        {/* Consultation Mode Switcher: switching to Video skips location picker straight to slots */}
        <div className={styles.modeWrap}>
          <DoctorConsultationToggle
            mode={mode}
            onModeChange={onModeChange}
            availableModes={availableModes}
            iconVariant="availability"
          />
        </div>

        {/* Optional breadcrumb pill back to Specialty step */}
        {onChangeSpecialty && specialty && (
          <button
            type="button"
            className={styles.backStepBtn}
            disabled={busy}
            onClick={onChangeSpecialty}
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{specialty} · Change specialty</span>
          </button>
        )}

        <div className={styles.prompt}>
          <h2 tabIndex={-1} id={headingId} className={styles.heading}>
            Which hospital or clinic would you prefer?
          </h2>
          <p className={styles.subtitle}>
            {doctorName} consults across multiple locations. Select one to view available hospital visit slots.
          </p>
        </div>

        <div
          className={`${memberStyles.members} ${styles.list}`}
          role="group"
          aria-label="Choose a hospital or clinic"
        >
          {locations.map((loc) => {
            const isSelected = activeName === loc.name;
            const isClinic = /\bclinic\b/i.test(loc.name);
            const Icon = isClinic ? MapPin : Building2;
            const preview = getDesign16HospitalPreview(loc.name);
            const distanceText =
              preview?.distanceKm !== undefined ? `${preview.distanceKm} km away` : undefined;
            const subtext = [isClinic ? "Clinic" : "Hospital", loc.city, distanceText]
              .filter(Boolean)
              .join(" · ");

            return (
              <button
                key={loc.name}
                type="button"
                className={`${memberStyles.member} ${styles.row}`}
                data-selected={isSelected || undefined}
                aria-pressed={isSelected}
                disabled={busy}
                onClick={() => handleChoose(loc.name)}
              >
                <span className={memberStyles.memberIdentity}>
                  <span className={memberStyles.addIcon} aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <span className={memberStyles.memberCopy}>
                    <strong>{loc.name}</strong>
                    <small>{subtext}</small>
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
