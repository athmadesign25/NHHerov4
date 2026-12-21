"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import ArticleSectionNavigation from "@/components/blog/ArticleSectionNavigation";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import ShareWidget from "@/components/ui/ShareWidget";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import { DetailParagraph } from "@/components/ui/DetailReadingBlocks";
import { useHeroShrink } from "@/lib/useHeroShrink";
import MoreFromOurNewsletters, { type NewsletterCard } from "./MoreFromOurNewsletters";
import type editions from "./editions.json";
import styles from "../../articles/[slug]/ArticleDetail.module.css";
import reader from "./NewsletterReader.module.css";

export default function NewsletterReader({ edition, relatedEditions }: {
  edition: typeof editions[number]; relatedEditions: NewsletterCard[];
}) {
  const { containerRef, wrapperStyle, heroMotionStyle, pageMotionStyle } = useHeroShrink("detail");
  const sections = useMemo(() => [
    ...edition.sections.map((section, index) => ({ id: `newsletter-section-${index}`, label: section.heading })),
    { id: "related-newsletters", label: "More from Our Newsletters" },
  ], [edition.sections]);

  return <motion.div className={styles.detailPageContainer} style={pageMotionStyle}>
    <div ref={containerRef} style={wrapperStyle}>
      <DetailReadingHero style={heroMotionStyle} image={edition.heroImage} mobileImage={edition.image}
        imageAlt="Narayana Health emergency care" warmPhoto
        parent={{ label: "Emergency", href: "/emergency" }} currentLabel="Newsletter" title={edition.title}
        introduction="Quarterly Newsletter · Narayana Health City — Emergency Department" />
    </div>
    <DetailStickyBreadcrumb currentTitle="Newsletter" parentLabel="Emergency" parentHref="/emergency"
      siblingPages={[]} motionKey={edition.slug} />
    <div className={`${styles.readingExperienceWrapper} ${styles.readingExperienceWrapperV2}`}>
      <main className={styles.mainLayoutContainer}>
        <div className={styles.twoColumnGrid}>
          <aside className={styles.stickySidebar}>
            <ArticleSectionNavigation items={sections} />
            <ShareWidget shareTitle={edition.title} />
            <ContactCareSidebarCard theme="dynamic" />
            <GuideFeedbackWidget guideType="newsletter" theme="dynamic" />
          </aside>
          <article className={styles.articleContent}>
            {edition.sections.map((section, index) => <section key={index} id={`newsletter-section-${index}`} className={`${styles.sectionBlock} ${reader.section}`}>
              <h2 className={styles.mainSectionTitle}>{section.heading}</h2>
              {section.paragraphs.map((paragraph, line) => <DetailParagraph key={line} spaceAfter>{paragraph}</DetailParagraph>)}
            </section>)}
            <div className={styles.mobilePreFaqCompanion}>
              <ShareWidget shareTitle={edition.title} />
              <div className={styles.mobilePreFaqDivider} aria-hidden="true" />
              <ContactCareSidebarCard theme="dynamic" />
            </div>
          </article>
        </div>
      </main>
    </div>
    <div id="related-newsletters" className={reader.section}>
      <MoreFromOurNewsletters editions={relatedEditions} />
    </div>
    <ClinicalFloatingSideActions emergency consultHref="/book-an-appointment" consultLabel={"Find a\nSpecialist"}
      conditionTitle={edition.title} />
  </motion.div>;
}
