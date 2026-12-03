import { connection } from "next/server";
import { notFound } from "next/navigation";
import Design21SearchResults from "@/app/search/designs/d21/Design21SearchResults";
import { searchDoctorsData } from "@/app/search/mockDoctors";
import { design3CityDoctors } from "@/features/search/design3CityDoctors";
import { getDoctorLandingContext, hasDoctorLandingDoctors } from "@/features/search/doctorLandingPages";
import type { SearchCatalogs } from "@/features/search/design3Data";

const doctorDirectory = [...searchDoctorsData, ...design3CityDoctors];
const catalogs: SearchCatalogs = { hospitals: [], treatments: [], packages: [], labs: [], articles: [] };

export function resolveDoctorLanding(pathname: string) {
  const context = getDoctorLandingContext(pathname);
  if (!context || !hasDoctorLandingDoctors(context, doctorDirectory)) notFound();
  return context;
}

export default async function DoctorLandingPage({ pathname }: { pathname: string }) {
  resolveDoctorLanding(pathname);
  // Read the current URL filters when rendering the final doctor journey.
  await connection();
  return <Design21SearchResults catalogs={catalogs} />;
}
