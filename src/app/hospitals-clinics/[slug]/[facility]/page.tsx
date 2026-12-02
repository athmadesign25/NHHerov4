import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import profiles from "@/data/facilityProfiles.json";
import FacilityProfilePage from "@/components/facility/FacilityProfilePage";
import type { FacilityProfile } from "@/components/facility/profileTypes";
import { facilities } from "../../facilities";

type Params = { slug: string; facility: string };
const records: Record<string, FacilityProfile> = profiles;

function resolve({ slug, facility }: Params) {
  if (slug === "hosur" && facility === "narayana-multispeciality-clinic-hosur") {
    permanentRedirect("/hospitals-clinics/hosur/narayana-clinic-hosur");
  }
  const unit = facilities.find(f => f.profilePath === `/hospitals-clinics/${slug}/${facility}`);
  if (!unit || !records[unit.id]) notFound();
  return { unit, profile: records[unit.id] };
}

export function generateStaticParams(): Params[] {
  return facilities.map(({ profilePath }) => {
    const [, , slug, facility] = profilePath.split("/");
    return { slug, facility };
  });
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { unit } = resolve(await params);
  return {
    title: `${unit.name} | Narayana Health`,
    description: `Explore care at ${unit.name}. Find a specialist, discover services and plan your visit to ${unit.place}.`,
    alternates: { canonical: `https://www.narayanahealth.org${unit.profilePath}` },
  };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { unit, profile } = resolve(await params);
  const schema = {
    "@context": "https://schema.org", "@type": unit.type === "clinic" ? "MedicalClinic" : "Hospital",
    name: unit.name, url: profile.source, address: profile.address || unit.address, telephone: profile.phone,
    email: profile.email || undefined, hasMap: profile.directions || undefined,
    geo: unit.latitude != null && unit.longitude != null
      ? { "@type": "GeoCoordinates", latitude: unit.latitude, longitude: unit.longitude } : undefined,
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <FacilityProfilePage key={unit.id} unit={unit} profile={profile} />
  </>;
}
