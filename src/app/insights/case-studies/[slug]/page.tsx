import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicalEditorialFigures, ClinicalSummaryBanner } from "@/features/clinical-library/components/ui/ClinicalReviewedBySection";
import { caseStudies } from "@/data/caseStudies";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";
import CentreOfExcellenceCard from "@/app/centre-of-excellence/CentreOfExcellenceCard";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import MoreFromOurBlogCarousel from "@/components/blog/MoreFromOurBlogCarousel";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { ClinicalCardCarousel, NearbySpecialistsCarousel } from "@/components/ui/NearbyClinicalCarousels";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import { DetailParagraph, DetailSimpleFactsRow } from "@/components/ui/DetailReadingBlocks";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ShareWidget from "@/components/ui/ShareWidget";
import reading from "@/app/procedures/[slug]/ProcedureDetail.module.css";
import InsightByline from "../../InsightByline";
import InsightReview, { reviewSection } from "../../InsightReview";
import InsightReader, { InsightIndex } from "../../InsightReader";
import RelatedClinicalCards, { relatedCardSizes } from "../../RelatedClinicalCards";
import article from "../../Reading.module.css";
import { caseFigures, caseStudyPath, caseStudyUrl, caseTopic, relatedReading } from "../catalogue";
import CaseReferral from "./CaseReferral";
import CaseTimeline from "./CaseTimeline";
import styles from "./CaseStudy.module.css";

type Props = { params: Promise<{ slug: string }> };

async function getCase(params: Props["params"]) {
  const { slug } = await params;
  const study = caseStudies.find(item => item.slug === slug);
  if (!study) notFound();
  return study;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const study = await getCase(params);
  const { photo } = caseTopic(study);
  const title = `${study.shortTitle} | Case Study | Narayana Health`;
  const canonical = `${caseStudyUrl}/${study.slug}`;
  return {
    title, description: study.summary, alternates: { canonical },
    robots: { index: study.status === "published", follow: true },
    openGraph: {
      type: "article", title, description: study.summary, url: canonical,
      images: [{ url: new URL(photo.hero, caseStudyUrl).href, alt: photo.alt }],
      publishedTime: study.status === "published" ? study.published : undefined,
    },
  };
}

