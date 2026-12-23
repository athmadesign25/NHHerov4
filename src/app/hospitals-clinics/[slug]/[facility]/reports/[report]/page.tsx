import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import profiles from "@/data/facilityProfiles.json";
import type { FacilityProfile } from "@/components/facility/profileTypes";
import {
  getFacilityReport,
  isFacilityReportKind,
  type FacilityReportKind,
} from "@/components/facility/facilityReportsData";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import {
  DetailBulletList,
  DetailParagraph,
  DetailSimpleFactsRow,
} from "@/components/ui/DetailReadingBlocks";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import MedicallyReviewedBand, {
  GROUP_CMD_REVIEWER,
} from "@/components/ui/MedicallyReviewedBand";
import ShareWidget from "@/components/ui/ShareWidget";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import InsightByline from "@/app/insights/InsightByline";
import InsightReader, { InsightIndex } from "@/app/insights/InsightReader";
import article from "@/app/insights/Reading.module.css";
import reading from "@/app/procedures/[slug]/ProcedureDetail.module.css";
import { facilities } from "../../../../facilities";
import styles from "./FacilityReport.module.css";

type Params = { slug: string; facility: string; report: string };
const records: Record<string, FacilityProfile> = profiles;
const REPORT_KINDS: FacilityReportKind[] = ["annual-report", "biomedical-waste-report"];

function resolve({ slug, facility, report }: Params) {
  if (!isFacilityReportKind(report)) notFound();
  if (slug === "hosur" && facility === "narayana-multispeciality-clinic-hosur") {
    permanentRedirect(`/hospitals-clinics/hosur/narayana-clinic-hosur/reports/${report}`);
  }
  const unit = facilities.find((f) => f.profilePath === `/hospitals-clinics/${slug}/${facility}`);
  if (!unit || !records[unit.id]) notFound();
  return { unit, profile: records[unit.id], kind: report };
}

export function generateStaticParams(): Params[] {
  return facilities.flatMap(({ profilePath }) => {
    const [, , slug, facility] = profilePath.split("/");
    return REPORT_KINDS.map((report) => ({ slug, facility, report }));
  });
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { unit, profile, kind } = resolve(await params);
  const doc = getFacilityReport(unit, profile, kind);
  return {
    title: `${doc.shortTitle} | ${unit.name} | Narayana Health`,
    description: doc.summary,
  };
}

