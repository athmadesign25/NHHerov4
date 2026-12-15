import Link from "next/link";
import { Building2 } from "lucide-react";
import { money, type HealthFacility, type HealthItem } from "./catalog";
import { healthItemDetailHref } from "./healthDetailTypes";
import type { HealthDesign } from "./healthDesigns";
import detailStyles from "./HealthDetail.module.css";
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

  return <section id="where-to-book" className={detailStyles.section} aria-labelledby="where-to-book-heading">
    <div className={detailStyles.sectionHeading}><span><Building2 aria-hidden /></span><h2 id="where-to-book-heading">Where to book</h2></div>
    <div className={styles.location}>
      <div className={styles.centre}>
        <div className={styles.nameRow}>
          <h3>{facility.name}</h3>
          <HealthFacilityDirections facility={facility} />
        </div>
        <p>{facility.address || facility.city}</p>
      </div>
      <dl className={styles.cost}><dt>{item.kind === "test" ? "Test price" : "Package price"}</dt><dd>{hasPrice ? money(item.price) : "Price not listed"}</dd></dl>
    </div>
    {packages.length > 0 && <div className={styles.packages}>
      <h3>Packages that include this test</h3>
      <ul>{packages.map(entry => <li key={entry.id}><Link href={healthItemDetailHref(entry, design)}>{entry.name}</Link>{Number.isFinite(entry.price) && entry.price >= 0 && <span>{money(entry.price)}</span>}</li>)}</ul>
    </div>}
  </section>;
}
