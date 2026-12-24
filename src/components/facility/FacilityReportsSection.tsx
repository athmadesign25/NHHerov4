import Link from "next/link";
import {
  Activity,
  Award,
  ClipboardCheck,
  Droplets,
  FileText,
  HeartPulse,
  Leaf,
  Scale,
  ShieldCheck,
} from "lucide-react";
import type { DirectoryFacility } from "@/app/hospitals-clinics/facilities";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import FacilityHeading from "./FacilityHeading";
import {
  getFacilityReportsList,
  type FacilityReportIconKey,
} from "./facilityReportsData";
import profile from "./FacilityProfile.module.css";
import styles from "./FacilityReportsSection.module.css";

interface FacilityReportsSectionProps {
  unit: DirectoryFacility;
}

const REPORT_ICONS: Record<FacilityReportIconKey, typeof FileText> = {
  file: FileText,
  shield: ShieldCheck,
  clipboard: ClipboardCheck,
  award: Award,
  pulse: HeartPulse,
  leaf: Leaf,
  activity: Activity,
  scale: Scale,
  droplets: Droplets,
};

export default function FacilityReportsSection({ unit }: FacilityReportsSectionProps) {
  const reports = getFacilityReportsList(unit);
  if (reports.length === 0) return null;

  return (
    <section
      id="reports"
      aria-labelledby="facility-reports-heading"
      className={profile.section}
    >
      <div className={profile.container}>
        <FacilityHeading id="facility-reports-heading" centered>
          Annual &amp; Bio-Medical Reports
        </FacilityHeading>
        <p className={styles.subtitle}>
          Review clinical governance disclosures, annual institutional summaries, and statutory bio-medical compliance records for {unit.name}.
        </p>
      </div>

      <HorizontalMediaRail
        id="facility-reports-rail"
        labelledBy="facility-reports-heading"
        itemLabel="reports"
        variant="edge"
        pagination
      >
        {reports.map(({ kind, eyebrow, title, description, href, cta, icon }) => {
          const Icon = REPORT_ICONS[icon];
          return (
            <article key={kind} className={styles.card}>
              <div className={styles.cardTop}>
                <span className={styles.iconBox} aria-hidden="true">
                  <Icon />
                </span>
                <span className={styles.eyebrow}>{eyebrow}</span>
              </div>
              <h3 className={styles.cardTitle}>
                <Link href={href} className={styles.titleLink}>
                  {title}
                </Link>
              </h3>
              <p className={styles.cardDesc}>{description}</p>
              <div className={styles.cardFooter}>
                <Link href={href} className={styles.cardAction}>
                  {cta}
                </Link>
              </div>
            </article>
          );
        })}
      </HorizontalMediaRail>
    </section>
  );
}
