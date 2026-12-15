import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import detail from "../careers/[slug]/CareerDetail.module.css";
import styles from "../academics/[slug]/AcademicDetail.module.css";

export const metadata: Metadata = {
  title: "Our Clinical Review Process | Narayana Health",
  description: "How Narayana Health clinically reviews the health information published on this website.",
};

const TITLE = "Our clinical review process";

// TODO(content): adapted from a reference text. Confirm every statement below with the Office of the
// Group Chief Medical Director before publishing, in particular the editorial steps and the AI section.
type Section = { heading?: string; paragraphs: string[]; bullets?: string[]; after?: string[] };

const SECTIONS: Section[] = [
  {
    paragraphs: [
      "We care about you and your family. Narayana Health wants to empower you with the trustworthy information you need to understand your body and make decisions about your health.",
      "Simply curious? Searching late at night because something worries you? We're here for you when you need us. That's why we've put together information to meet your needs, from diseases and conditions to symptoms, tests and treatments.",
    ],
  },
  {
    heading: "Our voice",
    paragraphs: [
      "We're surrounded by experts. They're our fellow caregivers and colleagues. That's why, when you read our content, it should feel like calling up a friend who happens to be a doctor. They explain things in a way you can understand, and we try to predict and answer your questions.",
      "We're conversational and talk directly to you. That means you'll find words like \"isn't\" and \"you'll\", because that is how we speak. We hope the fact that we care about you and your family comes through.",
    ],
  },
  {
    heading: "Our commitment to our readers",
    paragraphs: [
      "At Narayana Health, we feel that healthcare communication should do no harm. Words influence how you experience healthcare and the actions you take. Language can also stigmatise groups who are already marginalised, and we don't make assumptions about people.",
      "That's why we use person-centred, empathetic language. We want to welcome you as you are, not as your health condition, your disability, your gender or your community. We typically use person-first language, but we also know that some groups prefer identity-first language, and we try our best to honour what our readers want. Since we can't ask each reader personally, we kindly ask you to read our content assuming positive intent.",
      "Language constantly evolves, so our work in this space is never finished.",
    ],
  },
  {
    heading: "Our editorial process",
    paragraphs: [
      "Our content is written with care and researched thoroughly, with the aim of explaining your health in a way that keeps you reading. We believe in evidence-based medicine, which means we rely on credible sources, and we correct popular myths you may come across on the internet.",
      "Every page is clinically reviewed by Dr. Uthappa PM and the Office of the Group Chief Medical Director, in consultation with the relevant specialty teams at Narayana Health, to check it for medical accuracy. Our editorial team then checks it to make sure it is clear and free of errors.",
      "You'll find the date of the latest review on our pages. While much of healthcare doesn't change, sometimes things do, so we keep reviewing our content to make sure it is as recent and accurate as possible.",
    ],
  },
  {
    heading: "How we use AI",
    paragraphs: [
      "Our health content is created by Narayana Health's editorial team in partnership with our clinical experts. Along the way, we may use artificial intelligence (AI) tools to support our work, not to replace our writers or medical reviewers. That might include:",
    ],
    bullets: [
      "Helping us brainstorm ideas",
      "Suggesting headlines or social media copy",
      "Helping us make information clear and easy to understand, whether we're writing for everyday readers or healthcare professionals",
      "Summarising background information to support our work",
    ],
    after: [
      "No matter how we use AI, our content goes through the same editorial and clinical review process to make sure it is accurate, trustworthy and helpful.",
    ],
  },
];

export default function ClinicalReviewProcessPage() {
  return (
    <main className={detail.page} data-nav-theme="light">
      <div className={detail.container}>
        <div className={detail.topUtilityBar}>
          <Breadcrumbs theme="light" items={[{ label: "Home", href: "/" }, { label: TITLE }]} />
        </div>

        <header className={detail.roleHeader}>
          <h1 className={detail.roleTitle}>
            <TextSweepEffect words={[TITLE]} sweepMs={1200} finalColor="var(--color-text)" />
          </h1>
        </header>

        <div className={`${detail.contentGrid} ${styles.singleColumn}`}>
          <div className={detail.mainColumn}>
            {SECTIONS.map((section, i) => (
              <section key={section.heading ?? i} className={detail.editorialSection}>
                {section.heading && <h2 className={detail.sectionHeading}>{section.heading}</h2>}
                {section.paragraphs.map((para) => (
                  <p key={para} className={detail.purposeText}>{para}</p>
                ))}
                {section.bullets && (
                  <ul className={detail.bulletList}>
                    {section.bullets.map((item) => (
                      <li key={item} className={detail.bulletItem}>
                        <CheckCircle2 size={17} className={detail.bulletIcon} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.after?.map((para) => (
                  <p key={para} className={detail.purposeText}>{para}</p>
                ))}
              </section>
            ))}

            <section className={detail.editorialSection}>
              <h2 className={detail.sectionHeading}>Think you've found an error?</h2>
              <p className={detail.purposeText}>
                We are still human. Please <Link href="/contact-us">reach out to us</Link> and tell us what you found.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
