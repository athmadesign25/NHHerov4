import type { Metadata } from "next";
import FacilityDirectory from "./FacilityDirectory";
import { facilities } from "./facilities";

export const metadata: Metadata = {
  title: "Hospitals & Clinics | Narayana Health",
  description: "Find a Narayana Health hospital or clinic by location and speciality, and book a doctor at your chosen facility.",
};

export default function HospitalsAndClinicsPage() {
  return <FacilityDirectory facilities={facilities} />;
}
