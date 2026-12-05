import FacilityCard from "@/app/hospitals-clinics/FacilityCard";
import { facilities } from "@/app/hospitals-clinics/facilities";
import type { HospitalItem } from "@/data/hospitalsData";

export function facilityCarouselSlides(hospitals: HospitalItem[], { showSpecialities = false } = {}) {
  return facilities.flatMap(facility => {
    const hospital = hospitals.find(item => item.directoryPath === facility.profilePath);
    return hospital ? [{
      id: facility.profilePath,
      card: <FacilityCard facility={facility} callNumber={hospital.phone} showSpecialities={showSpecialities} />,
    }] : [];
  });
}
