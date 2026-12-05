"use client";

import { useCallback, useEffect, useRef, useState, type ComponentProps } from "react";
import { AnimatePresence, LayoutGroup, useReducedMotion } from "framer-motion";
import { getDesign20BookingDoctor } from "@/features/clinical-library/features/search/design20Directory";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import { design20RequestedSelection } from "@/features/booking/design20/model";
import { presentationDoctorName } from "@/features/design-preview/presentationCopy";
import DefaultDoctorCard from "./DefaultDoctorCard";
import styles from "./DoctorCard.module.css";
import { getDesign20CardContent } from "@/features/search/design20CardContent";
import { readListingParams } from "@/features/search/doctorListing";
import { duration } from "@/lib/motion";
import ExpandingDoctorBooking from "@/features/booking/designA/ExpandingDoctorBooking";
import { revealBookingSource } from "@/features/booking/designA/revealBookingSource";
import { acquireBookingHistoryLease } from "@/features/booking/designA/bookingHistoryLease";

type Props = Omit<ComponentProps<typeof DefaultDoctorCard>, "cardDesign"> & {
  cardDesign?: "d17" | "d17-lite" | "d18" | "d19" | "d20";
  active?: boolean;
  onClose?: () => void;
  initialSelection?: AppointmentSelection;
  resume?: boolean;
};

