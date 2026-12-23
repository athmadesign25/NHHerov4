import type { Metadata } from "next";
import FacilityDirectory from "@/app/hospitals-clinics/FacilityDirectory";
import { facilities } from "@/app/hospitals-clinics/facilities";

export const metadata: Metadata = {
  title: "Hospitals | Narayana Health",
  description:
    "Explore Narayana Health multispeciality and super-speciality hospitals by location and speciality, and book an appointment.",
};

export default function HospitalsPage() {
  return <FacilityDirectory facilities={facilities} scope="hospital" />;
}
