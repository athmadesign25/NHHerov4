import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EmergencyPage from "@/app/emergency/EmergencyPage";
import { emergencyCityLinks, getEmergencyLocation } from "@/app/emergency/location-data";

type Props = { params: Promise<{ city: string }> };
export function generateStaticParams() { return emergencyCityLinks.map(({ slug }) => ({ city: slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const location = getEmergencyLocation(city);
  if (!location) return { title: "Emergency care | Narayana Health" };
  return { title: `${location.title} | Narayana Health`, description: location.intro[0] };
}
export default async function Page({ params }: Props) {
  const { city } = await params;
  const location = getEmergencyLocation(city);
  if (!location) notFound();
  return <EmergencyPage locationPage={location} locationLinks={emergencyCityLinks} />;
}