/** The browsing card defines the responsive footprint for every booking state. */
export default function DoctorCard({ active, onClose, initialSelection, resume, onBook, live, ...props }: Props) {
  const sourceRef = useRef<HTMLDivElement>(null);
  const pendingReveal = useRef<AbortController | null>(null);
  const releaseHistory = useRef<(() => void) | null>(null);
  const returnFocusFrame = useRef(0);
  const reducedMotion = Boolean(useReducedMotion());
  const [remembered, setRemembered] = useState<{ context: string; selection: AppointmentSelection } | null>(null);
  const contextParams = new URLSearchParams(props.listingReturnTo?.split("?")[1] ?? "");
  const selectionContext = JSON.stringify([props.mode, props.doctor.hospital, props.bookingDate, props.listingReturnTo?.split("?")[0], contextParams.toString()]);
  const expansionRequest = active ? selectionContext : null;
  const [expansion, setExpansion] = useState({ request: expansionRequest, ready: false });
  // Reset readiness before rendering a new URL/history activation. This also
  // prevents browser Forward from reusing a prior activation's completed reveal.
  if (expansion.request !== expansionRequest) setExpansion({ request: expansionRequest, ready: false });
  const expansionReady = expansion.request === expansionRequest && expansion.ready;
  const closeRequest = useRef(onClose);
  useEffect(() => {
    if (expansionRequest) return;
    releaseHistory.current?.();
    releaseHistory.current = null;
  }, [expansionRequest]);
  useEffect(() => () => releaseHistory.current?.(), []);
  useEffect(() => { closeRequest.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!expansionRequest || expansionReady || !sourceRef.current) return;
    const controller = new AbortController();
    pendingReveal.current = controller;
    const intentUrl = window.location.href;
    const started = performance.now();
    let frame = 0;
    const prepare = () => {
      if (controller.signal.aborted || !sourceRef.current) return;
      // A history change can replace another card while its return morph is
      // finishing. Wait for that surface to release its scroll/focus ownership.
      if (document.querySelector('[data-booking-focus][aria-modal="true"]')
        && performance.now() - started < (duration.slow + duration.slowest) * 1000) {
        frame = requestAnimationFrame(prepare);
        return;
      }
      void revealBookingSource(sourceRef.current, reducedMotion, controller.signal).then(ready => {
        if (controller.signal.aborted || pendingReveal.current !== controller) return;
        pendingReveal.current = null;
        if (ready) setExpansion({ request: expansionRequest, ready: true });
        else if (window.location.href === intentUrl) closeRequest.current?.();
      });
    };
    // Let browser Back/Forward restore the document before measuring its source.
    frame = requestAnimationFrame(() => { frame = requestAnimationFrame(prepare); });
    return () => { controller.abort(); cancelAnimationFrame(frame); };
  }, [expansionRequest, expansionReady, reducedMotion]);
  useEffect(() => () => cancelAnimationFrame(returnFocusFrame.current), []);
  const rememberSelection = useCallback((selection: AppointmentSelection) => {
    setRemembered({ context: selectionContext, selection });
  }, [selectionContext, setRemembered]);
  const hospitalChanged = useCallback((hospital: string) => {
    // An explicit card choice takes precedence over a previously closed sheet.
    setRemembered(previous => previous?.selection.hospital === hospital ? previous : null);
    props.onHospitalChange?.(hospital);
  }, [props.onHospitalChange, setRemembered]);
  // Dismissing the focus treatment should not discard a changed hospital or
  // consultation mode. A new listing/filter intent still starts a fresh choice.
  const restoredSelection = remembered?.context === selectionContext ? remembered.selection : undefined;
  const bookingDoctor = active && expansionReady ? getDesign20BookingDoctor(props.doctor.id) : null;
  const query = new URLSearchParams({ mode: props.mode, hospital: props.doctor.hospital });
  if (props.bookingDate) query.set("date", props.bookingDate);
  const booking = Boolean(active && bookingDoctor);
  const finishExpansion = () => {
    if (booking) return;
    cancelAnimationFrame(returnFocusFrame.current);
    // The exiting surface keeps focus/scroll ownership until its unmount cleanup.
    returnFocusFrame.current = requestAnimationFrame(() => {
      if (!document.querySelector('[data-booking-focus][aria-modal="true"]')) {
        sourceRef.current?.querySelector<HTMLAnchorElement>("[data-book-doctor]")?.focus({ preventScroll: true });
      }
    });
  };
  const openBooking: Props["onBook"] = useCallback((event, doctor, mode, includeSlot) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (!live && !releaseHistory.current) {
      releaseHistory.current = acquireBookingHistoryLease();
    }
    // Consume the original event synchronously; the surface itself waits for
    // reveal, so clicks, direct URLs and browser return follow the same sequence.
    onBook(event, doctor, mode, includeSlot);
    // An alternate caller may consume the action without opening this doctor.
    if (new URLSearchParams(window.location.search).get("booking") !== doctor.id) {
      releaseHistory.current?.();
      releaseHistory.current = null;
    }
  }, [live, onBook]);
  const listingFilters = readListingParams(new URLSearchParams(props.listingReturnTo?.split("?")[1] ?? "")).filters;
  const cardContent = getDesign20CardContent(props.doctor, { specialties: listingFilters.specialties, focusTerms: props.focusTerms });
  return <LayoutGroup id={`d20-${props.doctor.id}`}>
    <div ref={sourceRef} className={styles.frame} data-booking-active={booking || undefined} data-booking-card={booking ? props.doctor.id : undefined}>
    {/* Keep the source card stationary behind Design A's modal so its inner
        booking container can return without a blank frame or portrait jump.
        The baseline stays inert and hidden from assistive technology. */}
    <div className={styles.baseline} aria-hidden={booking || undefined} inert={booking}>
      <DefaultDoctorCard {...props} live={live} cardDesign="d20" expandFromSurface onBook={openBooking} onHospitalChange={hospitalChanged} />
    </div>
    <AnimatePresence initial={false} onExitComplete={finishExpansion}>{bookingDoctor && <ExpandingDoctorBooking key="expanded-booking" sourceCardRef={sourceRef}
      doctor={{ ...bookingDoctor, name: presentationDoctorName(bookingDoctor.name), speciality: cardContent.speciality }}
      initialSelection={restoredSelection ?? initialSelection ?? design20RequestedSelection(bookingDoctor, query)}
      returnTo={props.listingReturnTo ?? "/search/doctors?design=d21"} onClose={onClose ?? (() => undefined)}
      resume={Boolean(restoredSelection) || resume} onSelectionChange={rememberSelection} />}</AnimatePresence>
  </div></LayoutGroup>;
}
