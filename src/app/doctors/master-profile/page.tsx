import { Suspense } from "react";
import type { Metadata } from "next";
import { masterDoctor, masterProfile } from "@/features/search/doctorProfileMaster";
import DoctorProfileDesign2 from "../[slug]/design2/DoctorProfileDesign2";

export const metadata: Metadata = {
  title: "Dr. Aditya Verma | Sample doctor profile | Narayana Health",
  description: "Complete doctor profile structure with clearly labelled sample content.",
  robots: { index: false, follow: false },
};

export default async function MasterDoctorProfilePage({ searchParams }: { searchParams: Promise<{ profileDesign?: string }> }) {
  const design = (await searchParams).profileDesign === "3" ? 3 : 2;
  return <Suspense fallback={<main role="status">Loading master profile…</main>}>
    <DoctorProfileDesign2 design={design} doctor={masterDoctor} source={masterProfile} returnTo="/search/doctors?design=d21"
      initialMode="hospital" date="" />
  </Suspense>;
}
