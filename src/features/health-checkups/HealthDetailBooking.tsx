import Link from "next/link";
import ProfileChapter from "@/components/ui/profile/ProfileChapter";
import ProfileLocationCard from "@/components/ui/profile/ProfileLocationCard";
import layout from "@/components/ui/profile/ProfilePage.module.css";
import { getDoctorProfileHospitalImage } from "@/features/search/doctorProfileHospitalImages";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import type { CityDetail } from "./design12/HealthCityJourney";
import { FACILITIES, money, type HealthFacility, type HealthItem } from "./catalog";
import { healthItemDetailHref } from "./healthDetailTypes";
import type { HealthCartLayout, HealthDesign } from "./healthDesigns";
import HealthFacilityDirections from "./HealthFacilityDirections";
import styles from "./HealthDetailBooking.module.css";

interface Props {
  cityDetail?: CityDetail;
  item: HealthItem;
  facility: HealthFacility;
  design: HealthDesign;
  cartPreview?: HealthCartLayout;
  relatedPackages: HealthItem[];
}

/** Facility-scoped information: never infer package membership or a price range. */
export default function HealthDetailBooking({ cityDetail, item, facility, design, cartPreview, relatedPackages }: Props) {
  const offers = cityDetail?.offer.offers ?? [item];
  const packages = item.kind === "test" ? relatedPackages.filter(entry => entry.kind === "package" && entry.facilityId === facility.id && entry.includedTestIds.includes(item.id)) : [];

  return <ProfileChapter id="where-to-book" title="Where to book">
    <ul className={layout.locations}>
      {offers.map(offer => {
        const location = FACILITIES.find(entry => entry.id === offer.facilityId) ?? facility;
        const hasPrice = Number.isFinite(offer.price) && offer.price >= 0;
        return <ProfileLocationCard key={offer.id} title={location.name} image={getDoctorProfileHospitalImage(location.name)}
        kind={/clinic/i.test(location.name) ? "Clinic" : /hospital/i.test(location.name) ? "Hospital" : "Centre"}
        name={<>{location.name} <HealthFacilityDirections facility={location} /></>} description={location.address || location.city}>
        <dl className={styles.cost}><dt>{item.kind === "test" ? "Test price" : "Package price"}</dt><dd>{hasPrice ? money(offer.price) : "Price not listed"}</dd></dl>
      </ProfileLocationCard>;
      })}
    </ul>
    {packages.length > 0 && <div className={styles.packages}>
      <h3>Packages that include this test</h3>
      <ul className={layout.articles}>{packages.map(entry => <li key={entry.id}>
        <Link className={layout.resourceLink} href={healthItemDetailHref(entry, cartPreview ? design : undefined, cartPreview, cityDetail?.city, cityDetail?.catalogueType, cityDetail?.presenting)}>
          <BookingActionLabel>{entry.name}</BookingActionLabel>
          {Number.isFinite(entry.price) && entry.price >= 0 && <span className={styles.price}>{money(entry.price)}</span>}
        </Link>
      </li>)}</ul>
    </div>}
  </ProfileChapter>;
}
