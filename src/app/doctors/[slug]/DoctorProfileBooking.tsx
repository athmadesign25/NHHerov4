"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import ExpandingDoctorBooking from "@/features/booking/designA/ExpandingDoctorBooking";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import { design20RequestedSelection } from "@/features/booking/design20/model";
import BookingAvatar from "@/features/booking/shared/BookingAvatar";
import { getDesign20BookingDoctor } from "@/features/search/design20Directory";
import { doctorListingParams } from "@/features/search/doctorListingNavigation";
import type { ConsultationMode, DoctorListingItem } from "@/features/search/doctorListing";
import { duration, ease } from "@/lib/motion";
import { bookingButtonOrigin, type BookingButtonOrigin } from "@/features/booking/designA/sourceReveal";
import { finishProfileBookingEntry, type ProfileOpenRequest } from "./useProfileBookingEntry";
import useProfileDockReveal from "./useProfileDockReveal";
import DoctorProfileCallMenu from "./DoctorProfileCallMenu";
import styles from "./DoctorProfileBooking.module.css";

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
  const reveal = useProfileDockReveal(dock);
  const hidden = reveal?.visible === false;
  const reduced = useReducedMotion();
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
    <aside ref={dock} className={styles.dock} data-reveal={reveal ? (hidden ? "hidden" : "visible") : "pending"} data-profile-booking data-expanded={false} data-started={false} data-bookable={available} data-tone={tone}
      aria-label={`Book an appointment with ${doctor.name}`} inert={expanded || hidden || undefined} aria-hidden={expanded || hidden || undefined}>
      <motion.div key={reveal ? "measured" : "pending"} className={styles.animatedSurface} initial={false}
        animate={reveal ? { y: hidden ? "140%" : "0%", scale: hidden ? 0.96 : 1, opacity: hidden ? 0 : 1 } : undefined}
        transition={{ duration: reduced || !reveal?.animate ? 0 : hidden ? duration.moderate : duration.slow, ease: hidden ? ease.standard : ease.out }}>
        <span className={styles.bookingAccent} aria-hidden="true">
          <span className={styles.accentGlow}><span className={styles.accentTrack} /></span>
          <span className={styles.accentStroke}><span className={styles.accentTrack} /></span>
        </span>
        <div className={styles.surface}>
          <div className={styles.summary} data-appointment-summary>
            <div className={styles.doctorIdentity}>
              <BookingAvatar src={doctor.img} name={doctor.name} kind="doctor" />
              <div className={styles.identityText}>
                <strong>{doctor.name}</strong>
                {doctor.speciality && <span>{doctor.speciality}</span>}
              </div>
            </div>
            <div className={styles.actionGroup}>
              {available && <CallAction />}
              {available ? <button ref={action} data-book-doctor type="button" className={styles.primary} onClick={event => open(undefined, bookingButtonOrigin(event.currentTarget))} aria-haspopup="dialog">Book appointment</button>
                : <a href="tel:08067506836" className={styles.primary}>Contact hospital</a>}
            </div>
          </div>
        </div>
      </motion.div>
    </aside>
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
