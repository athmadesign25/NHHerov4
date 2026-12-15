import { redirect } from "next/navigation";
import { defaultDoctorListingUrl } from "@/features/design-preview/doctorJourney";

export default function AppointmentPage() {
  redirect(defaultDoctorListingUrl(new URLSearchParams()));
}
