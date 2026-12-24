import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  CSR_EDITORIAL_DOCUMENTS,
  getCsrEditorialBySlug,
  getOtherCsrEditorials,
} from "@/data/csrEditorialDetails";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import MoreFromOurBlogCarousel from "@/components/blog/MoreFromOurBlogCarousel";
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
import styles from "./CsrEditorialDetail.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CSR_EDITORIAL_DOCUMENTS.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = getCsrEditorialBySlug(slug);
  if (!doc) {
    return { title: "CSR Publications | Narayana Health" };
  }
  return {
    title: `${doc.shortTitle} | CSR | Narayana Health`,
    description: doc.summary,
  };
}

export default async function CsrEditorialDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const doc = getCsrEditorialBySlug(slug);
  if (!doc) {
    notFound();
  }

  const otherEditorials = getOtherCsrEditorials(doc.slug);

  const tocSections = [
    { id: "key-highlights", label: "Key highlights" },
    ...doc.sections.map(({ id, label }) => ({ id, label })),
    { id: "impact-allocation", label: "Impact & co-investment" },
    { id: "foundation-perspective", label: "Foundation perspective" },
    { id: "faqs", label: "Partner FAQs" },
    { id: "review", label: "Governance review" },
  ];

  const readingText = [
    doc.summary,
    ...doc.keyHighlights,
    ...doc.sections.flatMap((s) => [...s.paragraphs, ...(s.bullets ?? [])]),
    doc.perspectiveQuote,
    ...doc.faqs.flatMap((f) => [f.question, f.answer]),
  ];

  return (
    <InsightReader
      collection={{ label: "CSR Overview", href: "/csr" }}
      speciality={{ label: doc.eyebrow, href: "/csr" }}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: "About Narayana Health", href: "/about-us" },
        { label: "CSR", href: "/csr" },
      ]}
      title={doc.title}
      shortTitle={doc.shortTitle}
      summary={doc.summary}
      byline={
        <InsightByline
          credit={{ name: doc.creditName, subtitle: doc.creditSubtitle }}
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

              {doc.sections.map((section, idx) => (
                <section key={section.id} id={section.id} className={reading.sectionBlock}>
                  <h2 className={reading.mainSectionTitle}>{section.label}</h2>
                  {section.paragraphs.map((paragraph, pIdx) => (
                    <DetailParagraph
                      key={paragraph}
                      spaceAfter={
                        pIdx < section.paragraphs.length - 1 || Boolean(section.bullets?.length)
                      }
                    >
                      {paragraph}
                    </DetailParagraph>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <DetailBulletList items={section.bullets} marginTop="none" />
                  )}
                  {idx === 0 && (
                    <figure className={article.figure}>
                      <Image
                        src={doc.image}
                        alt={doc.imageCaption}
                        width={960}
                        height={600}
                        sizes="(max-width: 1024px) 94vw, 50vw"
                      />
                      <figcaption>{doc.imageCaption}</figcaption>
                    </figure>
                  )}
                </section>
              ))}

              <section id="impact-allocation" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>{doc.allocationHeading}</h2>
                <DetailParagraph spaceAfter>{doc.allocationIntro}</DetailParagraph>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th scope="col">Programme track</th>
                        <th scope="col">Geography / scope</th>
                        <th scope="col">Verified outcome</th>
                        <th scope="col">Partnership focus</th>
                      </tr>
                    </thead>
                    <tbody>
                      {doc.allocationRows.map((row) => (
                        <tr key={row.program}>
                          <th scope="row">{row.program}</th>
                          <td>{row.geography}</td>
                          <td className={styles.outcomeCell}>{row.verifiedOutcome}</td>
                          <td>{row.partnershipFocus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section id="foundation-perspective" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Foundation perspective</h2>
                <div className={styles.perspectiveBox}>
                  <blockquote className={styles.perspectiveQuote}>
                    “{doc.perspectiveQuote}”
                  </blockquote>
                  <p className={styles.perspectiveByline}>{doc.perspectiveAttribution}</p>
                </div>
              </section>

              <section id="faqs" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Partner &amp; investor FAQs</h2>
                <SpecialityFAQ faqs={doc.faqs} theme="light" fluid defaultOpenIndex={null} />
              </section>

              <div className={article.disclaimer}>
                <p>
                  For international philanthropic partnerships, audited Schedule VII filings, or
                  grant due-diligence briefings, connect with the Narayana Hrudayalaya Foundation
                  CSR Desk.
                </p>
                <GuideFeedbackWidget guideType="CSR publication" theme="white" />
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
              headingLabel="Governance & Impact Review"
              lastReviewed={doc.lastReviewed}
              reviewProcessLabel="Our editorial & governance standards"
              reviewProcessHref="/editorial-policy"
              theme="light"
              fluid
            />
          </div>
        </div>
      </div>

      {otherEditorials.length > 0 && (
        <div className={article.stories} id="more-publications">
          <MoreFromOurBlogCarousel
            stories={otherEditorials}
            title="More CSR Publications & Impact Reports"
            subtitle="Explore additional quarterly briefings, health-systems whitepapers, and governance charters."
          />
        </div>
      )}

      <BlogCtaBanner
        noPaddingTop
        title="Partner with Narayana Health Foundation"
        subtitle="Connect with our CSR & Global Partnerships desk to co-fund paediatric cardiac care, rural oncology screening, or community health hubs."
        primaryBtn={{ href: "/contact-us", text: "Connect with CSR Desk" }}
        secondaryBtn={{ href: "/csr#initiatives", text: "Explore CSR Initiatives" }}
      />
    </InsightReader>
  );
}
