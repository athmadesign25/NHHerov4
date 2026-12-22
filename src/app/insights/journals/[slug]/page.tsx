import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalLink, Info } from "lucide-react";
import { journals } from "@/data/journals";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";
import CentreOfExcellenceCard from "@/app/centre-of-excellence/CentreOfExcellenceCard";
import MoreFromOurBlogCarousel from "@/components/blog/MoreFromOurBlogCarousel";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import { DetailBulletList, DetailParagraph } from "@/components/ui/DetailReadingBlocks";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import { ClinicalCardCarousel, NearbySpecialistsCarousel } from "@/components/ui/NearbyClinicalCarousels";
import ShareWidget from "@/components/ui/ShareWidget";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import reading from "@/app/procedures/[slug]/ProcedureDetail.module.css";
import { journalMedia, journalRelations, journalStories, journalText, journalUrl, relatedCards } from "../catalogue";
import { casesForJournal } from "../../case-studies/catalogue";
import InsightByline, { authorSchema } from "../../InsightByline";
import InsightReview, { reviewSection } from "../../InsightReview";
import InsightReader, { ExpertVideo, InsightIndex } from "../../InsightReader";
import RelatedClinicalCards, { relatedCardSizes } from "../../RelatedClinicalCards";
import styles from "../../Reading.module.css";

type Props = { params: Promise<{ slug: string }> };

async function getJournal(params: Props["params"]) {
  const { slug } = await params;
  const journal = journals.find(item => item.slug === slug);
  if (!journal) notFound();
  return journal;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const journal = await getJournal(params);
  const title = journal.seoTitle ?? `${journal.title} | Narayana Health`;
  const description = journal.description ?? journal.summary;
  const canonical = journal.canonical ?? `${journalUrl}/${journal.slug}`;
  const photo = journalMedia(journal);
  return {
    title, description, alternates: { canonical },
    robots: { index: journal.status === "published" && !journal.noIndex, follow: true },
    openGraph: { title, description, url: canonical, type: "article", publishedTime: journal.published,
      modifiedTime: journal.updated, images: [{ url: new URL(photo.hero, journalUrl).href, alt: photo.alt }] },
  };
}

