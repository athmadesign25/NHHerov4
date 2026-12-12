"use client";

/** Reuse the booking member store so both flows share one selection. */
export {
  resetBookingMemberSelection,
  chooseBookingMember,
  getBookingMemberSelection,
  getServerBookingMemberSelection,
  protectConfirmedBookingMember,
  rememberBookingMembers,
  subscribeBookingMembers,
} from "../design20/memberSelection";

import type { BookingMember } from "../design20/memberSelection";
import type { SavedPatient } from "./types";

export function asSavedPatient({ id, registrationFeeDue, ...profile }: BookingMember): SavedPatient {
  return { id, registrationFeeDue, patient: { ...profile, phone: profile.phone ?? "", email: profile.email ?? "" } };
}
