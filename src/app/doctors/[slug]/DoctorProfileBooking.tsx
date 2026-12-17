"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import ExpandingDoctorBooking from "@/features/booking/designA/ExpandingDoctorBooking";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import { design20RequestedSelection } from "@/features/booking/design20/model";
import BookingAvatar from "@/features/booking/shared/BookingAvatar";
import { getDesign20BookingDoctor } from "@/features/search/design20Directory";
import { doctorListingParams } from "@/features/search/doctorListingNavigation";
import type { ConsultationMode, DoctorListingItem } from "@/features/search/doctorListing";
import { bookingButtonOrigin, type BookingButtonOrigin } from "@/features/booking/designA/sourceReveal";
import { finishProfileBookingEntry, type ProfileOpenRequest } from "./useProfileBookingEntry";
import ProfileActionDock from "@/components/ui/profile/ProfileActionDock";
import DoctorProfileCallMenu from "./DoctorProfileCallMenu";
import styles from "@/components/ui/profile/ProfileActionDock.module.css";

export interface ProfileBookingRequest { id: number; mode: ConsultationMode; hospital: string }

interface Props { bookingRequest?: ProfileBookingRequest; openRequest?: ProfileOpenRequest; doctor: DoctorListingItem; initialMode: ConsultationMode; date: string; returnTo: string; tone?: "light" | "dark" }

/** The profile FAB is only an entry point into the shared doctor-card booking flow. */
export default function DoctorProfileBooking({ doctor, initialMode, date, returnTo, tone = "light", bookingRequest, openRequest }: Props) {
  const params = useSearchParams();
  const resume = params.get("booking") === doctor.id && params.get("bookingResume") === "1";
  const [locationEntry, setLocationEntry] = useState<ProfileBookingRequest>();
  const [practice, setPractice] = useState<{ context: string; selection: AppointmentSelection }>();
  const context = JSON.stringify([doctor.id, returnTo]);
  const rememberPractice = useCallback((selection: AppointmentSelection) => {
    setPractice(selection.hospitalConfirmed ? { context, selection } : undefined);
  }, [context]);
  const [expanded, setExpanded] = useState(resume);
  const dock = useRef<HTMLElement>(null);
  const [buttonOrigin, setButtonOrigin] = useState<BookingButtonOrigin>();
  const action = useRef<HTMLButtonElement>(null);
  const externalTrigger = useRef<HTMLElement | null>(null);
  const bookingDoctor = getDesign20BookingDoctor(doctor.id);
  const available = !!bookingDoctor && Object.values(doctor.modes).some(Boolean);
  const open = useCallback((location?: ProfileBookingRequest, origin?: BookingButtonOrigin) => {
    setLocationEntry(location);
    const focused = document.activeElement;
    const clicked = origin ?? (location && focused instanceof HTMLButtonElement ? bookingButtonOrigin(focused) : undefined);
    externalTrigger.current = clicked?.button ?? (focused instanceof HTMLElement ? focused : null);
    setButtonOrigin(clicked);
    setExpanded(true);
  }, []);
  useEffect(() => {
    if (bookingRequest && available) open(bookingRequest);
  }, [bookingRequest, available, open]);
  useEffect(() => {
    if (openRequest && available) open(undefined, openRequest.origin);
  }, [openRequest, available, open]);
  const close = () => {
    setExpanded(false);
    finishProfileBookingEntry();
  };
  const restoreFocus = useCallback(() => {
    requestAnimationFrame(() => {
      const trigger = externalTrigger.current;
      const fallback = dock.current?.dataset.reveal === "hidden"
        ? dock.current.closest("[data-doctor-profile]")?.querySelector<HTMLElement>("[data-profile-hero-action] :is(button, a)")
        : action.current;
      const target = trigger?.isConnected && trigger !== document.body && !trigger.closest("[inert]") ? trigger : fallback;
      target?.focus({ preventScroll: true });
      externalTrigger.current = null;
    });
  }, []);
  const [listingPath, listingQuery = ""] = returnTo.split("?");
  const bookingParams = doctorListingParams(listingPath, listingQuery);
  bookingParams.set("mode", locationEntry?.mode ?? initialMode);
  bookingParams.set("hospital", locationEntry?.hospital ?? doctor.hospital);
  if (!locationEntry && practice?.context === context) {
    bookingParams.set("hospital", practice.selection.hospital);
    bookingParams.set("bookingPractice", "1");
    if (practice.selection.specialty) bookingParams.set("bookingSpecialty", practice.selection.specialty);
  }
  if (date) bookingParams.set("date", date);
  if (locationEntry?.mode === "hospital") bookingParams.set("bookingPractice", "1");
  return <>
    <ProfileActionDock dockRef={dock} title={doctor.name} subtitle={doctor.speciality} tone={tone}
      label={`Book an appointment with ${doctor.name}`} inactive={expanded} bookable={available}
      thumbnail={<BookingAvatar src={doctor.img} name={doctor.name} kind="doctor" />}>
      {available && <CallAction />}
      {available ? <button ref={action} data-book-doctor type="button" className={styles.primary} onClick={event => open(undefined, bookingButtonOrigin(event.currentTarget))} aria-haspopup="dialog">Book appointment</button>
        : <a href="tel:08067506836" className={styles.primary}>Contact hospital</a>}
    </ProfileActionDock>
    <AnimatePresence onExitComplete={restoreFocus}>
      {expanded && bookingDoctor && <ExpandingDoctorBooking key={`${doctor.id}-${locationEntry?.id ?? "profile"}`} buttonOrigin={buttonOrigin} returnFocusRef={externalTrigger}
        entryHospital={locationEntry?.mode === "hospital" ? locationEntry.hospital : undefined}
        doctor={bookingDoctor} onSelectionChange={rememberPractice} preserveEntry resume={resume} returnTo={returnTo} onClose={close}
        initialSelection={design20RequestedSelection(bookingDoctor, bookingParams)} />}
    </AnimatePresence>
  </>;
}

/** Mobile: tap to dial. Desktop: hover or click for Call / Show number. */
function CallAction() {
  return <DoctorProfileCallMenu className={styles.callAction} />;
}
