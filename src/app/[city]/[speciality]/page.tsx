import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SpecialityLocationPage from "@/components/speciality-location/SpecialityLocationPage";
import { getSpecialityLocation, specialityLocationParams } from "@/data/specialityLocations";

type Props = { params: Promise<{ city: string; speciality: string }> };

export function generateStaticParams() { return specialityLocationParams(); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, speciality } = await params;
  const data = getSpecialityLocation(city, speciality);
  if (!data) return { title: "Narayana Health" };
  return {
    title: `${data.name} Hospital in ${data.city} | Narayana Health`,
    description: `Narayana Health provides ${data.care} in ${data.city}. Find ${data.name.toLowerCase()} hospitals, treatments and specialists, and book an appointment.`,
  };
}

export default async function Page({ params }: Props) {
  const { city, speciality } = await params;
  const data = getSpecialityLocation(city, speciality);
  if (!data) notFound();
  return <SpecialityLocationPage data={data} />;
}
