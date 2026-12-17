import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ShieldCheck } from "lucide-react";
import { patientStories, type PatientStory } from "@/data/patientStories";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";
import CentreOfExcellenceCard from "@/app/centre-of-excellence/CentreOfExcellenceCard";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import MoreFromOurBlogCarousel from "@/components/blog/MoreFromOurBlogCarousel";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { ClinicalCardCarousel, NearbySpecialistsCarousel } from "@/components/ui/NearbyClinicalCarousels";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import { DetailParagraph, DetailSimpleFactsRow } from "@/components/ui/DetailReadingBlocks";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import ShareWidget from "@/components/ui/ShareWidget";
import reading from "@/app/procedures/[slug]/ProcedureDetail.module.css";
import InsightByline from "../../InsightByline";
import InsightReview, { reviewSection } from "../../InsightReview";
import InsightReader, { InsightIndex } from "../../InsightReader";
import RelatedClinicalCards, { relatedCardSizes } from "../../RelatedClinicalCards";
import CaseTimeline from "../../case-studies/[slug]/CaseTimeline";
import article from "../../Reading.module.css";
import { learnMore, storyBreadcrumbs, storyPath, storyTopic, storyUrl } from "../catalogue";
import StoryPlayer from "./StoryPlayer";
import styles from "./PatientStory.module.css";

type Props = { params: Promise<{ slug: string }> };

async function getStory(params: Props["params"]) {
  const { slug } = await params;
  const story = patientStories.find(item => item.slug === slug);
  if (!story) notFound();
  return story;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = await getStory(params);
  const title = story.seoTitle ?? `${story.shortTitle} | Patient Story | Narayana Health`;
  const description = story.description ?? story.summary;
  const canonical = story.canonical ?? `${storyUrl}/${story.slug}`;
  return {
    title, description, alternates: { canonical },
    robots: { index: story.status === "published" && !story.noindex, follow: true },
    openGraph: {
      type: "article", title, description, url: canonical, images: [new URL(story.image, storyUrl).href],
      publishedTime: story.status === "published" ? story.published : undefined, modifiedTime: story.updated,
    },
  };
}

function StorySchema({ story, transcript }: { story: PatientStory; transcript: string }) {
  const canonical = story.canonical ?? `${storyUrl}/${story.slug}`;
  const photo = new URL(story.image, storyUrl).href;
  const schema = [storyBreadcrumbs(story), {
    "@context": "https://schema.org", "@type": "Article", headline: story.title,
    description: story.summary, mainEntityOfPage: canonical, image: photo,
    ...(story.status === "published" && {
      datePublished: story.published, dateModified: story.updated ?? story.published,
      author: { "@type": "Person", name: story.author.name, url: new URL(story.author.href, storyUrl).href },
      publisher: { "@type": "Organization", name: "Narayana Health" },
      video: {
        "@type": "VideoObject", name: story.title, description: story.summary, thumbnailUrl: photo,
        uploadDate: story.published, contentUrl: new URL(story.video.src, storyUrl).href, transcript,
      },
    }),
  }];
  return <script type="application/ld+json">{JSON.stringify(schema).replace(/</g, "\\u003c")}</script>;
}

function StoryFacts({ story }: { story: PatientStory }) {
  return (
    <DetailSimpleFactsRow className={article.facts} items={[
      ...(story.ageRange ? [{ label: "Age range", value: story.ageRange }] : []),
      ...(story.from ? [{ label: "From", value: story.from }] : []),
      { label: "Condition", value: <Link href="#conditions">{story.condition}</Link> },
      { label: "Procedure", value: <Link href="#procedures">{story.procedure}</Link> },
      { label: "Hospital", value: <Link href="#hospital">{story.hospital}</Link> },
      { label: "Treating team", value: <Link href="#doctors">{story.status === "sample" ? "View specialists" : "Meet the team"}</Link> },
    ]} />
  );
}

function Paragraphs({ text }: { text: string }) {
  const paragraphs = text.split("\n\n");
  return paragraphs.map((body, i) => <DetailParagraph key={i} spaceAfter={i < paragraphs.length - 1}>{body}</DetailParagraph>);
}

