"use client";

import { getAppointmentFee } from "@/features/booking/executiveSlots";
import { useEffect, useId, useLayoutEffect, useMemo, useState, useSyncExternalStore, type RefObject } from "react";
import BookingAccessDialogs from "@/features/booking/components/BookingAccessDialogs";
import { getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import AppointmentBookingPanel from "@/features/booking/components/AppointmentBookingPanel";
import AppointmentSlotDialog from "@/features/booking/components/AppointmentSlotDialog";
import { useAppointmentSheetViewport } from "@/features/booking/components/useMobileBookingSheet";
import useDesign20Booking from "@/features/booking/design20/useDesign20Booking";
import MemberSelection from "@/features/booking/design20/summary5/MemberSelection";
import { bookingSpecialties, specialtyPractices } from "@/features/booking/design20/specialtyPractices";
import { appointmentPricing } from "@/features/booking/design17/pricing";
import type { BookingDoctorSummary } from "@/features/booking/types";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import { acquireBookingHistoryLease } from "./bookingHistoryLease";
import SpecialtyStepCard from "./SpecialtyStepCard";
import LocationStepCard from "./LocationStepCard";

import type { BookingButtonOrigin } from "./sourceReveal";

interface Props {
  buttonOrigin?: BookingButtonOrigin;
  sourceCardRef?: RefObject<HTMLDivElement | null>;
  returnFocusRef?: RefObject<HTMLElement | null>;
  doctor: BookingDoctorSummary;
  initialSelection: AppointmentSelection;
  entryHospital?: string;
  returnTo: string;
  resume?: boolean;
  /** Keep the originating profile as the Back destination without changing the flow. */
  preserveEntry?: boolean;
  /** V2 preview: keep persistent DoctorPortrait + step through Member -> Specialty -> Hospital/Clinic -> Slots. */
  compactSpecialtyStep?: boolean;
  onClose: () => void;
  onSelectionChange?: (selection: AppointmentSelection) => void;
}

const subscribe = () => () => undefined;
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Design A changes only the presentation. Listing booking/history still use the existing flow. */
export default function ExpandingDoctorBooking(props: Props) {
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  return mounted ? <ExpandedBooking {...props} /> : null;
}

function ExpandedBooking({
  doctor,
  entryHospital,
  initialSelection,
  returnTo,
  resume,
  preserveEntry,
  compactSpecialtyStep = false,
  onClose,
  onSelectionChange,
  sourceCardRef,
  buttonOrigin,
  returnFocusRef,
}: Props) {
  const flow = useDesign20Booking(doctor, { initialSelection, returnTo, inline: true, resume, preserveEntry, onCancelBooking: onClose });
  const { draft } = flow;
  const mobile = useAppointmentSheetViewport();
  const id = useId();
  const [glowReplay, setGlowReplay] = useState(0);
  const [locationConfirmed, setLocationConfirmed] = useState(() => Boolean(resume && initialSelection.hospitalConfirmed));

  const practices = specialtyPractices(doctor.id);
  const specialtyOptions = useMemo(() => {
    const names = practices
      ? Object.keys(practices)
      : bookingSpecialties(doctor.id).length > 1
        ? [...bookingSpecialties(doctor.id)]
        : doctor.speciality
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean);
    return [...new Set(names)].map((name) => {
      const hospitals = practices?.[name];
      const subtitle = hospitals?.length
        ? hospitals.length === 1
          ? hospitals[0]
          : `${hospitals[0]} · +${hospitals.length - 1} more`
        : undefined;
      return { name, subtitle };
    });
  }, [practices, doctor.id, doctor.speciality]);

  // Eligible hospital/clinic locations for the chosen specialty (or all doctor locations when single-specialty)
  const eligibleLocations = useMemo(() => {
    const allLocations = doctor.locations?.length
      ? doctor.locations
      : [{ name: doctor.hospital, city: doctor.city }];
    if (practices && draft.selection.specialty && Object.hasOwn(practices, draft.selection.specialty)) {
      const allowed = practices[draft.selection.specialty];
      const filtered = allowed.map((name) => {
        const match = allLocations.find((loc) => loc.name === name);
        return match ?? { name, city: doctor.city };
      });
      return filtered.length ? filtered : allLocations;
    }
    return allLocations;
  }, [doctor.locations, doctor.hospital, doctor.city, practices, draft.selection.specialty]);

  const hasMultipleSpecialties = specialtyOptions.length > 1;
  const hasMultipleLocations = eligibleLocations.length > 1;

  const choosingMember = !mobile && flow.loaded && flow.isUserLoggedIn && flow.memberPickerOpen;
  const waitingForMobileMember = mobile && flow.loaded && flow.isUserLoggedIn && flow.memberPickerOpen;
  const choosingSpecialty =
    compactSpecialtyStep &&
    flow.loaded &&
    !choosingMember &&
    !waitingForMobileMember &&
    hasMultipleSpecialties &&
    !draft.selection.specialty;
  const choosingLocation =
    compactSpecialtyStep &&
    flow.loaded &&
    !choosingMember &&
    !waitingForMobileMember &&
    !choosingSpecialty &&
    draft.selection.mode === "hospital" &&
    hasMultipleLocations &&
    !locationConfirmed;

  const dismiss = choosingMember ? flow.dismissMemberSelection ?? onClose : onClose;
  const selectedDoctor = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: draft.selection.hospital }));
  const availableModes = (["hospital", "video"] as const).filter((mode) =>
    selectedDoctor ? selectedDoctor.modes[mode] === true : true
  );
  const activeMember =
    flow.isUserLoggedIn && draft.memberSelectionComplete
      ? draft.patients.find((entry) => entry.id === draft.selectedPatientId)
      : undefined;
  const pricing = appointmentPricing(getAppointmentFee(selectedDoctor?.fee ?? doctor.fee, draft.selection), draft.discountCode);

  useLayoutEffect(() => acquireBookingHistoryLease(), []);
  useEffect(() => { if (flow.loaded) onSelectionChange?.(draft.selection); }, [flow.loaded, draft.selection, onSelectionChange]);

  const handleSelectSpecialty = (specialty: string) => {
    const eligibleHospitals = practices?.[specialty];
    const nextHospital =
      eligibleHospitals && eligibleHospitals.length > 0
        ? eligibleHospitals.includes(draft.selection.hospital)
          ? draft.selection.hospital
          : eligibleHospitals[0]
        : draft.selection.hospital;
    const nextLocationCount = eligibleHospitals ? eligibleHospitals.length : (doctor.locations?.length ?? 1);
    setLocationConfirmed(draft.selection.mode === "video" || nextLocationCount <= 1);
    flow.selectTime({
      ...draft.selection,
      specialty,
      hospital: nextHospital,
      hospitalConfirmed: nextLocationCount <= 1 ? true : undefined,
      time: "",
    });
  };

  const handleSelectLocation = (hospital: string) => {
    setLocationConfirmed(true);
    flow.selectTime({
      ...draft.selection,
      hospital,
      hospitalConfirmed: true,
      time: "",
    });
  };

  const handleModeChange = (nextMode: "hospital" | "video") => {
    if (nextMode === "video") {
      setLocationConfirmed(true);
    } else if (hasMultipleLocations) {
      setLocationConfirmed(false);
    }
    flow.selectTime({
      ...draft.selection,
      mode: nextMode,
      time: "",
    });
  };

  const memberStepContent = choosingMember ? (
    <MemberSelection
      inline
      returnsToSlots
      flow={flow}
      headingId={`${id}-heading`}
      onClose={dismiss}
      selectedId={draft.memberSelectionComplete ? draft.selectedPatientId : null}
      onContinue={(_, message) => {
        if (!compactSpecialtyStep) setGlowReplay((replay) => replay + 1);
        flow.finishMemberSelection(message);
      }}
    />
  ) : choosingSpecialty ? (
    <SpecialtyStepCard
      doctorName={doctor.name}
      options={specialtyOptions}
      selected={draft.selection.specialty}
      mode={draft.selection.mode}
      availableModes={availableModes.length ? availableModes : undefined}
      onModeChange={handleModeChange}
      member={activeMember}
      onMemberChange={flow.isUserLoggedIn ? () => flow.openMemberSelection("change-member") : undefined}
      headingId={`${id}-heading`}
      busy={flow.busy}
      onSelect={handleSelectSpecialty}
      onBack={flow.isUserLoggedIn ? () => flow.openMemberSelection("change-member") : undefined}
      onClose={onClose}
    />
  ) : choosingLocation ? (
    <LocationStepCard
      doctorName={doctor.name}
      specialty={draft.selection.specialty}
      locations={eligibleLocations}
      selected={draft.selection.hospitalConfirmed ? draft.selection.hospital : undefined}
      mode={draft.selection.mode}
      availableModes={availableModes.length ? availableModes : undefined}
      onModeChange={handleModeChange}
      member={activeMember}
      onMemberChange={flow.isUserLoggedIn ? () => flow.openMemberSelection("change-member") : undefined}
      onChangeSpecialty={
        hasMultipleSpecialties
          ? () => {
              setLocationConfirmed(false);
              flow.selectTime({ ...draft.selection, specialty: undefined, time: "" });
            }
          : undefined
      }
      headingId={`${id}-heading`}
      busy={flow.busy}
      onSelect={handleSelectLocation}
      onBack={
        hasMultipleSpecialties
          ? () => {
              setLocationConfirmed(false);
              flow.selectTime({ ...draft.selection, specialty: undefined, time: "" });
            }
          : flow.isUserLoggedIn
            ? () => flow.openMemberSelection("change-member")
            : undefined
      }
      onClose={onClose}
    />
  ) : null;

  const stepKey = choosingMember
    ? "member"
    : choosingSpecialty
      ? "specialty"
      : choosingLocation
        ? "location"
        : "slots";

  const panel = <AppointmentBookingPanel id={id} entryHospital={entryHospital}
    keepPortraitFrame={compactSpecialtyStep}
    memberStep={memberStepContent ? { content: memberStepContent, stepKey } : undefined}
    member={activeMember}
    memberFeedback={flow.memberFeedback} onMemberChange={() => flow.openMemberSelection("change-member")}
    inMobileSheet={mobile} showDoctorImage doctor={doctor} selection={draft.selection} now={flow.now} loaded={flow.loaded} notice={flow.notice}
    needsReplacementTime={draft.needsReplacementTime}
    autoSelectFirst={flow.loaded && flow.phase === "slots" && !choosingSpecialty && !choosingLocation && !flow.busy && !flow.expired}
    onChange={flow.selectTime} price={pricing.total} busy={flow.busy}
    disabled={!flow.loaded || !draft.selection.time || flow.busy || flow.expired}
    onContinue={flow.continueBooking} onClose={onClose} closeLabel="Back to doctor details" />;
  if (!flow.loaded) return null;

  return <BookingAccessDialogs flow={flow} inlineMembers={!mobile}>{covered =>
    <AppointmentSlotDialog changingMember={flow.phase === "change-member"} mobile={mobile} doctorId={doctor.id} labelledBy={`${id}-heading`}
      onClose={dismiss} suspended={covered} showingMembers={choosingMember && !compactSpecialtyStep}
      glowReplay={glowReplay} buttonOrigin={buttonOrigin} sourceCardRef={sourceCardRef} returnFocusRef={returnFocusRef}>
      {panel}
    </AppointmentSlotDialog>
  }</BookingAccessDialogs>;
}
