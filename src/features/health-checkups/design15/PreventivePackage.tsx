import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Clock3, TestTubes } from "lucide-react";
import type { HealthItem } from "../catalog";
import { healthPackageArtwork, type healthCardContent } from "../healthCardContent";
import home from "@/components/sections/health-packages/HealthPackages.module.css";
import styles from "./PreventivePackage.module.css";

// Listing-only examples. Never pass these values to details or checkout.
const exampleCounts = new Map([
  ["male-vital-care-m-35", 18],
  ["male-prime-health-m-35", 22],
]);

interface Props {
  item: HealthItem;
  content: ReturnType<typeof healthCardContent>;
  titleId: string;
  href: string;
  centre?: string;
  previouslyBooked: boolean;
  eager: boolean;
  onDetails: () => void;
  onTests: () => void;
}

export default function PreventivePackage({ item, content, titleId, href, centre, previouslyBooked, eager, onDetails, onTests }: Props) {
  const count = content.testCount ?? (item.testCount > 0 ? item.testCount : undefined);
  const displayCount = count ?? exampleCounts.get(item.slug ?? "") ?? 20;
  const canViewTests = content.groups.length > 0;
  const tests = displayCount === 1 ? "1 test" : `${displayCount} tests & checks`;
  const reportTime = content.reportTime.replace(/^within\s+/i, "");
  const details = { href, onNavigate(event: { preventDefault: () => void }) { event.preventDefault(); onDetails(); } };
  const inclusions = <>
    <span className={home.packageCardFactIcon}><TestTubes aria-hidden /></span>
    <span>Includes
      <strong>{tests}</strong>
    </span>
  </>;

  return <>
    <span className={`${home.packageCardBorder} ${styles.edge}`} aria-hidden />
    <div className={styles.panel}>
      <div className={styles.art}>
        <Image src={healthPackageArtwork(item)} alt="" fill sizes="(min-width: 640px) 220px, 50vw"
          loading={eager ? "eager" : "lazy"} />
      </div>
      <span className={`${home.packageCardShimmer} ${styles.sheen}`} aria-hidden />
      <header>
        {previouslyBooked && <p>Booked before</p>}
        {centre && <p>{centre}</p>}
        <h3 id={titleId}>{item.name}</h3>
        {item.description && <p className={styles.audience}>{item.description}</p>}
      </header>
      <div className={styles.facts}>
        {canViewTests
          ? <button className={styles.fact} type="button" onClick={onTests} aria-haspopup="dialog"
              aria-label={`View ${tests} included in ${item.name}`}>{inclusions}</button>
          : <div className={styles.fact}>{inclusions}</div>}
        <div className={styles.fact}>
          <span className={home.packageCardFactIcon}><Clock3 aria-hidden /></span>
          <span>Reports within
            <strong>{reportTime || "24 hours"}</strong>
          </span>
        </div>
      </div>
      <Link {...details} className={styles.details} aria-label={`Package details for ${item.name}`}><span>Package details</span> <ChevronRight aria-hidden /></Link>
    </div>
  </>;
}