export default async function PatientStoryDetail({ params }: Props) {
  const story = await getStory(params);
  const preview = story.status === "sample";
  const { journal, hospital, centre, doctors, procedures, conditions, speciality } = storyTopic(story);
  const lead = doctors[0];
  const bookingHref = story.bookingHref ?? journal.bookingHref ?? specialityBookingEntry(journal.speciality);
  const transcript = story.video.captions.map(([, line]) => line).join(" ");
  const heading = `Patient Story: ${story.title}`;
  const experience = story.patient ? `In ${story.patient}’s words` : "The patient’s experience";
  const sections = [
    { id: "challenge", label: "The challenge", text: story.challenge },
    { id: "diagnosis", label: "Diagnosis", text: story.diagnosis },
    { id: "treatment", label: "Treatment", text: story.care },
    { id: "why-this-treatment", label: "Why this treatment", text: story.rationale },
  ];
  const more = `Learn more about ${story.treatment.toLowerCase()}`;
  const index = [
    ...sections.map(({ id, label }) => ({ id, label })),
    { id: "journey", label: "The treatment journey" },
    { id: "doctors-perspective", label: "Doctor’s perspective" },
    { id: "experience", label: experience },
    { id: "recovery", label: "Recovery and follow-up" },
    { id: "doctors", label: "Treating team" },
    { id: "procedures", label: "Related procedures" },
    { id: "conditions", label: "Related conditions and symptoms" },
    { id: "hospital", label: "Hospital and centre" },
    reviewSection,
    { id: "stories", label: more },
  ];
  const articleText = [...sections.map(section => section.text), ...story.journey.map(step => step.join(" ")),
    story.perspective, story.experience, story.recovery];
  const consult = story.ctaTitle ?? "Talk to a specialist";
  const consultText = `Book a consultation with our ${speciality.toLowerCase()} team to discuss your options.`;

  return (
    <InsightReader collection={{ label: "Patient Stories", href: storyPath }} title={heading}
      shortTitle={story.shortTitle} summary={story.summary} image={story.image} alt={story.title}
      byline={<InsightByline author={story.author} topic={<Link href="#hospital">{centre.name}</Link>}
        published={story.published} text={articleText} />}
      heroClassName={story.video.subject === "left" ? styles.leftSubject : styles.centredSubject}
      videoSrc={story.video.src} heroActions={<div className={styles.actions}>
        <p className={styles.consent}><ShieldCheck size={18} aria-hidden="true" />
          {story.status === "sample" ? "Illustrative story and footage. Written consent required before publication." : story.consentNote}
        </p>
        <StoryPlayer film={story.video} title={story.shortTitle} silent={preview} />
      </div>}>
      <StorySchema story={story} transcript={transcript} />
      <div className={`${reading.readingExperienceWrapper} ${reading.readingExperienceWrapperV2}`} data-nav-theme="light">
        <div className={reading.mainLayoutContainer}>
          <ClinicalAtAGlanceCard bookingHref={bookingHref} desktopTitle={consult} desktopText={consultText}
            desktopCtaLabel="Book Appointment" secondOpinionHref={bookingHref} secondOpinionTitle={consult}
            secondOpinionSubtitle={consultText} secondOpinionLabel="Book Appointment" mobileIcon={<CalendarDays aria-hidden="true" />} />
          <div className={reading.twoColumnGrid}>
            <InsightIndex sections={index} title={story.title} />
            <article className={`${reading.articleContent} ${article.article}`} aria-label={story.title}>
              {sections.map(({ id, label, text }) => (
                <section key={id} id={id} className={reading.sectionBlock}>
                  <h2 className={reading.mainSectionTitle}>{label}</h2>
                  <Paragraphs text={text} />
                  {id === "challenge" && <>
                    <StoryFacts story={story} />
                    <details className={styles.transcript} id="transcript">
                      <summary>Read video transcript</summary>
                      <DetailParagraph>{transcript}</DetailParagraph>
                    </details>
                  </>}
                </section>
              ))}
              <section id="journey" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>The treatment journey</h2>
                <CaseTimeline milestones={story.journey} />
              </section>
              <section id="doctors-perspective" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Doctor’s perspective</h2>
                <blockquote className={article.perspective}>
                  <DetailParagraph>“{story.perspective}”</DetailParagraph>
                  {story.status === "sample" && <footer className={styles.credit}>
                    {story.speaker && `${story.speaker} · `}Illustrative perspective
                  </footer>}
                </blockquote>
                {lead && <div className={article.expert}>
                  <Link href={lead.profileHref}>
                    <Image className={article.portrait} src={lead.image} width={56} height={56} sizes="56px" alt="" />
                    <span><small>{preview ? "Related specialist" : "Treating doctor"}</small>
                      {lead.name}<small>{lead.speciality}</small>
                    </span>
                  </Link>
                </div>}
              </section>
              <section id="experience" className={article.takeaways}>
                <h2 className={reading.mainSectionTitle}>{experience}</h2>
                {story.patient ? <blockquote><DetailParagraph>“{story.experience}”</DetailParagraph></blockquote>
                  : <DetailParagraph>{story.experience}</DetailParagraph>}
                {story.patient && <p className={styles.credit}>{preview ? "Illustrative patient quote" : "Shared with the patient’s approval."}</p>}
              </section>
              <section id="recovery" className={reading.sectionBlock}>
                <h2 className={reading.mainSectionTitle}>Recovery and follow-up</h2>
                <Paragraphs text={story.recovery} />
              </section>
              <div className={article.disclaimer}>
                <p>This is one person’s experience. Recovery and results vary. Talk to your doctor about what to expect in your situation.</p>
                <GuideFeedbackWidget guideType="patient story" theme="white" />
              </div>
              <NearbySpecialistsCarousel id="doctors" title="Treating team" doctors={doctors}
                subtitle={preview ? "These specialist profiles illustrate the care team for this sample story." : ""}
                specialityFilter={journal.speciality} viewAllHref={bookingHref} />
              <RelatedClinicalCards id="procedures" title="Related procedures" items={procedures} />
              <RelatedClinicalCards id="conditions" title="Related conditions and symptoms" items={conditions} />
              <ClinicalCardCarousel id="hospital" title="Hospital and centre" itemLabel="care locations">
                <LibraryPhotoCard placement="compact" sizes={relatedCardSizes} image={hospital.image} title={hospital.name}
                  category="Hospital" metadata={<span>{story.location}</span>} description={hospital.address}
                  primary={{ href: hospital.href, label: "View hospital" }} />
                <CentreOfExcellenceCard spec={centre} sizes={relatedCardSizes} />
              </ClinicalCardCarousel>
              <div className={`${reading.mobilePreFaqCompanion} ${article.companion}`}>
                <ShareWidget shareTitle={story.title} />
                <div className={`${reading.mobilePreFaqDivider} ${article.divider}`} aria-hidden />
                <ContactCareSidebarCard theme="dynamic" />
              </div>
            </article>
          </div>
          <InsightReview preview={preview} reviewer={story.status === "published" ? story.reviewer : undefined}
            updated={story.updated} lastReviewed={story.lastReviewed}>
            {!story.author && <p>Prepared by the NH editorial team.</p>}
          </InsightReview>
        </div>
      </div>
      <div className={article.stories} id="stories">
        <MoreFromOurBlogCarousel stories={learnMore(story, journal)} title={more} subtitle="Explore related clinical journals and case studies." />
      </div>
      <BlogCtaBanner noPaddingTop title={consult} subtitle={consultText}
        primaryBtn={{ href: bookingHref, text: "Book an Appointment" }} secondaryBtn={{ href: "#doctors", text: "Find a Doctor" }} />
      <ClinicalFloatingSideActions consultHref={bookingHref} conditionTitle={story.shortTitle} hideDesktopWhileVisibleId="stories" />
    </InsightReader>
  );
}
