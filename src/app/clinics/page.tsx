import type { Metadata } from "next";
import FacilityDirectory from "@/app/hospitals-clinics/FacilityDirectory";
import { facilities } from "@/app/hospitals-clinics/facilities";

export const metadata: Metadata = {
  title: "Clinics | Narayana Health",
  description:
    "Find Narayana Health neighbourhood clinics by location and speciality for specialist consultations, diagnostics and preventive care.",
};

export default function ClinicsPage() {
  return <FacilityDirectory facilities={facilities} scope="clinic" />;
}
