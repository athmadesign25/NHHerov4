import FacilityCard from "@/app/hospitals-clinics/FacilityCard";
import { facilities, type DirectoryFacility } from "@/app/hospitals-clinics/facilities";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import SectionLink from "@/components/ui/SectionLink";
import FacilityHeading from "./FacilityHeading";
import profile from "./FacilityProfile.module.css";

interface FacilityOtherUnitsSectionProps {
  unit: DirectoryFacility;
}

const KOLKATA_METRO = new Set(["Kolkata", "Howrah", "Barasat"]);
const DELHI_NCR = new Set(["Delhi", "Gurugram"]);
const KARNATAKA_CITIES = new Set(["Bangalore", "Mysore", "Shimoga", "Dharwad", "Davangere", "Kolar"]);
const FLAGSHIP_IDS = [121, 38, 267, 254, 436, 378, 233, 223];

function sortHospitalsFirst(list: DirectoryFacility[]) {
  return [...list].sort((a, b) => {
    if (a.type !== b.type) return a.type === "hospital" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

function getOtherFacilitiesForUnit(unit: DirectoryFacility): {
  locationLabel: string;
  items: DirectoryFacility[];
} {
  const others = facilities.filter((f) => f.id !== unit.id);

  // Kolkata, Howrah & Barasat grouped together as Kolkata region
  if (KOLKATA_METRO.has(unit.city)) {
    const regional = sortHospitalsFirst(others.filter((f) => KOLKATA_METRO.has(f.city)));
    if (regional.length > 0) {
      return { locationLabel: "Kolkata", items: regional.slice(0, 8) };
    }
  }

  // Exact city match (e.g. Bangalore, Shimoga)
  const sameCity = sortHospitalsFirst(others.filter((f) => f.city === unit.city));
  if (sameCity.length > 0) {
    return { locationLabel: unit.city, items: sameCity.slice(0, 8) };
  }

  // Delhi NCR match (Delhi <-> Gurugram)
  if (DELHI_NCR.has(unit.city)) {
    const ncr = sortHospitalsFirst(others.filter((f) => DELHI_NCR.has(f.city)));
    if (ncr.length > 0) {
      return { locationLabel: "Delhi NCR", items: ncr.slice(0, 8) };
    }
  }

  // Karnataka state match for single-unit Karnataka cities (Mysore, Kolar, Dharwad, Davangere)
  if (KARNATAKA_CITIES.has(unit.city)) {
    const karnatakaHospitals = sortHospitalsFirst(
      others.filter((f) => KARNATAKA_CITIES.has(f.city) && f.type === "hospital")
    );
    if (karnatakaHospitals.length > 0) {
      return { locationLabel: "Karnataka", items: karnatakaHospitals.slice(0, 8) };
    }
  }

  // Pan-India flagship fallback for single-unit states
  const flagships = FLAGSHIP_IDS
    .map((id) => others.find((f) => f.id === id))
    .filter((f): f is DirectoryFacility => Boolean(f));

  return { locationLabel: "India", items: flagships.slice(0, 6) };
}

export default function FacilityOtherUnitsSection({ unit }: FacilityOtherUnitsSectionProps) {
  const { locationLabel, items } = getOtherFacilitiesForUnit(unit);
  if (items.length === 0) return null;

  const heading =
    locationLabel === "India"
      ? "Our other hospitals across India"
      : `Our other hospitals in ${locationLabel}`;

  return (
    <section
      id="other-hospitals"
      aria-labelledby="other-hospitals-heading"
      className={profile.section}
    >
      <div className={profile.container}>
        <div className={profile.mediaHeader}>
          <FacilityHeading id="other-hospitals-heading" centered>
            {heading}
          </FacilityHeading>
          <SectionLink href="/hospitals-clinics">View all hospitals &amp; clinics</SectionLink>
        </div>
      </div>

      <HorizontalMediaRail
        id="other-hospitals-rail"
        labelledBy="other-hospitals-heading"
        itemLabel="other hospitals"
        variant="edge"
        pagination
      >
        {items.map((facility) => (
          <FacilityCard key={facility.id} facility={facility} eager />
        ))}
      </HorizontalMediaRail>
    </section>
  );
}