export default async function JournalDetail({ params }: Props) {
  const journal = await getJournal(params);
  const { reviewer, status } = journal;
  const authors = [journal.author, ...(journal.coAuthors ?? [])];
  const photo = journalMedia(journal);
  const { speciality, doctors, centre, procedures, conditions } = journalRelations(journal);
  const stories = [...casesForJournal(journal), ...journalStories(journal)];
  const bookingHref = journal.bookingHref ?? specialityBookingEntry(journal.speciality);
  const canonical = journal.canonical ?? `${journalUrl}/${journal.slug}`;
  const schema = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [["Home", "/"], ["Insights", "/insights"], ["Journals", journalUrl], [journal.title, canonical]]
        .map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item: new URL(item, journalUrl).href })),
    },
    {
      "@context": "https://schema.org", "@type": "Article", headline: journal.title, description: journal.summary,
      mainEntityOfPage: canonical, image: new URL(photo.hero, journalUrl).href,
      ...(status === "published" && {
        datePublished: journal.published, dateModified: journal.updated,
        author: authorSchema(authors, journalUrl),
        publisher: { "@type": "Organization", name: "Narayana Health" },
      }),
    },
  ];
  const textSections = [
    { id: "clinical-context", label: "Clinical context", paragraphs: journal.context },
    { id: "current-approach", label: "Current approach", paragraphs: journal.approach },
    { id: "recent-advances", label: "Recent advances", paragraphs: journal.advances },
    { id: "patient-selection", label: "Patient selection", paragraphs: journal.selection },
    { id: "outcomes", label: "Outcomes and evidence", paragraphs: journal.outcomes },
    { id: "expertise", label: "Narayana Health expertise", paragraphs: [journal.expertise] },
  ];
  const clinicalSections = [
    { id: "procedures", label: "Related procedures", items: procedures },
    { id: "conditions", label: "Related conditions and symptoms", items: conditions },
  ].filter(group => group.items.length);
  const doctorSection = { id: "doctors", label: "Doctors for this treatment" };
  const centreSection = { id: "centre", label: "Centre of Excellence" };
  const sections = [
    { id: "takeaways", label: "Key findings" },
    ...textSections, { id: "expert-perspective", label: "Expert perspective" },
    { id: "simple-terms", label: "Plain-language summary" }, { id: "when-to-see-a-doctor", label: "When to see a doctor" },
    { id: "faqs", label: "FAQs" }, { id: "references", label: "References" },
    ...clinicalSections, doctorSection, centreSection, reviewSection, ...(stories.length ? [{ id: "stories", label: "Case studies and patient stories" }] : []),
  ].map(({ id, label }) => ({ id, label }));

  return (
    <InsightReader collection={{ label: "Clinical Journals", href: "/insights/journals" }}
      speciality={{ label: speciality, href: `/specialities/${journal.speciality}` }}
      title={journal.title} shortTitle={journal.shortTitle} summary={journal.summary}
      byline={<InsightByline authors={authors} published={journal.published} text={journalText(journal)} shareTitle={journal.title} shareSummary={journal.summary} />}>
      <script type="application/ld+json">{JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
      <div className={`${reading.readingExperienceWrapper} ${reading.readingExperienceWrapperV2}`} data-nav-theme="light">
        <div className={styles.layout}>
          <div className={reading.twoColumnGrid}>
            <InsightIndex sections={sections} title={journal.title} />
            <article className={`${reading.articleContent} ${styles.article}`} aria-label={journal.title}>
              <section id="takeaways" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Key findings</h2>
                <DetailBulletList items={journal.takeaways} marginTop="none" />
              </section>
              {textSections.map(section => <section key={section.id} id={section.id} className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>{section.label}</h2>
                {section.paragraphs.map((paragraph, index) => <DetailParagraph key={paragraph} spaceAfter={index < section.paragraphs.length - 1}>{paragraph}</DetailParagraph>)}
                {section.id === "current-approach" && photo.figure && photo.caption && <figure className={styles.figure}>
                  <Image src={photo.figure} alt={photo.caption} width={960} height={600} sizes="(max-width: 1024px) 94vw, 50vw" />
                  <figcaption>{photo.caption}</figcaption>
                </figure>}
              </section>)}
              <section id="expert-perspective" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Expert perspective</h2>
                <div className={styles.perspective}>
                  <DetailParagraph>{journal.perspective}</DetailParagraph>
                  {journal.video && <div className={styles.expert}><ExpertVideo {...journal.video} /></div>}
                </div>
              </section>
              <section id="simple-terms" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Plain-language summary</h2>
                <DetailParagraph>{journal.simple}</DetailParagraph>
              </section>
              <section id="when-to-see-a-doctor" className={styles.advice}>
                <h2 className={reading.mainSectionTitle}><Info aria-hidden="true" /> When to see a doctor</h2>
                <DetailParagraph>{journal.advice}</DetailParagraph>
              </section>
              <section id="faqs" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>FAQs</h2>
                <SpecialityFAQ faqs={journal.faqs} theme="light" fluid defaultOpenIndex={null} />
              </section>
              <section id="references" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>References</h2>
                <ol className={styles.references}>{journal.references.map(([label, href]) => (
                  <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label} <ExternalLink size={14} aria-hidden="true" /></a></li>
                ))}</ol>
              </section>
              <div className={styles.disclaimer}>
                <p>For individual medical advice, speak with your treating doctor.</p>
                <GuideFeedbackWidget guideType="journal" theme="white" />
              </div>
              {clinicalSections.map(({ id, label, items }) => (
                <RelatedClinicalCards key={id} id={id} title={label} items={items} />
              ))}
              <NearbySpecialistsCarousel
                id={doctorSection.id}
                title={doctorSection.label}
                subtitle=""
                doctors={doctors}
                specialityFilter={journal.speciality}
                viewAllHref={bookingHref}
              />
              <ClinicalCardCarousel id={centreSection.id} title={centreSection.label} itemLabel="centres">
                <CentreOfExcellenceCard spec={centre} sizes={relatedCardSizes} showBadge={false} />
              </ClinicalCardCarousel>
              <div className={`${reading.mobilePreFaqCompanion} ${styles.companion}`}>
                <ShareWidget shareTitle={journal.title} />
                <div className={`${reading.mobilePreFaqDivider} ${styles.divider}`} aria-hidden />
                <ContactCareSidebarCard theme="dynamic" />
              </div>
            </article>
          </div>
          <InsightReview preview={status === "sample"} updated={journal.updated}
            lastReviewed={journal.lastReviewed} reviewDue={journal.reviewDue}
            reviewer={reviewer && { ...reviewer, href: reviewer.profile }}>
            {status === "sample" && <p>Images and clinical visuals shown are illustrative representations for educational purposes only.</p>}
            {journal.disclosures && <p>Disclosures · {journal.disclosures}</p>}
          </InsightReview>
        </div>
      </div>
      {stories.length > 0 && (
        <div className={styles.stories} id="stories">
          <MoreFromOurBlogCarousel
            stories={relatedCards(stories)}
            title="Related Case Studies and Patient Stories"
            subtitle="See how patients and their care teams approached treatment and recovery."
          />
        </div>
      )}
      <BlogCtaBanner noPaddingTop title={`Talk to our ${speciality.toLowerCase()} team`}
        subtitle="Discuss your results, treatment options and the next steps in your care."
        primaryBtn={{ href: bookingHref, text: "Book an Appointment" }}
        secondaryBtn={{ href: "#doctors", text: "Find a Doctor" }} />
    </InsightReader>
  );
}