export default async function FacilityReportPage({ params }: { params: Promise<Params> }) {
  const { unit, profile, kind } = resolve(await params);
  const doc = getFacilityReport(unit, profile, kind);
  const bookingHref = `/book-an-appointment?${new URLSearchParams({
    hospitals: unit.name,
    location: unit.city,
  })}`;

  const dataSection = doc.monthlyWasteRows
    ? { id: "monthly-log", label: "Monthly waste log (2025–26)" }
    : doc.annualArchive
      ? { id: "annual-archive", label: "Published annual reports" }
      : null;

  const tocSections = [
    { id: "key-highlights", label: "Key highlights" },
    ...doc.sections.map(({ id, label }) => ({ id, label })),
    ...(dataSection ? [dataSection] : []),
    { id: "related-report", label: "Related compliance report" },
    { id: "faqs", label: "FAQs" },
    { id: "review", label: "Governance review" },
  ];

  const readingText = [
    doc.summary,
    ...doc.keyHighlights,
    ...doc.sections.flatMap((s) => [...s.paragraphs, ...(s.bullets ?? [])]),
    ...doc.faqs.flatMap((f) => [f.question, f.answer]),
  ];

  return (
    <InsightReader
      collection={{ label: unit.name, href: unit.profilePath }}
      speciality={{ label: doc.eyebrow, href: `${unit.profilePath}#reports` }}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: "Hospitals & Clinics", href: "/hospitals-clinics" },
        { label: unit.name, href: unit.profilePath },
      ]}
      title={doc.title}
      shortTitle={`${doc.shortTitle} · ${unit.name}`}
      summary={doc.summary}
      byline={
        <InsightByline
          credit={{ name: doc.creditName, subtitle: unit.name }}
          published={doc.published}
          text={readingText}
          shareTitle={doc.title}
          shareSummary={doc.summary}
        />
      }
    >
      <div
        className={`${reading.readingExperienceWrapper} ${reading.readingExperienceWrapperV2}`}
        data-nav-theme="light"
      >
        <div className={article.layout}>
          <div className={reading.twoColumnGrid}>
            <InsightIndex sections={tocSections} title={doc.title} />

            <article
              className={`${reading.articleContent} ${article.article}`}
              aria-label={doc.title}
            >
              <section id="key-highlights" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Key highlights</h2>
                <DetailSimpleFactsRow className={article.facts} items={doc.facts} />
                <div className={styles.highlightsWrap}>
                  <DetailBulletList items={doc.keyHighlights} marginTop="none" />
                </div>
              </section>

              {doc.sections.map((section) => (
                <section key={section.id} id={section.id} className={reading.sectionBlock}>
                  <h2 className={reading.mainSectionTitle}>{section.label}</h2>
                  {section.paragraphs.map((paragraph, index) => (
                    <DetailParagraph
                      key={paragraph}
                      spaceAfter={
                        index < section.paragraphs.length - 1 || Boolean(section.bullets?.length)
                      }
                    >
                      {paragraph}
                    </DetailParagraph>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <DetailBulletList items={section.bullets} marginTop="none" />
                  )}
                </section>
              ))}

              {doc.monthlyWasteRows && (
                <section id="monthly-log" className={reading.sectionBlock}>
                  <h2 className={reading.mainSectionTitle}>Monthly waste log (2025–26)</h2>
                  <DetailParagraph spaceAfter>
                    Category-wise bio-medical waste quantities handed over to the SPCB-authorized
                    Common Bio-Medical Waste Treatment Facility (CBMWTF) for {unit.name}:
                  </DetailParagraph>
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th scope="col">Month</th>
                          <th scope="col">Yellow</th>
                          <th scope="col">Red</th>
                          <th scope="col">White (Sharps)</th>
                          <th scope="col">Blue</th>
                          <th scope="col">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {doc.monthlyWasteRows.map((row) => (
                          <tr key={row.period}>
                            <th scope="row">{row.period}</th>
                            <td>{row.yellowKg}</td>
                            <td>{row.redKg}</td>
                            <td>{row.whiteKg}</td>
                            <td>{row.blueKg}</td>
                            <td className={styles.totalCell}>{row.totalKg}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {doc.annualArchive && (
                <section id="annual-archive" className={reading.sectionBlock}>
                  <h2 className={reading.mainSectionTitle}>Published annual reports</h2>
                  <DetailParagraph spaceAfter>
                    Access consolidated annual reports and statutory filings published by Narayana
                    Hrudayalaya Limited across recent financial years:
                  </DetailParagraph>
                  <ul className={styles.archiveList}>
                    {doc.annualArchive.map((entry) => (
                      <li key={entry.fy} className={styles.archiveItem}>
                        <div className={styles.archiveCopy}>
                          <span className={styles.archiveFy}>{entry.fy}</span>
                          <h3>{entry.title}</h3>
                          <p>{entry.highlights}</p>
                        </div>
                        <Link href={entry.href} className={styles.archiveBtn}>
                          View in Stakeholder Relations
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section id="related-report" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Related compliance report</h2>
                <div className={styles.companionCard}>
                  <div className={styles.companionCopy}>
                    <h3>{doc.companion.title}</h3>
                    <p>{doc.companion.description}</p>
                  </div>
                  <Link
                    href={`${unit.profilePath}/reports/${doc.companion.kind}`}
                    className={styles.companionBtn}
                  >
                    {doc.companion.ctaLabel}
                  </Link>
                </div>
              </section>

              <section id="faqs" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>FAQs</h2>
                <SpecialityFAQ faqs={doc.faqs} theme="light" fluid defaultOpenIndex={null} />
              </section>

              <div className={article.disclaimer}>
                <p>
                  For statutory inspection queries or copies of certified Form IV / regulatory
                  filings for {unit.name}, contact our unit administration desk or visit Stakeholder
                  Relations.
                </p>
                <GuideFeedbackWidget guideType="compliance report" theme="white" />
              </div>

              <div className={`${reading.mobilePreFaqCompanion} ${article.companion}`}>
                <ShareWidget shareTitle={doc.title} />
                <div className={`${reading.mobilePreFaqDivider} ${article.divider}`} aria-hidden />
                <ContactCareSidebarCard theme="dynamic" />
              </div>
            </article>
          </div>

          <div id="review" className={styles.reviewWrap}>
            <MedicallyReviewedBand
              template="cmd"
              reviewer={GROUP_CMD_REVIEWER}
              headingLabel="Clinical & Governance Review"
              lastReviewed={doc.lastReviewed}
              reviewProcessLabel="Our editorial & governance standards"
              reviewProcessHref="/editorial-policy"
              theme="light"
              fluid
            />
          </div>
        </div>
      </div>

      <BlogCtaBanner
        noPaddingTop
        title={`Need assistance from ${unit.name}?`}
        subtitle="Book a specialist appointment, explore unit services, or return to the hospital overview page."
        primaryBtn={{ href: bookingHref, text: "Book an Appointment" }}
        secondaryBtn={{ href: unit.profilePath, text: `Back to ${unit.type === "clinic" ? "Clinic" : "Hospital"}` }}
      />
    </InsightReader>
  );
}
