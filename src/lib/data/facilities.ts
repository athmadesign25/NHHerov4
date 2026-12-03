export interface Facility {
  id: string;
  city: string;
  locality: string;
  suffix?: string;
  type: "hospital" | "clinic";
  href: string;
}

// Exact approved navigation list, supplied 17 November 2026.
// Preserve separate facility records even when localities repeat.
// Profile paths match the shared facility directory. Sites without a local
// profile yet retain their published NH destination.
export const FACILITIES: readonly Facility[] = [
  {
    id: "nh-1974",
    city: "Bangalore",
    locality: "Banashankari",
    type: "hospital",
    href: "/hospitals-clinics/bangalore/narayana-hospital-banashankari-bangalore",
  },
  {
    id: "nh-38",
    city: "Bangalore",
    locality: "Bommasandra",
    suffix: "Mazumdar Shaw",
    type: "hospital",
    href: "/hospitals-clinics/bangalore/mazumdar-shaw-medical-centre-bommasandra",
  },
  {
    id: "nh-121",
    city: "Bangalore",
    locality: "Bommasandra",
    suffix: "Cardiac Sciences",
    type: "hospital",
    href: "/hospitals-clinics/bangalore/narayana-institute-cardiac-sciences-bommasandra",
  },
  {
    id: "nh-32",
    city: "Bangalore",
    locality: "HSR Layout",
    type: "hospital",
    href: "/hospitals-clinics/bangalore/narayana-multispeciality-hospital-hsr-bangalore",
  },
  {
    id: "nh-2041",
    city: "Bangalore",
    locality: "Banashankari",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-clinic-banashankari",
  },
  {
    id: "nh-1518",
    city: "Bangalore",
    locality: "Chandapura",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-clinicchandapura",
  },
  {
    id: "nh-1134",
    city: "Bangalore",
    locality: "Electronic City",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-multispeciality-clinic-electronic-city-niladri-road",
  },
  {
    id: "nh-1350",
    city: "Bangalore",
    locality: "Harlur Road",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-clinic-harlur-road",
  },
  {
    id: "nh-1413",
    city: "Bangalore",
    locality: "HSR Layout",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-clinic-hsr-layout",
  },
  {
    id: "nh-1139",
    city: "Bangalore",
    locality: "Jayanagar",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-multispeciality-clinic-jayanagar",
  },
  {
    id: "nh-1729",
    city: "Bangalore",
    locality: "JP Nagar",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-clinic-jp-nagar",
  },
  {
    id: "nh-1537",
    city: "Bangalore",
    locality: "Kadubeesanahalli",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-wellness-hub-prestige-tech-park",
  },
  {
    id: "nh-1810",
    city: "Bangalore",
    locality: "Kanakapura Road",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-clinic-kanakapura",
  },
  {
    id: "nh-1272",
    city: "Bangalore",
    locality: "Manipal County",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-clinic-manipal-county",
  },
  {
    id: "nh-1999",
    city: "Bangalore",
    locality: "Nagarabhavi",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-clinic-nagarabhavi",
  },
  {
    id: "nh-1137",
    city: "Bangalore",
    locality: "Sarjapur Road",
    type: "clinic",
    href: "/hospitals-clinics/bangalore/narayana-multispeciality-clinic-sarjapura",
  },
  {
    id: "nh-233",
    city: "Ahmedabad",
    locality: "Rakhial",
    type: "hospital",
    href: "/hospitals-clinics/ahmedabad/narayana-multispeciality-hospital-ahmedabad",
  },
  {
    id: "nh-246",
    city: "Barasat",
    locality: "Jessore Road",
    type: "hospital",
    href: "/hospitals-clinics/barasat/narayana-multispeciality-hospital-barasat",
  },
  {
    id: "nh-147",
    city: "Davangere",
    locality: "NH-4 Bypass Road",
    type: "hospital",
    href: "/hospitals-clinics/davangere/ss-narayana-health-super-specialty-center",
  },
  {
    id: "nh-254",
    city: "Delhi",
    locality: "Vasundhara Enclave",
    type: "hospital",
    href: "/hospitals-clinics/delhi/dharamshila-narayana-superspeciality-hospital",
  },
  {
    id: "nh-132",
    city: "Dharwad",
    locality: "Sattur",
    type: "hospital",
    href: "/hospitals-clinics/dharwad/sdm-narayana-heart-centre-dharwad",
  },
  {
    id: "nh-436",
    city: "Gurugram",
    locality: "DLF Phase III",
    type: "hospital",
    href: "/hospitals-clinics/gurugram/narayana-superspeciality-hospital-gurugram",
  },
  {
    id: "nh-177",
    city: "Guwahati",
    locality: "Amingaon",
    type: "hospital",
    href: "/hospitals-clinics/guwahati/narayana-superspeciality-hospital-guwahati",
  },
  {
    id: "nh-89",
    city: "Hosur",
    locality: "Shanthi Nagar East",
    type: "clinic",
    href: "/hospitals-clinics/hosur/narayana-clinic-hosur",
  },
  {
    id: "nh-188",
    city: "Howrah",
    locality: "Chunabati",
    type: "hospital",
    href: "/hospitals-clinics/howrah/narayana-multispeciality-hospital-howrah",
  },
  {
    id: "nh-199",
    city: "Howrah",
    locality: "Shibpur",
    type: "hospital",
    href: "/hospitals-clinics/howrah/narayana-superspeciality-hospital-howrah",
  },
  {
    id: "nh-378",
    city: "Jaipur",
    locality: "Pratap Nagar",
    type: "hospital",
    href: "/hospitals-clinics/jaipur/narayana-multispeciality-hospital-jaipur",
  },
  {
    id: "nh-763",
    city: "Jamshedpur",
    locality: "Bhalubasa",
    type: "hospital",
    href: "https://www.narayanahealth.org/bnmh-dialysis-centre-jamshedpur",
  },
  {
    id: "nh-181",
    city: "Jamshedpur",
    locality: "Tamolia",
    type: "hospital",
    href: "/hospitals-clinics/jamshedpur/brahmananda-narayana-multispeciality-hospital",
  },
  {
    id: "nh-617",
    city: "Kolar",
    locality: "Tamaka",
    type: "hospital",
    href: "/hospitals-clinics/kolar/rl-jalappa-narayana-heart-centre-kolar",
  },
  {
    id: "nh-544",
    city: "Kolkata",
    locality: "Dum Dum Road",
    type: "hospital",
    href: "https://www.narayanahealth.org/narayana-hrudayalaya-eye-care",
  },
  {
    id: "nh-267",
    city: "Kolkata",
    locality: "Mukundapur",
    type: "hospital",
    href: "/hospitals-clinics/kolkata/rabindranath-tagore-international-institute-cardiac-sciences",
  },
  {
    id: "nh-542",
    city: "Kolkata",
    locality: "Salt Lake",
    type: "hospital",
    href: "https://www.narayanahealth.org/rotary-narayana-nethralaya",
  },
  {
    id: "nh-1048",
    city: "Kolkata",
    locality: "Kasba",
    type: "clinic",
    href: "/hospitals-clinics/kolkata/narayana-kasba-clinic",
  },
  {
    id: "nh-223",
    city: "Mumbai",
    locality: "Mahalaxmi",
    type: "hospital",
    href: "/hospitals-clinics/mumbai/srcc-childrens-hospital",
  },
  {
    id: "nh-1",
    city: "Mysore",
    locality: "Devanur",
    type: "hospital",
    href: "/hospitals-clinics/mysore/narayana-multispeciality-hospital-mysore",
  },
  {
    id: "nh-23",
    city: "Raipur",
    locality: "Lalpur",
    type: "hospital",
    href: "/hospitals-clinics/raipur/mmi-narayana-multispeciality-hospital-raipur",
  },
  {
    id: "nh-1807",
    city: "Shimoga",
    locality: "Gopala Gowda Extension",
    type: "hospital",
    href: "/hospitals-clinics/shimoga/narayana-medical-center-gopala",
  },
  {
    id: "nh-402",
    city: "Shimoga",
    locality: "Harakere",
    type: "hospital",
    href: "/hospitals-clinics/shimoga/sahyadri-narayana-multispeciality-hospital",
  },
  {
    id: "nh-145",
    city: "Shimoga",
    locality: "Durgigudi",
    type: "clinic",
    href: "/hospitals-clinics/shimoga/narayana-multispeciality-clinic-shimoga",
  },
];

// All menu groups derive from this one registry. Source order is retained
// inside each city; city names outside Bangalore are listed alphabetically.
const facilitiesByCity = new Map<string, Facility[]>();
for (const facility of FACILITIES) {
  const cityFacilities = facilitiesByCity.get(facility.city) ?? [];
  cityFacilities.push(facility);
  facilitiesByCity.set(facility.city, cityFacilities);
}

export const FACILITY_CITIES = [...facilitiesByCity.keys()].sort((a, b) => a.localeCompare(b));

export function getFacilitiesForCity(city: string): readonly Facility[] {
  return facilitiesByCity.get(city) ?? [];
}