export default async function CaseStudyDetail({ params }: Props) {
  const study = await getCase(params);
  const preview = study.status === "sample";
  const topic = caseTopic(study);
  const { journal, photo, centre, centreName, doctors, conditions, procedures } = topic;
  const figures = caseFigures(topic);
  const bookingHref = journal.bookingHref ?? specialityBookingEntry(journal.speciality);
  const canonical = `${caseStudyUrl}/${study.slug}`;
  const schema = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [["Home", "/"], ["Insights", "/insights"], ["Case Studies", caseStudyUrl], [study.title, canonical]]
        .map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item: new URL(item, caseStudyUrl).href })),
    },
    {
      "@context": "https://schema.org", "@type": "Article", headline: study.title,
      description: study.summary, mainEntityOfPage: canonical, image: new URL(photo.hero, caseStudyUrl).href,
      ...(!preview && { datePublished: study.published, publisher: { "@type": "Organization", name: "Narayana Health" } }),
    },
  ];
  const sections = [
    { id: "patient-presentation", label: "Patient presentation", body: study.presentation },
    { id: "clinical-history", label: "Clinical history", body: study.history },
    { id: "investigations", label: "Investigations", body: study.investigations },
    { id: "diagnosis", label: "Diagnosis", body: study.diagnosis },
    { id: "clinical-challenge", label: "Clinical challenge", body: study.challenge },
    { id: "treatment-approach", label: "Treatment approach", body: study.approach },
    { id: "why-this-approach", label: "Why this approach", body: study.rationale },
    { id: "procedure", label: "Procedure", body: study.intervention },
    { id: "recovery-and-outcome", label: "Recovery and outcome", body: study.recovery },
  ];
  const index = [
    { id: "case-overview", label: "Case overview" },
    ...sections.map(({ id, label }) => ({ id, label })),
    { id: "case-timeline", label: "Case timeline" },
    { id: "doctors-perspective", label: "Doctor’s perspective" },
    { id: "takeaways", label: "Key clinical takeaways" },
    { id: "doctors", label: "Treating team" },
    { id: "procedures", label: "Related procedures" },
    { id: "conditions", label: "Related conditions and symptoms" },
    { id: "centre", label: "Centre of Excellence" },
    reviewSection,
    { id: "stories", label: "Journals and patient stories" },
  ];
  const articleText = [study.overview, ...sections.map(section => section.body), ...study.timeline.map(step => step.join(" ")),
    study.perspective, ...study.takeaways];

  return (
    <InsightReader collection={{ label: "Case Studies", href: caseStudyPath }} title={study.title}
      shortTitle={study.shortTitle} summary={study.summary} bookingHref={bookingHref}
      image={photo.hero} mobile={photo.mobile} alt={photo.alt}
      byline={<InsightByline preview={preview} topic="For healthcare professionals"
        published={study.published} text={articleText} />}>
      <script type="application/ld+json">{JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
      <div className={`${reading.readingExperienceWrapper} ${reading.readingExperienceWrapperV2}`} data-nav-theme="light">
        <div className={reading.mainLayoutContainer}>
          <CaseReferral team={study.team} bookingHref={bookingHref} />
          <div className={reading.twoColumnGrid}>
            <InsightIndex sections={index} title={study.title} />
            <article className={`${reading.articleContent} ${article.article}`} aria-label={study.title}>
              <section id="case-overview" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Case overview</h2>
                <ClinicalSummaryBanner summary={study.overview} theme="dynamic" />
                <DetailSimpleFactsRow className={article.facts} items={[
                  { label: "Condition", value: <Link href="#conditions">{study.condition}</Link> },
                  { label: "Procedure", value: <Link href="#procedures">{study.procedure}</Link> },
                  { label: "Follow-up", value: <Link href="#recovery-and-outcome">{study.followUp}</Link> },
                  { label: "Hospital", value: study.hospital },
                  { label: "Treating team", value: <Link href="#doctors">{study.team}</Link> },
                  { label: "Centre of Excellence", value: <Link href={`/centre-of-excellence/${centre.slug}`}>{centreName}</Link> },
                ]} />
                {figures.length > 0 && <ClinicalEditorialFigures items={figures} />}
                <p className={styles.notice}>For patient information, read our guides to{" "}
                  <Link href={`/diseases/${conditions[0].slug}`}>{conditions[0].shortTitle}</Link> and{" "}
                  <Link href={`/procedures/${procedures[0].slug}`}>{procedures[0].shortTitle}</Link>.
                </p>
              </section>
              {sections.map(({ id, label, body }) => (
                <section key={id} id={id} className={reading.sectionBlock}>
                  <h2 className={reading.mainSectionTitle}>{label}</h2>
                  <DetailParagraph>{body}</DetailParagraph>
                </section>
              ))}
              <section id="case-timeline" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Case timeline</h2>
                <CaseTimeline milestones={study.timeline} />
              </section>
              <section id="doctors-perspective" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Doctor’s perspective</h2>
                <blockquote className={article.perspective}>
                  <DetailParagraph>“{study.perspective}”</DetailParagraph>
                  <footer className={styles.credit}>{study.speaker ?? study.team}{preview && " · Illustrative perspective"}</footer>
                </blockquote>
              </section>
              <section id="takeaways" className={article.takeaways}>
                <h2 className={reading.mainSectionTitle}>Key clinical takeaways</h2>
                <ul>{study.takeaways.map(point => <li key={point}>{point}</li>)}</ul>
              </section>
              <div className={article.disclaimer}>
                <p>This case describes one course of care. Outcomes vary between patients, even with the same diagnosis or treatment.</p>
                <GuideFeedbackWidget guideType="case study" theme="white" />
              </div>
              <NearbySpecialistsCarousel id="doctors" title="Treating team" doctors={doctors}
                subtitle={preview ? "Meet specialists in this field. These profiles illustrate the team for this sample case." : study.team}
                specialityFilter={journal.speciality} viewAllHref={bookingHref} />
              <RelatedClinicalCards id="procedures" title="Related procedures" items={procedures} />
              <RelatedClinicalCards id="conditions" title="Related conditions and symptoms" items={conditions} />
              <ClinicalCardCarousel id="centre" title="Centre of Excellence" itemLabel="centres">
                <CentreOfExcellenceCard spec={centre} sizes={relatedCardSizes} />
              </ClinicalCardCarousel>
              <div className={`${reading.mobilePreFaqCompanion} ${article.companion}`}>
                <ShareWidget shareTitle={study.title} />
                <div className={`${reading.mobilePreFaqDivider} ${article.divider}`} aria-hidden />
                <ContactCareSidebarCard theme="dynamic" />
              </div>
            </article>
          </div>
          <InsightReview preview={preview} reviewer={study.reviewer ? { name: study.reviewer } : undefined}
            updated={study.updated} lastReviewed={study.lastReviewed}>
            <p>{preview
              ? "Illustrative case and images. Publication requires written patient consent and removal of identifying details."
              : "Published with written patient consent. Identifying details have been removed and all imaging is de-identified."}</p>
          </InsightReview>
        </div>
      </div>
      <div className={article.stories} id="stories">
        <MoreFromOurBlogCarousel stories={relatedReading(topic)} title="Related Journals and Patient Stories"
          subtitle="Explore the evidence behind treatment decisions and hear from patients about their recovery." />
      </div>
      <BlogCtaBanner noPaddingTop title={`Talk to our ${study.team.toLowerCase()}`}
        subtitle="Book a consultation to discuss your reports, treatment options and next steps."
        primaryBtn={{ href: bookingHref, text: "Book an Appointment" }}
        secondaryBtn={{ href: "#doctors", text: "Find a Doctor" }} />
      <ClinicalFloatingSideActions consultHref={bookingHref} conditionTitle={study.shortTitle} hideDesktopWhileVisibleId="stories" />
    </InsightReader>
  );
}
