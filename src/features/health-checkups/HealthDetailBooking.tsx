import Link from "next/link";
import ProfileChapter from "@/components/ui/profile/ProfileChapter";
import ProfileLocationCard from "@/components/ui/profile/ProfileLocationCard";
import layout from "@/components/ui/profile/ProfilePage.module.css";
import { getDoctorProfileHospitalImage } from "@/features/search/doctorProfileHospitalImages";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { money, type HealthFacility, type HealthItem } from "./catalog";
import { healthItemDetailHref } from "./healthDetailTypes";
import type { HealthDesign } from "./healthDesigns";
import HealthFacilityDirections from "./HealthFacilityDirections";
import styles from "./HealthDetailBooking.module.css";

interface Props {
  item: HealthItem;
  facility: HealthFacility;
  design: HealthDesign;
  relatedPackages: HealthItem[];
}

/** Facility-scoped information: never infer package membership or a price range. */
export default function HealthDetailBooking({ item, facility, design, relatedPackages }: Props) {
  const hasPrice = Number.isFinite(item.price) && item.price >= 0;
  const packages = item.kind === "test" ? relatedPackages.filter(entry => entry.kind === "package" && entry.facilityId === facility.id && entry.includedTestIds.includes(item.id)) : [];

  return <ProfileChapter id="where-to-book" title="Where to book">
    <ul className={layout.locations}>
      <ProfileLocationCard title={facility.name} image={getDoctorProfileHospitalImage(facility.name)}
        kind={/clinic/i.test(facility.name) ? "Clinic" : /hospital/i.test(facility.name) ? "Hospital" : "Centre"}
        name={<>{facility.name} <HealthFacilityDirections facility={facility} /></>} description={facility.address || facility.city}>
        <dl className={styles.cost}><dt>{item.kind === "test" ? "Test price" : "Package price"}</dt><dd>{hasPrice ? money(item.price) : "Price not listed"}</dd></dl>
      </ProfileLocationCard>
    </ul>
    {packages.length > 0 && <div className={styles.packages}>
      <h3>Packages that include this test</h3>
      <ul className={layout.articles}>{packages.map(entry => <li key={entry.id}>
        <Link className={layout.resourceLink} href={healthItemDetailHref(entry, design)}>
          <BookingActionLabel>{entry.name}</BookingActionLabel>
          {Number.isFinite(entry.price) && entry.price >= 0 && <span className={styles.price}>{money(entry.price)}</span>}
        </Link>
      </li>)}</ul>
    </div>}
  </ProfileChapter>;
}
