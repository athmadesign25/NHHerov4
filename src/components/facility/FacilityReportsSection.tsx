import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";
import type { DirectoryFacility } from "@/app/hospitals-clinics/facilities";
import FacilityHeading from "./FacilityHeading";
import profile from "./FacilityProfile.module.css";
import styles from "./FacilityReportsSection.module.css";

interface FacilityReportsSectionProps {
  unit: DirectoryFacility;
}

export default function FacilityReportsSection({ unit }: FacilityReportsSectionProps) {
  const reports = [
    {
      key: "annual",
      eyebrow: "FY 2025–26 · Statutory Disclosure",
      title: "Annual Report",
      description: `Clinical quality benchmarks, patient safety governance, sustainability highlights, and consolidated annual disclosures for ${unit.name}.`,
      href: `${unit.profilePath}/reports/annual-report`,
      cta: "Read Annual Report",
      icon: FileText,
    },
    {
      key: "bmw",
      eyebrow: "BMW Rules 2016 · Monthly & Form IV",
      title: "Bio-Medical Waste Report",
      description: `Monthly colour-coded segregation records, CPCB/SPCB compliance audits, and authorized CBMWTF disposal logs for ${unit.name}.`,
      href: `${unit.profilePath}/reports/biomedical-waste-report`,
      cta: "Read Bio-Medical Report",
      icon: ShieldCheck,
    },
  ];

  return (
    <section
      id="reports"
      aria-labelledby="facility-reports-heading"
      className={`${profile.container} ${profile.section}`}
    >
      <FacilityHeading id="facility-reports-heading" centered>
        Annual &amp; Bio-Medical Reports
      </FacilityHeading>
      <p className={styles.subtitle}>
        Review clinical governance disclosures, annual institutional summaries, and statutory bio-medical waste compliance records for {unit.name}.
      </p>
      <div className={styles.grid}>
        {reports.map(({ key, eyebrow, title, description, href, cta, icon: Icon }) => (
          <article key={key} className={styles.card}>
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
        ))}
      </div>
    </section>
  );
}
