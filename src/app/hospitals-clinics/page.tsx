import type { Metadata } from "next";
import { redirect } from "next/navigation";
import FacilityDirectory from "./FacilityDirectory";
import { facilities } from "./facilities";

export const metadata: Metadata = {
  title: "Hospitals & Clinics | Narayana Health",
  description: "Find a Narayana Health hospital or clinic by location and speciality, and book a doctor at your chosen facility.",
};

export default async function HospitalsAndClinicsPage({ searchParams }: {
  searchParams: Promise<{ type?: string | string[] }>;
}) {
  const { type } = await searchParams;
  if (type === "hospital") redirect("/hospitals");
  if (type === "clinic") redirect("/clinics");
  return <FacilityDirectory facilities={facilities} scope="all" />;
}
