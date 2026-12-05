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
const FACILITY_LIST: readonly Facility[] = [
  {
    id: "nh-1974",
    city: "Bangalore",
    locality: "Banashankari",
    type: "hospital",
    href: "/hospitals-clinics/bangalore/narayana-hospital-banashankari-bangalore",
  },
  {
    id: "nh-55",
    city: "Bangalore",
    locality: "Bommasandra",
    suffix: "Health City",
    type: "hospital",
    href: "/hospitals-clinics/bangalore/narayana-health-city-international-wing",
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
    href: "/hospitals-clinics?city=Jamshedpur",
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
    href: "/hospitals-clinics?city=Kolkata",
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
    href: "/hospitals-clinics?city=Kolkata",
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

const facilityProfileHrefs: Readonly<Record<string, string>> = {
  "nh-1974": "/hospitals-clinics/bangalore/narayana-hospital-banashankari-bangalore",
  "nh-55": "/hospitals-clinics/bangalore/narayana-health-city-international-wing",
  "nh-38": "/hospitals-clinics/bangalore/mazumdar-shaw-medical-centre-bommasandra",
  "nh-121": "/hospitals-clinics/bangalore/narayana-institute-cardiac-sciences-bommasandra",
  "nh-32": "/hospitals-clinics/bangalore/narayana-multispeciality-hospital-hsr-bangalore",
  "nh-2041": "/hospitals-clinics/bangalore/narayana-clinic-banashankari",
  "nh-1518": "/hospitals-clinics/bangalore/narayana-clinicchandapura",
  "nh-1134": "/hospitals-clinics/bangalore/narayana-multispeciality-clinic-electronic-city-niladri-road",
  "nh-1350": "/hospitals-clinics/bangalore/narayana-clinic-harlur-road",
  "nh-1413": "/hospitals-clinics/bangalore/narayana-clinic-hsr-layout",
  "nh-1139": "/hospitals-clinics/bangalore/narayana-multispeciality-clinic-jayanagar",
  "nh-1729": "/hospitals-clinics/bangalore/narayana-clinic-jp-nagar",
  "nh-1537": "/hospitals-clinics/bangalore/narayana-wellness-hub-prestige-tech-park",
  "nh-1810": "/hospitals-clinics/bangalore/narayana-clinic-kanakapura",
  "nh-1272": "/hospitals-clinics/bangalore/narayana-clinic-manipal-county",
  "nh-1999": "/hospitals-clinics/bangalore/narayana-clinic-nagarabhavi",
  "nh-1137": "/hospitals-clinics/bangalore/narayana-multispeciality-clinic-sarjapura",
  "nh-233": "/hospitals-clinics/ahmedabad/narayana-multispeciality-hospital-ahmedabad",
  "nh-246": "/hospitals-clinics/barasat/narayana-multispeciality-hospital-barasat",
  "nh-147": "/hospitals-clinics/davangere/ss-narayana-health-super-specialty-center",
  "nh-254": "/hospitals-clinics/delhi/dharamshila-narayana-superspeciality-hospital",
  "nh-132": "/hospitals-clinics/dharwad/sdm-narayana-heart-centre-dharwad",
  "nh-436": "/hospitals-clinics/gurugram/narayana-superspeciality-hospital-gurugram",
  "nh-177": "/hospitals-clinics/guwahati/narayana-superspeciality-hospital-guwahati",
  "nh-89": "/hospitals-clinics/hosur/narayana-clinic-hosur",
  "nh-188": "/hospitals-clinics/howrah/narayana-multispeciality-hospital-howrah",
  "nh-199": "/hospitals-clinics/howrah/narayana-superspeciality-hospital-howrah",
  "nh-378": "/hospitals-clinics/jaipur/narayana-multispeciality-hospital-jaipur",
  "nh-763": "https://www.narayanahealth.org/bnmh-dialysis-centre-jamshedpur",
  "nh-181": "/hospitals-clinics/jamshedpur/brahmananda-narayana-multispeciality-hospital",
  "nh-617": "/hospitals-clinics/kolar/rl-jalappa-narayana-heart-centre-kolar",
  "nh-544": "https://www.narayanahealth.org/narayana-hrudayalaya-eye-care",
  "nh-267": "/hospitals-clinics/kolkata/rabindranath-tagore-international-institute-cardiac-sciences",
  "nh-542": "https://www.narayanahealth.org/rotary-narayana-nethralaya",
  "nh-1048": "/hospitals-clinics/kolkata/narayana-kasba-clinic",
  "nh-223": "/hospitals-clinics/mumbai/srcc-childrens-hospital",
  "nh-1": "/hospitals-clinics/mysore/narayana-multispeciality-hospital-mysore",
  "nh-23": "/hospitals-clinics/raipur/mmi-narayana-multispeciality-hospital-raipur",
  "nh-1807": "/hospitals-clinics/shimoga/narayana-medical-center-gopala",
  "nh-402": "/hospitals-clinics/shimoga/sahyadri-narayana-multispeciality-hospital",
  "nh-145": "/hospitals-clinics/shimoga/narayana-multispeciality-clinic-shimoga",
};

export const FACILITIES: readonly Facility[] = FACILITY_LIST.map((facility) => ({
  ...facility,
  href: facilityProfileHrefs[facility.id] ?? "/hospitals-clinics",
}));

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
