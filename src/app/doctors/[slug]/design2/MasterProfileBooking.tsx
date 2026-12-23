"use client";

import { finishProfileBookingEntry } from "../useProfileBookingEntry";
import { useId, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import AppointmentBookingPanel from "@/features/booking/components/AppointmentBookingPanel";
import AppointmentSlotDialog from "@/features/booking/components/AppointmentSlotDialog";
import type { BookingButtonOrigin } from "@/features/booking/designA/sourceReveal";
import { useAppointmentSheetViewport } from "@/features/booking/components/useMobileBookingSheet";
import { indiaAppointmentTimestamp, indiaDate } from "@/features/booking/appointmentTime";
import { generateTimeSlots } from "@/features/booking/useBookingState";
import type { AppointmentAvailability, BookingDoctorSummary } from "@/features/booking/types";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import type { DoctorListingItem } from "@/features/search/doctorListing";

const sampleAvailability: AppointmentAvailability = {
  modes: ["hospital", "video"],
  getSlots: (date, _mode, _hospital, now) => generateTimeSlots().filter(slot =>
    (indiaAppointmentTimestamp(date, slot.time) ?? 0) > now),
};

/** Local interaction fixture: uses shared booking UI without drafts, login or submissions. */
export default function MasterProfileBooking({ doctor, buttonOrigin }: { doctor: DoctorListingItem; buttonOrigin?: BookingButtonOrigin }) {
  const id = useId();
  const mobile = useAppointmentSheetViewport();
  const trigger = useRef(typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null);
  const [open, setOpen] = useState(true);
  const close = () => {
    setOpen(false);
    finishProfileBookingEntry();
  };
  const [complete, setComplete] = useState(false);
  const [now] = useState(() => Date.now());
  const [selection, setSelection] = useState<AppointmentSelection>(() => ({
    doctorId: doctor.id, mode: "hospital", hospital: doctor.hospital,
    date: indiaDate(now, 1), time: "",
  }));
  const bookingDoctor: BookingDoctorSummary = {
    id: doctor.id, name: doctor.name, speciality: doctor.speciality, subSpeciality: "",
    hospital: doctor.hospital, city: doctor.city,
    locations: (doctor.hospitals ?? [doctor.hospital]).map(name => ({ name, city: doctor.city })),
    experienceYears: "", rating: 0, reviews: 0, img: doctor.img, fee: "₹1,500",
  };
  return <AnimatePresence>
    {open && <AppointmentSlotDialog mobile={mobile} buttonOrigin={buttonOrigin} doctorId={doctor.id} labelledBy={`${id}-heading`} returnFocusRef={trigger} onClose={close}>
      <AppointmentBookingPanel id={id} doctor={bookingDoctor} availability={sampleAvailability}
        selection={selection} now={now} loaded autoSelectFirst showDoctorImage inMobileSheet={mobile}
        notice={complete ? "Demo complete. No appointment was created." : "Demo booking. No appointment will be created."}
        price="₹1,500 (demo)" showOnwards={false} busy={false} disabled={!selection.time}
        onChange={next => { setSelection(next); setComplete(false); }}
        onContinue={() => setComplete(true)} onClose={close} />
    </AppointmentSlotDialog>}
  </AnimatePresence>;
}
