import { searchDoctorsData } from "@/app/search/mockDoctors";
import { getDesign3CityDoctor } from "@/features/search/design3CityDoctors";
import { getDesign20DirectoryDoctor, getDesign20VerifiedDoctor } from "@/features/search/design20Directory";
import { doctorHospitals, fromDirectoryDoctor, nextSlot, type ConsultationMode } from "@/features/search/doctorListing";
import { generateTimeSlots } from "./useBookingState";
import type { TimeSlot } from "./types";
import { indiaAppointmentTimestamp, indiaClock, indiaDate } from "./appointmentTime";
import { getExecutiveSlot } from "./executiveSlots";

/** Demo-only closed days for the first three D20/D21 preview doctors.
 * India-local offsets keep three future examples visible as the demo ages.
 * The shared schedule also drives the summary editor and save validation.
 */
const DESIGN20_UNAVAILABLE_DAY_OFFSETS: Readonly<Record<string, readonly number[]>> = {
  "dr-1": [2, 4, 6],
  "dr-ashley": [2, 5, 7],
  "dr-3": [3, 5, 8],
};

/**
 * Design 3 preview schedule only. Its demo grid includes the exact listing slot;
 * a real integration must replace both with hospital-specific availability IDs.
 */
export function getDesign3BookingSlots(
  doctorId: string,
  date: string,
  mode: ConsultationMode,
  hospital: string,
  now = new Date(),
  windowDays = 15,
  scheduleContext?: "d20",
): TimeSlot[] {
  const directoryDoctor = searchDoctorsData.find((doctor) => doctor.id === doctorId);
  // Featured IDs also exist in older previews. Only an explicit D20 context
  // uses their corrected affiliations; legacy callers keep their own fixtures.
  const doctor = scheduleContext === "d20" ? getDesign20DirectoryDoctor(doctorId)
    : getDesign20VerifiedDoctor(doctorId) ?? getDesign3CityDoctor(doctorId) ?? (directoryDoctor ? fromDirectoryDoctor(directoryDoctor) : null);
  if (!doctor || doctor.modes[mode] !== true) return [];
  if (mode === "hospital" && !doctorHospitals(doctor).includes(hospital)) return [];

  if (indiaAppointmentTimestamp(date, "12:00 AM") === null) return [];
  if (date < indiaDate(now) || date >= indiaDate(now, windowDays)) return [];
  if (scheduleContext === "d20" && DESIGN20_UNAVAILABLE_DAY_OFFSETS[doctor.id]
    ?.some(offset => date === indiaDate(now, offset))) return [];

  const advertisedSlot = nextSlot(doctor, mode, now);
  const slots = generateTimeSlots();
  // D20's secondary practices have separate demo sessions. Derive the index
  // from the canonical doctor, never the card's selected/reordered locations.
  // Keep the main practice's established grid (including executive slots).
  const practiceIndex = doctorHospitals(doctor).indexOf(hospital);
  const secondaryStarts = mode === "hospital"
    ? ["12:45 PM", "05:30 PM", "06:30 PM", "07:30 PM"]
    : ["03:15 PM", "06:00 PM", "07:00 PM", "08:00 PM"];
  const sessionStart = scheduleContext === "d20" && practiceIndex > 0
    ? indiaAppointmentTimestamp(date, secondaryStarts[Math.min(practiceIndex - 1, secondaryStarts.length - 1)])
    : null;
  if (advertisedSlot && indiaDate(advertisedSlot) === date) {
    const time = indiaClock(advertisedSlot);
    const hour = Number(time.slice(0, 2)) % 12 + (time.endsWith("PM") ? 12 : 0);
    const existing = slots.find((slot) => slot.time === time);
    if (existing) existing.available = true;
    else slots.push({ time, available: true, period: hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening" });
  }
  const timestamp = (time: string) => indiaAppointmentTimestamp(date, time) ?? Number.NEGATIVE_INFINITY;
  return slots
    .map((slot) => ({
      ...slot,
      ...(scheduleContext === "d20" ? {
        isExecutive: Boolean(getExecutiveSlot({ doctorId, date, mode, hospital, time: slot.time })),
      } : {}),
      available: slot.available && timestamp(slot.time) > now.getTime() &&
        (sessionStart === null || timestamp(slot.time) >= sessionStart) &&
        (!advertisedSlot || timestamp(slot.time) >= advertisedSlot.getTime()),
    }))
    .sort((a, b) => timestamp(a.time) - timestamp(b.time));
}

export function isDesign3BookingSlotAvailable(
  doctorId: string,
  date: string,
  time: string,
  mode: ConsultationMode,
  hospital: string,
  now = new Date(),
  windowDays = 15,
  scheduleContext?: "d20",
): boolean {
  return getDesign3BookingSlots(doctorId, date, mode, hospital, now, windowDays, scheduleContext)
    .some((slot) => slot.available && slot.time === time);
}
