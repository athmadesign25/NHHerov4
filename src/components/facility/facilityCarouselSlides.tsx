import FacilityCard from "@/app/hospitals-clinics/FacilityCard";
import { facilities } from "@/app/hospitals-clinics/facilities";
import { HOSPITALS_DATA, type HospitalItem } from "@/data/hospitalsData";

export function facilityCarouselSlides(hospitals: HospitalItem[], { showSpecialities = false } = {}) {
  return facilities.flatMap(facility => {
    const hospital = hospitals.find(item => (item.directoryPath ?? HOSPITALS_DATA.find(shared => shared.id === item.id && shared.name === item.name)?.directoryPath) === facility.profilePath);
    return hospital ? [{
      id: facility.profilePath,
      card: <FacilityCard facility={facility} callNumber={hospital.phone} showSpecialities={showSpecialities} eager />,
    }] : [];
  });
}
